module RuntimeTest exposing (suite)

import Dict
import Expect
import Json.Encode as Encode exposing (Value)
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import TeaUI.Internal.Protocol as Protocol
import TeaUI.Internal.Runtime as Runtime
import Test exposing (Test, describe, test)


type Msg
    = Add Int
    | Typed String


type alias Model =
    { total : Int, text : String, context : Runtime.Context }


config : Runtime.Config Model Msg (Cmd Msg)
config =
    { init = \context _ -> ( { total = 0, text = "", context = context }, Cmd.none )
    , update =
        \msg model ->
            case msg of
                Add n ->
                    ( { model | total = model.total + n }, Cmd.none )

                Typed text ->
                    ( { model | text = text }, Cmd.none )
    , view =
        \model ->
            TeaUI.stackDown []
                [ TeaUI.button [ Events.onClick (Add 1) ] []
                , TeaUI.button [ Events.onClick (Add 10) ] []
                , TeaUI.input [ Attr.value model.text, Events.onInput Typed ]
                ]
    , subscriptions = \_ -> Sub.none
    , perform = Runtime.Command
    }


flags : Int -> Value
flags protocol =
    Encode.object
        [ ( "teaui"
          , Encode.object
                [ ( "protocol", Encode.int protocol )
                , ( "width", Encode.int 80 )
                , ( "height", Encode.int 24 )
                ]
          )
        , ( "app", Encode.null )
        ]


start : Runtime.Model Model Msg
start =
    Runtime.init config (flags Protocol.version) |> Tuple.first


event : List Int -> String -> List Value -> Value
event path name args =
    Encode.object
        [ ( "path", Encode.list Encode.int path )
        , ( "name", Encode.string name )
        , ( "args", Encode.list identity args )
        ]


incoming : { seq : Int, gen : Int } -> List Value -> Runtime.Msg Msg
incoming { seq, gen } events =
    Runtime.FromHost
        (Encode.object
            [ ( "seq", Encode.int seq )
            , ( "gen", Encode.int gen )
            , ( "events", Encode.list identity events )
            ]
        )


send : Runtime.Msg Msg -> Runtime.Model Model Msg -> Runtime.Model Model Msg
send msg model =
    Runtime.update config msg model |> Tuple.first


state : Runtime.Model Model Msg -> Maybe (Runtime.State Model Msg)
state model =
    case model of
        Runtime.Running running ->
            Just running

        Runtime.Failed _ ->
            Nothing


suite : Test
suite =
    describe "Runtime"
        [ test "init passes the terminal size to the app, and renders" <|
            \() ->
                state start
                    |> Maybe.map (\s -> ( s.app.context, s.gen ))
                    |> Expect.equal (Just ( { width = 80, height = 24 }, 1 ))
        , test "init fails on a protocol mismatch" <|
            \() ->
                case Runtime.init config (flags (Protocol.version + 1)) |> Tuple.first of
                    Runtime.Failed message ->
                        Expect.equal (String.contains "protocol mismatch" message) True

                    Runtime.Running _ ->
                        Expect.fail "expected Failed"
        , test "init fails without TeaUI flags" <|
            \() ->
                case Runtime.init config Encode.null |> Tuple.first of
                    Runtime.Failed _ ->
                        Expect.pass

                    Runtime.Running _ ->
                        Expect.fail "expected Failed"
        , test "routes an event to the handler at its path" <|
            \() ->
                start
                    |> send (incoming { seq = 1, gen = 1 } [ event [ 1 ] "onClick" [] ])
                    |> state
                    |> Maybe.map (.app >> .total)
                    |> Expect.equal (Just 10)
        , test "folds every event of a batch, then renders once" <|
            \() ->
                start
                    |> send
                        (incoming { seq = 1, gen = 1 }
                            [ event [ 0 ] "onClick" []
                            , event [ 1 ] "onClick" []
                            , event [ 2 ] "onChange" [ Encode.string "hi" ]
                            ]
                        )
                    |> state
                    |> Maybe.map (\s -> ( s.app.total, s.app.text, s.gen ))
                    |> Expect.equal (Just ( 11, "hi", 2 ))
        , test "acknowledges the host's seq" <|
            \() ->
                start
                    |> send (incoming { seq = 4, gen = 1 } [])
                    |> state
                    |> Maybe.map .ack
                    |> Expect.equal (Just 4)
        , test "resolves events against the tree the host had applied" <|
            \() ->
                start
                    |> send (Runtime.App (Add 100))
                    -- gen 2 was rendered, but the host still shows gen 1
                    |> send (incoming { seq = 1, gen = 1 } [ event [ 0 ] "onClick" [] ])
                    |> state
                    |> Maybe.map (.app >> .total)
                    |> Expect.equal (Just 101)
        , test "drops events for a tree it no longer has" <|
            \() ->
                start
                    |> send (incoming { seq = 1, gen = 7 } [ event [ 0 ] "onClick" [] ])
                    |> state
                    |> Maybe.map (.app >> .total)
                    |> Expect.equal (Just 0)
        , test "drops events for paths or handlers that do not exist" <|
            \() ->
                start
                    |> send
                        (incoming { seq = 1, gen = 1 }
                            [ event [ 5 ] "onClick" []
                            , event [ 0 ] "onSubmit" []
                            , event [ 2 ] "onChange" [ Encode.int 3 ]
                            ]
                        )
                    |> state
                    |> Maybe.map (\s -> ( s.app.total, s.app.text ))
                    |> Expect.equal (Just ( 0, "" ))
        , test "forgets trees older than the one the host reports" <|
            \() ->
                start
                    |> send (Runtime.App (Add 1))
                    |> send (Runtime.App (Add 1))
                    |> send (incoming { seq = 1, gen = 3 } [])
                    |> state
                    |> Maybe.map (.trees >> Dict.keys)
                    |> Expect.equal (Just [ 3, 4 ])
        , test "keeps a bounded number of trees" <|
            \() ->
                List.foldl (\_ model -> send (Runtime.App (Add 1)) model) start (List.range 1 100)
                    |> state
                    |> Maybe.map (.trees >> Dict.size)
                    |> Expect.equal (Just 32)
        , test "ignores messages it cannot read" <|
            \() ->
                start
                    |> send (Runtime.FromHost (Encode.string "nonsense"))
                    |> state
                    |> Maybe.map .gen
                    |> Expect.equal (Just 1)
        ]
