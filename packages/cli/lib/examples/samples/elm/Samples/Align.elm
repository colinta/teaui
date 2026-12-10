module Samples.Align exposing (main)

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
    TeaUI.align [ Attr.width 21, Attr.height 4 ]
        [ TeaUI.text [] "TeaUI project details"
        , TeaUI.alignRow [] [ TeaUI.text [] "Name", TeaUI.text [] "TeaUI" ]
        , TeaUI.alignRow [] [ TeaUI.text [] "Language", TeaUI.text [] "TypeScript" ]
        , TeaUI.alignRow [] [ TeaUI.text [] "Status", TeaUI.text [] "Ready" ]
        ]
