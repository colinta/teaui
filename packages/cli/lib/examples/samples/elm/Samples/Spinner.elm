module Samples.Spinner exposing (main)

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
    TeaUI.stackDown [ Attr.width 44, Attr.height 16, Attr.background Style.default ]
        [ TeaUI.text [] "Spinner styles (initial frame)"
        , TeaUI.text [] "dots: default style and animation (1x1)"
        , TeaUI.spinner [ Attr.purpose "primary" ]
        , TeaUI.text [] "bounce: isAnimating = true (5x2)"
        , TeaUI.spinner [ Attr.string "style" "bounce", Attr.bool "isAnimating" True, Attr.purpose "proceed" ]
        , TeaUI.text [] "loop (5x1)"
        , TeaUI.spinner [ Attr.string "style" "loop", Attr.purpose "secondary" ]
        , TeaUI.text [] "kitt (7x1)"
        , TeaUI.spinner [ Attr.string "style" "kitt", Attr.purpose "red" ]
        , TeaUI.text [] "snake (3x3)"
        , TeaUI.spinner [ Attr.string "style" "snake", Attr.purpose "green" ]
        , TeaUI.text [] "Paused dots: still visible, same accent"
        , TeaUI.spinner [ Attr.bool "isAnimating" False, Attr.purpose "primary" ]
        ]
