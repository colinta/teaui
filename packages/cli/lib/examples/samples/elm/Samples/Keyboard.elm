module Samples.Keyboard exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type Msg
    = Key String


main : TeaUI.Program String Msg
main =
    TeaUI.program
        { init = \_ _ -> ( "none", Cmd.none )
        , update = \(Key key) _ -> ( key, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


view : String -> TeaUI.Node Msg
view lastKey =
    TeaUI.keyboard
        [ Attr.width 32
        , Attr.height 3
        , Events.onKey (.full >> Key)
        ]
        [ TeaUI.stackDown []
            [ TeaUI.text [] "Press an unhandled key"
            , TeaUI.text [] ("Last key: " ++ lastKey)
            , TeaUI.text [] "Ctrl+C quits"
            ]
        ]
