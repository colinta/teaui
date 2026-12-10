module Samples.Window exposing (main)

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
    TeaUI.stackDown [ Attr.width 44, Attr.height 10 ]
        [ TeaUI.stackRight []
            [ TeaUI.window [ Attr.title "Inactive", Attr.width 22, Attr.height 4 ] [ TeaUI.text [] "rounded border" ]
            , TeaUI.window [ Attr.title "Active", Attr.width 22, Attr.height 4 ] [ TeaUI.text [] "double border" ]
            ]
        , TeaUI.window [ Attr.title "A title that is much too long", Attr.width 44, Attr.height 3, Attr.showClose False ]
            [ TeaUI.windowTitleBar [] [ TeaUI.text [] "[save]" ]
            , TeaUI.text [] "title bar views sit before the buttons"
            ]
        , TeaUI.window [ Attr.title "No buttons", Attr.width 44, Attr.height 2, Attr.showClose False, Attr.showMinimize False, Attr.showMaximize False ] []
        , TeaUI.window [ Attr.title "Minimized to one row", Attr.width 44, Attr.isMinimized True ] []
        ]
