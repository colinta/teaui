module Samples.At exposing (main)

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
    TeaUI.zstack [ Attr.width 28, Attr.height 5 ]
        [ TeaUI.at [ Attr.location "top-left" ] [ TeaUI.text [] "Start" ]
        , TeaUI.at [ Attr.location "top-right" ] [ TeaUI.text [] "Ready" ]
        , TeaUI.at [ Attr.location "center" ] [ TeaUI.text [] "TeaUI" ]
        , TeaUI.at [ Attr.location "bottom-left" ] [ TeaUI.text [] "Help" ]
        , TeaUI.at [ Attr.location "bottom-right" ] [ TeaUI.text [] "Exit" ]
        ]
