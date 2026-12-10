module Samples.Canvas exposing (main)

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
    TeaUI.canvas
        [ Attr.width 24
        , Attr.height 8

        -- Each terminal cell contains 2 by 4 braille pixels.
        , Attr.canvasOps
            [ Attr.canvasRect { x = 0, y = 0, width = 48, height = 32 }
            , Attr.canvasLine ( 0, 31 ) ( 47, 0 )
            , Attr.canvasCircle ( 24, 16 ) 10
            ]
        ]
