module Samples.Button exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type Msg
    = Clicked


main : TeaUI.Program Int Msg
main =
    TeaUI.program
        { init = \_ _ -> ( 0, Cmd.none )
        , update = \Clicked clicks -> ( clicks + 1, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


view : Int -> TeaUI.Node Msg
view clicks =
    TeaUI.button
        [ Attr.title ("Clicks: " ++ String.fromInt clicks)
        , Attr.purpose "primary"
        , Attr.hotKey "c"
        , Attr.width 24
        , Attr.height 3
        , Events.onClick Clicked
        ]
        []
