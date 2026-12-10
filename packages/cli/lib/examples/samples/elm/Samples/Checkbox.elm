module Samples.Checkbox exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    Bool


type Msg
    = Changed Bool


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( False, Cmd.none )
        , update = \(Changed value) _ -> ( value, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


view : Model -> TeaUI.Node Msg
view value =
    TeaUI.checkbox
        [ Attr.title
            ("Notifications: "
                ++ (if value then
                        "on"

                    else
                        "off"
                   )
            )
        , Attr.boolValue value
        , Attr.purpose "primary"
        , Attr.width 24
        , Attr.height 1
        , Events.onCheck Changed
        ]
