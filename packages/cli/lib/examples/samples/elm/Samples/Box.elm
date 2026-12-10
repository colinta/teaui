module Samples.Box exposing (main)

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
    TeaUI.box
        [ Attr.border "rounded"
        , Attr.title "Greeting"
        , Attr.bool "highlight" True
        , Attr.location "center"
        , Attr.width 24
        , Attr.height 5
        ]
        [ TeaUI.text [] "Hello from a box!" ]
