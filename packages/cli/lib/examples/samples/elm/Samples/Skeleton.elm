module Samples.Skeleton exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Style as Style


main : TeaUI.Program () Never
main =
    TeaUI.program
        { init = \_ _ -> ( (), Cmd.none )
        , update = \_ model -> ( model, Cmd.none )
        , view = \_ -> view
        , subscriptions = \_ -> Sub.none
        }


view : TeaUI.Node Never
view =
    TeaUI.stackDown [ Attr.width 44, Attr.height 13, Attr.background Style.default ]
        [ TeaUI.text [] "Skeleton loading placeholders"
        , TeaUI.stackRight [ Attr.height 5, Attr.gap 1 ]
            [ TeaUI.stackDown [ Attr.width 14 ]
                [ TeaUI.text [] "rect (default)", TeaUI.skeleton [ Attr.width 14, Attr.height 4 ] ]
            , TeaUI.stackDown [ Attr.width 14 ]
                [ TeaUI.text [] "rounded-rect", TeaUI.skeleton [ Attr.string "shape" "rounded-rect", Attr.width 14, Attr.height 4 ] ]
            , TeaUI.stackDown [ Attr.width 14 ]
                [ TeaUI.text [] "circle (8x4)", TeaUI.skeleton [ Attr.string "shape" "circle", Attr.width 8, Attr.height 4 ] ]
            ]
        , TeaUI.text [] "row: natural height = 1"
        , TeaUI.skeleton [ Attr.string "shape" "row", Attr.heightNatural ]
        , TeaUI.text [] "column: natural width = 1"
        , TeaUI.skeleton [ Attr.string "shape" "column", Attr.widthNatural, Attr.height 4 ]
        ]
