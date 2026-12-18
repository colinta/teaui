port module Fixtures exposing (main)

{-| Encodes sample views with the real Elm encoder. `bun run fixtures` writes
them to `fixtures/*.json`, and the host's contract tests render the same
files, so that both halves agree on the JSON.
-}

import Json.Decode
import Json.Encode as Encode exposing (Value)
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import TeaUI.Internal.Protocol as Protocol
import TeaUI.Style as Style


port fixtures : Value -> Cmd msg


type Msg
    = Clicked
    | Typed String
    | Checked Bool
    | Selected Int
    | Picked String
    | Slid Float


main : Program () () Never
main =
    Platform.worker
        { init = \() -> ( (), fixtures (Encode.list encode samples) )
        , update = \_ model -> ( model, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }


encode : ( String, { width : Int, height : Int }, TeaUI.Node Msg ) -> Value
encode ( name, size, node ) =
    Encode.object
        [ ( "name", Encode.string name )
        , ( "width", Encode.int size.width )
        , ( "height", Encode.int size.height )
        , ( "tree", Tuple.first (Protocol.encodeTree node) )
        ]


samples : List ( String, { width : Int, height : Int }, TeaUI.Node Msg )
samples =
    [ ( "counter"
      , { width = 24, height = 5 }
      , TeaUI.stackDown [ Attr.gap 1 ]
            [ TeaUI.text [] "Count: 0"
            , TeaUI.button [ Attr.title "+1", Attr.hotKey "c", Events.onClick Clicked ] []
            ]
      )
    , ( "styled-text"
      , { width = 30, height = 2 }
      , TeaUI.stackDown []
            [ TeaUI.styledText []
                [ Style.plain "plain "
                , Style.span [ Style.bold ] "bold "
                , Style.span [ Style.foreground Style.red, Style.underline ] "red"
                ]
            , TeaUI.text [ Attr.style (Style.style [ Style.italic, Style.background (Style.rgb 0 0 128) ]) ] "styled prop"
            ]
      )
    , ( "inputs"
      , { width = 30, height = 6 }
      , TeaUI.stackDown []
            [ TeaUI.input [ Attr.value "hello", Attr.placeholder "name", Events.onInput Typed ]
            , TeaUI.checkbox [ Attr.title "Agree", Attr.boolValue True, Events.onCheck Checked ]
            , TeaUI.toggle [ Attr.boolValue False ]
            , TeaUI.slider [ Attr.range ( 0, 10 ), Attr.floatValue 5, Attr.direction "horizontal", Events.onSlide Slid ]
            , TeaUI.dropdown
                [ Attr.choices [ ( "Red", Encode.string "red" ), ( "Blue", Encode.string "blue" ) ]
                , Attr.title "Color"
                , Events.onSelectValue Json.Decode.string Picked
                ]
            ]
      )
    , ( "picker"
      , { width = 20, height = 4 }
      , TeaUI.picker
            [ Attr.choices [ ( "Red", Encode.string "red" ), ( "Blue", Encode.string "blue" ) ]
            , Attr.multiple True
            , Attr.selectedValues [ Encode.string "blue" ]
            , Events.onSubmitValues Json.Decode.string (String.join "," >> Picked)
            ]
      )
    , ( "table"
      , { width = 24, height = 5 }
      , TeaUI.table
            [ Attr.columns
                [ { key = "name", title = "Name", width = Nothing, align = Nothing, sortable = False }
                , { key = "size", title = "Size", width = Just 6, align = Just "right", sortable = False }
                ]
            , Attr.rows [ [ ( "name", "core" ), ( "size", "12k" ) ], [ ( "name", "elm" ), ( "size", "3k" ) ] ]
            , Events.onSelectRow Selected
            ]
      )
    , ( "list"
      , { width = 16, height = 4 }
      , TeaUI.scrollableList []
            (List.map (\item -> TeaUI.text [] item) [ "one", "two", "three" ])
      )
    , ( "tree"
      , { width = 20, height = 4 }
      , TeaUI.tree []
            (TeaUI.text [] "Files")
            [ TeaUI.treeItem (TeaUI.text [] "src") [ TeaUI.treeItem (TeaUI.text [] "Main.elm") [] ]
            , TeaUI.treeItem (TeaUI.text [] "elm.json") []
            ]
      )
    , ( "chart"
      , { width = 24, height = 8 }
      , TeaUI.plot []
            [ TeaUI.barChart [ Attr.points [ ( 0, 3 ), ( 1, 5 ), ( 2, 1 ) ], Attr.xLabels [ "a", "b", "c" ] ] ]
      )
    , ( "canvas"
      , { width = 4, height = 2 }
      , TeaUI.canvas [ Attr.canvasOps [ Attr.canvasLine ( 0, 0 ) ( 7, 0 ), Attr.canvasSet 0 7 ] ]
      )
    , ( "sections"
      , { width = 30, height = 6 }
      , TeaUI.tabs []
            [ TeaUI.tabsSection [ Attr.title "One" ] [ TeaUI.text [] "first tab" ]
            , TeaUI.tabsSection [ Attr.title "Two" ] [ TeaUI.text [] "second tab" ]
            ]
      )
    , ( "box"
      , { width = 20, height = 4 }
      , TeaUI.box [ Attr.border "rounded", Attr.title "Box", Attr.background (Style.sgr 17) ] [ TeaUI.text [] "inside" ]
      )
    , ( "alignment"
      , { width = 20, height = 3 }
      , TeaUI.alignmentScope []
            [ TeaUI.at [ Attr.location "top-right" ]
                [ TeaUI.stackDown [] [ TeaUI.alignment [ Attr.alignmentPoint "card" ], TeaUI.text [] "card" ] ]
            , TeaUI.placement [ Attr.placeLeft (Attr.edge 0), Attr.placeRight (Attr.alignedTo "card" -1) ]
                [ TeaUI.text [] "left of card" ]
            ]
      )
    , ( "calendar"
      , { width = 24, height = 9 }
      , TeaUI.calendar [ Attr.date 1705320000000, Attr.visibleDate 1705320000000, Attr.now 1705320000000 ]
      )
    , ( "escaped"
      , { width = 20, height = 1 }
      , TeaUI.text [] "no \u{001B}[31mred"
      )
    ]
