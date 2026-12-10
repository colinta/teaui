module ProtocolTest exposing (suite)

import Dict
import Expect
import Json.Decode as Decode
import Json.Encode as Encode
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import TeaUI.Internal.Protocol as Protocol
import TeaUI.Style as Style
import Test exposing (Test, describe, test)


type Msg
    = Clicked
    | Typed String


encode : TeaUI.Node Msg -> String
encode node =
    Protocol.encodeTree node
        |> Tuple.first
        |> Encode.encode 0


suite : Test
suite =
    describe "Protocol"
        [ describe "encodeTree"
            [ test "an element with props, handlers, a key, an id, and children" <|
                \() ->
                    TeaUI.stackDown [ Attr.key "k", Attr.id "main", Attr.gap 1 ]
                        [ TeaUI.text [] "hi"
                        , TeaUI.button [ Attr.title "Go", Events.onClick Clicked ] []
                        ]
                        |> encode
                        |> Expect.equal
                            ("""{"t":"tui-stack","k":"k","id":"main","p":{"direction":"down","gap":1},"c":["""
                                ++ """{"t":"elm-text","p":{"text":"hi"}},"""
                                ++ """{"t":"tui-button","p":{"title":"Go"},"on":["onClick"]}]}"""
                            )
            , test "leaves out empty fields" <|
                \() ->
                    TeaUI.space []
                        |> encode
                        |> Expect.equal """{"t":"tui-space"}"""
            , test "a later attribute replaces an earlier one" <|
                \() ->
                    TeaUI.button [ Attr.title "one", Attr.title "two", Events.onClick Clicked, Events.onClick Clicked ] []
                        |> encode
                        |> Expect.equal """{"t":"tui-button","p":{"title":"two"},"on":["onClick"]}"""
            , test "styled spans and tagged values" <|
                \() ->
                    TeaUI.styledText [ Attr.style (Style.style [ Style.bold ]) ]
                        [ Style.plain "a", Style.span [ Style.foreground Style.red ] "b" ]
                        |> encode
                        |> Expect.equal
                            """{"t":"elm-text","p":{"spans":[{"text":"a"},{"text":"b","style":{"foreground":"red"}}],"style":{"$teaui":"style","bold":true}}}"""
            , test "batched attributes" <|
                \() ->
                    TeaUI.input [ Attr.batch [ Attr.value "x", Attr.none ], Events.onInput Typed ]
                        |> encode
                        |> Expect.equal """{"t":"tui-input","p":{"value":"x"},"on":["onChange"]}"""
            ]
        , describe "handlers"
            [ test "are collected by path" <|
                \() ->
                    let
                        ( _, handlers ) =
                            Protocol.encodeTree
                                (TeaUI.stackDown []
                                    [ TeaUI.text [] "no handlers"
                                    , TeaUI.stackRight []
                                        [ TeaUI.input [ Events.onInput Typed ]
                                        , TeaUI.button [ Events.onClick Clicked ] []
                                        ]
                                    ]
                                )
                    in
                    Expect.equal
                        (Dict.toList handlers |> List.map (\( path, names ) -> ( path, Dict.keys names )))
                        [ ( "1.0", [ "onChange" ] ), ( "1.1", [ "onClick" ] ) ]
            , test "decode the handler's arguments" <|
                \() ->
                    let
                        ( _, handlers ) =
                            Protocol.encodeTree (TeaUI.input [ Events.onInput Typed ])
                    in
                    Protocol.lookup [] "onChange" handlers
                        |> Maybe.map (\decoder -> Decode.decodeString decoder """["abc"]""")
                        |> Expect.equal (Just (Ok (Typed "abc")))
            , test "map transforms the messages" <|
                \() ->
                    let
                        ( _, handlers ) =
                            Protocol.encodeTree (TeaUI.map (\_ -> Clicked) (TeaUI.input [ Events.onInput Typed ]))
                    in
                    Protocol.lookup [] "onChange" handlers
                        |> Maybe.map (\decoder -> Decode.decodeString decoder """["abc"]""")
                        |> Expect.equal (Just (Ok Clicked))
            ]
        , describe "decodeIncoming"
            [ test "reads events and replies" <|
                \() ->
                    Decode.decodeString Protocol.decodeIncoming
                        """{"seq":3,"gen":2,"events":[{"path":[0,1],"name":"onClick","args":[]}],"replies":[{"qid":1,"value":null}]}"""
                        |> Result.map (\incoming -> ( incoming.seq, incoming.gen, List.map .path incoming.events ))
                        |> Expect.equal (Ok ( 3, 2, [ [ 0, 1 ] ] ))
            , test "events and replies are optional" <|
                \() ->
                    Decode.decodeString Protocol.decodeIncoming """{"seq":1,"gen":1}"""
                        |> Result.map (\incoming -> ( incoming.events, incoming.replies ))
                        |> Expect.equal (Ok ( [], [] ))
            ]
        ]
