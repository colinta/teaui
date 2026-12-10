module Samples.CollapsibleText exposing (main)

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
    TeaUI.collapsibleText
        [ Attr.preview 2, Attr.purpose "primary", Attr.width 32, Attr.height 4 ]
        "Deployment summary\n3 checks passed\nNo warnings found\nReady to release"
