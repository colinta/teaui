module TeaUI.Internal.Runtime exposing
    ( Config
    , Context
    , Effect(..)
    , Frame
    , Model(..)
    , Msg(..)
    , State
    , decodeFrame
    , handle
    , init
    , program
    , subscriptions
    , update
    )

{-| The wrapper around an app: it renders after every update, routes the
host's events to the app's handlers, and carries out effects. `TeaUI.program`
and `TeaUI.Effect.program` are both built from this.
-}

import Dict exposing (Dict)
import Json.Decode as Decode exposing (Decoder)
import Json.Encode exposing (Value)
import TeaUI.Internal.Node exposing (Node)
import TeaUI.Internal.Ports as Ports
import TeaUI.Internal.Protocol as Protocol exposing (Handlers)


type alias Context =
    { width : Int
    , height : Int
    }


type alias Frame =
    { x : Int
    , y : Int
    , width : Int
    , height : Int
    }


type Effect msg
    = None
    | Batch (List (Effect msg))
    | Command (Cmd msg)
    | Exit Int
    | Focus String
    | Measure String (Maybe Frame -> msg)


type alias Config model msg effect =
    { init : Context -> Value -> ( model, effect )
    , update : msg -> model -> ( model, effect )
    , view : model -> Node msg
    , subscriptions : model -> Sub msg
    , perform : effect -> Effect msg
    }


type Model model msg
    = Running (State model msg)
    | Failed String


type alias State model msg =
    { app : model

    -- gen of the last tree sent
    , gen : Int

    -- seq of the last host message processed
    , ack : Int

    -- handlers of every tree the host may still send events for, by gen
    , trees : Dict Int (Handlers msg)

    -- pending queries, by qid
    , queries : Dict Int (Decoder msg)
    , nextQid : Int
    }


type Msg msg
    = FromHost Value
    | App msg


program : Config model msg effect -> Platform.Program Value (Model model msg) (Msg msg)
program config =
    Platform.worker
        { init = init config
        , update = update config
        , subscriptions = subscriptions config
        }


init : Config model msg effect -> Value -> ( Model model msg, Cmd (Msg msg) )
init config flagsValue =
    case Decode.decodeValue Protocol.decodeFlags flagsValue of
        Err error ->
            fail ("@teaui/elm could not read its flags. Start the program with run() from @teaui/elm.\n\n" ++ Decode.errorToString error)

        Ok flags ->
            if flags.protocol /= Protocol.version then
                fail
                    ("@teaui/elm protocol mismatch: the Elm side speaks version "
                        ++ String.fromInt Protocol.version
                        ++ ", the JS side speaks version "
                        ++ String.fromInt flags.protocol
                        ++ ". Use the Elm sources from the same @teaui/elm package."
                    )

            else
                let
                    ( app, effect ) =
                        config.init { width = flags.width, height = flags.height } flags.app

                    ( state, cmd ) =
                        perform config
                            effect
                            { app = app
                            , gen = 0
                            , ack = 0
                            , trees = Dict.empty
                            , queries = Dict.empty
                            , nextQid = 0
                            }
                in
                render config state cmd


fail : String -> ( Model model msg, Cmd (Msg msg) )
fail message =
    ( Failed message, Ports.teauiOut (Protocol.encodeError message) )


update : Config model msg effect -> Msg msg -> Model model msg -> ( Model model msg, Cmd (Msg msg) )
update config msg model =
    case model of
        Failed _ ->
            ( model, Cmd.none )

        Running state ->
            case msg of
                App appMsg ->
                    let
                        ( app, effect ) =
                            config.update appMsg state.app

                        ( next, cmd ) =
                            perform config effect { state | app = app }
                    in
                    render config next cmd

                FromHost value ->
                    case Decode.decodeValue Protocol.decodeIncoming value of
                        Err _ ->
                            ( model, Cmd.none )

                        Ok incoming ->
                            let
                                ( next, cmd ) =
                                    handle config incoming state
                            in
                            render config next cmd


subscriptions : Config model msg effect -> Model model msg -> Sub (Msg msg)
subscriptions config model =
    case model of
        Failed _ ->
            Sub.none

        Running state ->
            Sub.batch
                [ Ports.teauiIn FromHost
                , Sub.map App (config.subscriptions state.app)
                ]


{-| Routes a batch of events and query replies to the app, folding every
message through `update` before the one render that follows.
-}
handle : Config model msg effect -> Protocol.Incoming -> State model msg -> ( State model msg, Cmd (Msg msg) )
handle config incoming state =
    let
        handlers : Handlers msg
        handlers =
            Dict.get incoming.gen state.trees
                |> Maybe.withDefault Dict.empty

        eventMsgs : List msg
        eventMsgs =
            List.filterMap
                (\event ->
                    Protocol.lookup event.path event.name handlers
                        |> Maybe.andThen (\decoder -> Result.toMaybe (Decode.decodeValue decoder event.args))
                )
                incoming.events

        replyMsgs : List msg
        replyMsgs =
            List.filterMap
                (\reply ->
                    Dict.get reply.qid state.queries
                        |> Maybe.andThen (\decoder -> Result.toMaybe (Decode.decodeValue decoder reply.value))
                )
                incoming.replies

        answered : State model msg
        answered =
            { state
                | ack = incoming.seq
                , trees = prune incoming.gen state.trees
                , queries = List.foldl (\reply -> Dict.remove reply.qid) state.queries incoming.replies
            }
    in
    List.foldl
        (\appMsg ( current, cmds ) ->
            let
                ( app, effect ) =
                    config.update appMsg current.app

                ( next, cmd ) =
                    perform config effect { current | app = app }
            in
            ( next, cmd :: cmds )
        )
        ( answered, [] )
        (eventMsgs ++ replyMsgs)
        |> Tuple.mapSecond (List.reverse >> Cmd.batch)


{-| The host reports the gen of the tree it has applied, and only ever moves
forward, so older trees can be dropped. Also keep no more than a bounded
number, in case the host never sends anything.
-}
prune : Int -> Dict Int (Handlers msg) -> Dict Int (Handlers msg)
prune hostGen trees =
    let
        kept : Dict Int (Handlers msg)
        kept =
            Dict.filter (\gen _ -> gen >= hostGen) trees
    in
    if Dict.size kept > maxTrees then
        Dict.toList kept
            |> List.drop (Dict.size kept - maxTrees)
            |> Dict.fromList

    else
        kept


maxTrees : Int
maxTrees =
    32


render : Config model msg effect -> State model msg -> Cmd (Msg msg) -> ( Model model msg, Cmd (Msg msg) )
render config state cmd =
    let
        ( tree, handlers ) =
            Protocol.encodeTree (config.view state.app)

        gen : Int
        gen =
            state.gen + 1
    in
    ( Running
        { state
            | gen = gen
            , trees = prune (gen - maxTrees + 1) (Dict.insert gen handlers state.trees)
        }
    , Cmd.batch
        [ cmd
        , Ports.teauiOut (Protocol.encodeRender { gen = gen, ack = state.ack, tree = tree })
        ]
    )


perform : Config model msg effect -> effect -> State model msg -> ( State model msg, Cmd (Msg msg) )
perform config effect state =
    performEffect (config.perform effect) state


performEffect : Effect msg -> State model msg -> ( State model msg, Cmd (Msg msg) )
performEffect effect state =
    case effect of
        None ->
            ( state, Cmd.none )

        Batch effects ->
            List.foldl
                (\each ( current, cmds ) ->
                    let
                        ( next, cmd ) =
                            performEffect each current
                    in
                    ( next, cmd :: cmds )
                )
                ( state, [] )
                effects
                |> Tuple.mapSecond (List.reverse >> Cmd.batch)

        Command cmd ->
            ( state, Cmd.map App cmd )

        Exit code ->
            ( state, Ports.teauiOut (Protocol.encodeExit code) )

        Focus id ->
            ( state, Ports.teauiOut (Protocol.encodeFocus id) )

        Measure id toMsg ->
            let
                qid : Int
                qid =
                    state.nextQid + 1
            in
            ( { state
                | nextQid = qid
                , queries = Dict.insert qid (Decode.map toMsg (Decode.nullable decodeFrame)) state.queries
              }
            , Ports.teauiOut (Protocol.encodeQuery { qid = qid, name = "measure", id = id })
            )


decodeFrame : Decoder Frame
decodeFrame =
    Decode.map4 Frame
        (Decode.field "x" Decode.int)
        (Decode.field "y" Decode.int)
        (Decode.field "width" Decode.int)
        (Decode.field "height" Decode.int)
