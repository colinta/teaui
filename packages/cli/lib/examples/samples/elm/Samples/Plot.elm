module Samples.Plot exposing (main)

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
    TeaUI.plot
        [ Attr.title "Daily orders"
        , Attr.yLabelFormat { decimals = 0, hideBelow = Just 4, prefix = "", suffix = "" }
        ]
        [ TeaUI.barChart
            [ Attr.points [ ( 0, 2 ), ( 1, 5 ), ( 2, 3 ), ( 3, 8 ) ]
            , Attr.xLabels [ "1", "", "3", "" ]
            , Attr.int "barWidth" 3
            ]
        ]
