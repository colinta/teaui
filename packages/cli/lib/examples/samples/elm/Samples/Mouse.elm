module Samples.Mouse exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    { lastEvent : String, position : String }


type Msg
    = MouseEvent Events.MouseEvent


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { lastEvent = "none", position = "none" }, Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update (MouseEvent event) _ =
    ( { lastEvent = event.name
      , position = String.fromInt event.x ++ ", " ++ String.fromInt event.y
      }
    , Cmd.none
    )


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.width 40, Attr.height 4 ]
        [ TeaUI.text [] "Click or scroll this region"
        , TeaUI.mouse
            [ Attr.width 40
            , Attr.height 3
            , Attr.strings "mouse" [ "mouse.button.left", "mouse.wheel" ]
            , Events.onMouse MouseEvent
            ]
            [ TeaUI.stackDown []
                [ TeaUI.text [] ("Last event: " ++ model.lastEvent)
                , TeaUI.text [] ("Position: " ++ model.position)
                , TeaUI.text [] "Ctrl+C quits"
                ]
            ]
        ]
