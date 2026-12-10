module Samples.Toggle exposing (main)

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
    TeaUI.stackDown [ Attr.width 32, Attr.height 9 ]
        [ TeaUI.text [] "Normal: off / on"
        , pair 2
        , TeaUI.text [] "Compact: off / on"
        , pair 1
        , TeaUI.text []
            ("Notifications: "
                ++ (if value then
                        "on"

                    else
                        "off"
                   )
            )
        , TeaUI.toggle [ Attr.boolValue value, Events.onCheck Changed, Attr.width 6, Attr.height 2 ]
        , TeaUI.text [] "Click, or Tab then Space/Enter"
        ]


pair : Int -> TeaUI.Node Msg
pair height =
    TeaUI.stackRight [ Attr.gap 2, Attr.height height ]
        [ TeaUI.toggle [ Attr.boolValue False, Attr.width 6, Attr.height height ]
        , TeaUI.toggle [ Attr.boolValue True, Attr.width 6, Attr.height height ]
        ]
