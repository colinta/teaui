module Samples.Log exposing (main)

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
    TeaUI.log [ Attr.logs [ ( "info", "Server started" ), ( "warn", "Slow connection" ), ( "error", "Retry needed\nCheck the network" ) ] ]
