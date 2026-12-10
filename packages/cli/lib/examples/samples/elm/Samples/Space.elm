module Samples.Space exposing (main)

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
    TeaUI.stackDown [ Attr.width 40, Attr.height 14, Attr.background Style.default ]
        [ TeaUI.text [] "Natural: no implicit gap"
        , TeaUI.stackRight [ Attr.height 1 ] [ TeaUI.text [] "A", TeaUI.space [], TeaUI.text [] "B" ]
        , TeaUI.text [] "Fixed width: 4 columns"
        , TeaUI.stackRight [ Attr.height 1 ] [ TeaUI.text [] "Left", TeaUI.space [ Attr.width 4 ], TeaUI.text [] "Right" ]
        , TeaUI.text [] "Flexible: consumes remaining width"
        , TeaUI.stackRight [ Attr.height 1 ] [ TeaUI.text [] "Left", TeaUI.space [ Attr.flex 1 ], TeaUI.text [] "Right" ]
        , TeaUI.text [] "Fixed height: 2 rows"
        , TeaUI.text [] "Top"
        , TeaUI.space [ Attr.height 2 ]
        , TeaUI.text [] "Bottom"
        , TeaUI.text [] "Background: cyan, 8 x 2"
        , TeaUI.stackRight [ Attr.height 2 ] [ TeaUI.text [] "[", TeaUI.space [ Attr.width 8, Attr.height 2, Attr.background Style.cyan ], TeaUI.text [] "]" ]
        ]
