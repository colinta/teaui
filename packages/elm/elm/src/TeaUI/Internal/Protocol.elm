module TeaUI.Internal.Protocol exposing
    ( Event
    , Flags
    , Handlers
    , Incoming
    , Reply
    , decodeFlags
    , decodeIncoming
    , encodeError
    , encodeExit
    , encodeFocus
    , encodeQuery
    , encodeRender
    , encodeTree
    , lookup
    , pathKey
    , version
    )

{-| The JSON that crosses the ports. The JS half lives in
`lib/protocol.ts`; keep them in step.
-}

import Dict exposing (Dict)
import Json.Decode as Decode exposing (Decoder)
import Json.Encode as Encode exposing (Value)
import TeaUI.Internal.Node exposing (Node(..))


version : Int
version =
    1



-- FLAGS


type alias Flags =
    { protocol : Int
    , width : Int
    , height : Int
    , app : Value
    }


decodeFlags : Decoder Flags
decodeFlags =
    Decode.map4 Flags
        (Decode.at [ "teaui", "protocol" ] Decode.int)
        (Decode.at [ "teaui", "width" ] Decode.int)
        (Decode.at [ "teaui", "height" ] Decode.int)
        (Decode.oneOf [ Decode.field "app" Decode.value, Decode.succeed Encode.null ])



-- TREE


{-| The handlers of one tree: path -> handler name -> decoder of the
handler's arguments.
-}
type alias Handlers msg =
    Dict String (Dict String (Decoder msg))


pathKey : List Int -> String
pathKey path =
    String.join "." (List.map String.fromInt path)


lookup : List Int -> String -> Handlers msg -> Maybe (Decoder msg)
lookup path name handlers =
    Dict.get (pathKey path) handlers
        |> Maybe.andThen (Dict.get name)


{-| Encodes a tree, and collects its handlers by path.
-}
encodeTree : Node msg -> ( Value, Handlers msg )
encodeTree node =
    encodeHelp [] node Dict.empty


encodeHelp : List Int -> Node msg -> Handlers msg -> ( Value, Handlers msg )
encodeHelp reversedPath (Node el) handlers =
    let
        ( children, withChildren ) =
            List.foldl
                (\child ( encoded, acc, index ) ->
                    let
                        ( value, next ) =
                            encodeHelp (index :: reversedPath) child acc
                    in
                    ( value :: encoded, next, index + 1 )
                )
                ( [], handlers, 0 )
                el.children
                |> (\( encoded, acc, _ ) -> ( List.reverse encoded, acc ))

        withHandlers : Handlers msg
        withHandlers =
            case el.handlers of
                [] ->
                    withChildren

                _ ->
                    Dict.insert (pathKey (List.reverse reversedPath)) (Dict.fromList el.handlers) withChildren

        fields : List ( String, Value )
        fields =
            List.filterMap identity
                [ Just ( "t", Encode.string el.tag )
                , Maybe.map (\key -> ( "k", Encode.string key )) el.key
                , Maybe.map (\id -> ( "id", Encode.string id )) el.id
                , nonEmpty "p" (Encode.object el.props) el.props
                , nonEmpty "on" (Encode.list (Tuple.first >> Encode.string) el.handlers) el.handlers
                , nonEmpty "c" (Encode.list identity children) children
                ]
    in
    ( Encode.object fields, withHandlers )


nonEmpty : String -> Value -> List a -> Maybe ( String, Value )
nonEmpty name value list =
    if List.isEmpty list then
        Nothing

    else
        Just ( name, value )



-- ELM -> HOST


encodeRender : { gen : Int, ack : Int, tree : Value } -> Value
encodeRender { gen, ack, tree } =
    Encode.object
        [ ( "type", Encode.string "render" )
        , ( "gen", Encode.int gen )
        , ( "ack", Encode.int ack )
        , ( "tree", tree )
        ]


encodeFocus : String -> Value
encodeFocus id =
    Encode.object
        [ ( "type", Encode.string "command" )
        , ( "name", Encode.string "focus" )
        , ( "id", Encode.string id )
        ]


encodeExit : Int -> Value
encodeExit code =
    Encode.object
        [ ( "type", Encode.string "exit" )
        , ( "code", Encode.int code )
        ]


encodeQuery : { qid : Int, name : String, id : String } -> Value
encodeQuery { qid, name, id } =
    Encode.object
        [ ( "type", Encode.string "query" )
        , ( "qid", Encode.int qid )
        , ( "name", Encode.string name )
        , ( "id", Encode.string id )
        ]


encodeError : String -> Value
encodeError message =
    Encode.object
        [ ( "type", Encode.string "error" )
        , ( "message", Encode.string message )
        ]



-- HOST -> ELM


type alias Event =
    { path : List Int
    , name : String
    , args : Value
    }


type alias Reply =
    { qid : Int
    , value : Value
    }


type alias Incoming =
    { seq : Int
    , gen : Int
    , events : List Event
    , replies : List Reply
    }


decodeIncoming : Decoder Incoming
decodeIncoming =
    Decode.map4 Incoming
        (Decode.field "seq" Decode.int)
        (Decode.field "gen" Decode.int)
        (optionalList "events"
            (Decode.map3 Event
                (Decode.field "path" (Decode.list Decode.int))
                (Decode.field "name" Decode.string)
                (Decode.oneOf [ Decode.field "args" Decode.value, Decode.succeed (Encode.list identity []) ])
            )
        )
        (optionalList "replies"
            (Decode.map2 Reply
                (Decode.field "qid" Decode.int)
                (Decode.oneOf [ Decode.field "value" Decode.value, Decode.succeed Encode.null ])
            )
        )


optionalList : String -> Decoder a -> Decoder (List a)
optionalList name decoder =
    Decode.oneOf
        [ Decode.field name (Decode.list decoder)
        , Decode.succeed []
        ]
