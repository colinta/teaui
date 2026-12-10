module Samples.BarChart exposing (main)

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
    TeaUI.barChart
        [ Attr.points [ ( 0, 2 ), ( 1, 4 ), ( 2, 6 ), ( 3, 8 ) ]
        , Attr.int "barWidth" 2
        ]
