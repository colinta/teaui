module Samples.Scrollable exposing (main)

import Json.Encode as Encode
import TeaUI
import TeaUI.Attr as Attr


main : TeaUI.Program () Never
main =
    TeaUI.program
        { init = \_ _ -> ( (), Cmd.none )
        , update = \_ model -> ( model, Cmd.none )
        , view = \_ -> view
        , subscriptions = \_ -> Sub.none
        }


grid : String
grid =
    List.range 1 8
        |> List.map (\index -> ".....Row " ++ String.fromInt index ++ ": ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789")
        |> String.join "\n"


view : TeaUI.Node Never
view =
    -- Declarative offsets reproduce the React example's imperative scroll calls.
    TeaUI.stackDown [ Attr.width 40, Attr.height 17 ]
        [ TeaUI.text [] "Vertical: reveal item 7"
        , TeaUI.scrollableDown
            [ Attr.width 40
            , Attr.height 4
            , Attr.string "scrollable" "vertical"
            , Attr.string "showScrollbars" "vertical"
            , Attr.offset { x = 0, y = 3 }
            ]
            (List.range 1 10 |> List.map (\index -> TeaUI.text [] ("Item " ++ String.fromInt index ++ ": scroll to reveal")))
        , TeaUI.text [] "Horizontal: scrollBy(22, 0)"
        , TeaUI.scrollableRight
            [ Attr.width 40
            , Attr.height 2
            , Attr.gap 2
            , Attr.string "scrollable" "horizontal"
            , Attr.string "showScrollbars" "horizontal"
            , Attr.offset { x = 22, y = 0 }
            ]
            [ TeaUI.text [ Attr.width 20 ] "One: 0123456789ABCDE"
            , TeaUI.text [ Attr.width 20 ] "Two: abcdefghijklmno"
            , TeaUI.text [ Attr.width 20 ] "Three: QRSTUVWXYZabc"
            ]
        , TeaUI.text [] "Both axes: scrollBy(5, 2)"
        , TeaUI.scrollableDown
            [ Attr.width 40
            , Attr.height 4
            , Attr.string "scrollable" "both"
            , Attr.showScrollbars True
            , Attr.json "contentSize" (Encode.object [ ( "width", Encode.int 60 ), ( "height", Encode.int 8 ) ])
            , Attr.offset { x = 5, y = 2 }
            ]
            [ TeaUI.text [ Attr.width 60, Attr.height 8, Attr.wrap False ] grid ]
        , TeaUI.text [] "No scrollbar: advancePage(1)"
        , TeaUI.scrollableDown
            [ Attr.width 40
            , Attr.height 3
            , Attr.string "scrollable" "vertical"
            , Attr.showScrollbars False
            , Attr.offset { x = 0, y = 3 }
            ]
            (List.range 1 6 |> List.map (\index -> TeaUI.text [] ("Quiet item " ++ String.fromInt index)))
        ]
