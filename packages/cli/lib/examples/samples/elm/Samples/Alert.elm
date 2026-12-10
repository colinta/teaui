module Samples.Alert exposing (main)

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
    TeaUI.stackDown []
        [ TeaUI.text [] "Document editor"
        , TeaUI.alert [ Attr.bool "visible" True, Attr.title "Unsaved changes", Attr.purpose "secondary" ]
            [ TeaUI.text [] "Save before closing this document." ]
        ]
