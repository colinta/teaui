module Samples.Desktop exposing (main)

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
    TeaUI.stackDown [ Attr.width 44, Attr.height 17 ]
        [ TeaUI.desktop [ Attr.height 9 ]
            [ TeaUI.window [ Attr.title "Notes", Attr.x 0, Attr.y 0, Attr.width 24, Attr.height 6 ]
                [ TeaUI.text [] "floating layout" ]
            , TeaUI.window [ Attr.title "Tools", Attr.x 18, Attr.y 3, Attr.width 26, Attr.height 6 ]
                [ TeaUI.text [] "drag the title bar" ]
            , TeaUI.window [ Attr.title "Help", Attr.bool "isMinimized" True ] []
            ]
        , TeaUI.desktop [ Attr.string "layout" "tiled", Attr.height 8 ]
            [ TeaUI.window [ Attr.title "Main" ] [ TeaUI.text [] "tiled layout" ]
            , TeaUI.window [ Attr.title "Stacked" ] [ TeaUI.text [] "drag the border" ]
            , TeaUI.window [ Attr.title "Minimized", Attr.bool "isMinimized" True ] []
            ]
        ]
