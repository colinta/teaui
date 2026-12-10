module Samples.LineChart exposing (main)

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
    TeaUI.lineChart [ Attr.points [ ( 0, 1 ), ( 1, 4 ), ( 2, 2 ), ( 3, 5 ) ] ]
