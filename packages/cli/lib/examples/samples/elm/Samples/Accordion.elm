module Samples.Accordion exposing (main)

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
    TeaUI.accordion [ Attr.multiple False, Attr.width 30, Attr.height 5 ]
        [ TeaUI.accordionSection [ Attr.title "Overview", Attr.isOpen True ]
            [ TeaUI.text [] "Hello, world!" ]
        , TeaUI.accordionSection [ Attr.title "Details" ]
            [ TeaUI.text [] "Click to reveal details." ]
        ]
