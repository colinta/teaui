module Samples.TrackMouse exposing (main)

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
    TeaUI.trackMouse [ Attr.width 24, Attr.height 5 ]
        [ TeaUI.text [] "Move over this panel\nRulers show position." ]
