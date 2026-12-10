module Samples.Progress exposing (main)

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


view : TeaUI.Node Never
view =
    TeaUI.stackDown [ Attr.width 36, Attr.height 19 ]
        [ TeaUI.text [] "Default: empty, no percentage"
        , TeaUI.progress [ Attr.height 1 ]
        , TeaUI.text [] "Half: no percentage"
        , TeaUI.progress [ Attr.floatValue 50, Attr.height 1 ]
        , TeaUI.text [] "Centered percentage"
        , TeaUI.progress [ Attr.floatValue 65, Attr.bool "showPercent" True, Attr.location "center", Attr.purpose "primary", Attr.height 1 ]
        , TeaUI.text [] "Left: external percentage"
        , TeaUI.progress [ Attr.floatValue 5, Attr.bool "showPercent" True, Attr.location "left", Attr.height 1 ]
        , TeaUI.text [] "Right: clamped above maximum"
        , TeaUI.progress [ Attr.floatValue 150, Attr.bool "showPercent" True, Attr.location "right", Attr.height 1 ]
        , TeaUI.text [] "Custom range: 10..30, value 20"
        , TeaUI.progress [ Attr.float "min" 10, Attr.float "max" 30, Attr.floatValue 20, Attr.bool "showPercent" True, Attr.height 3 ]
        , TeaUI.text [] "Vertical: fills bottom to top"
        , TeaUI.progress [ Attr.direction "vertical", Attr.floatValue 50, Attr.purpose "proceed", Attr.width 3, Attr.height 4 ]
        ]
