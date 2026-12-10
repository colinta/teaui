module Samples.Hotkey exposing (main)

import Json.Encode as Encode
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    { count : Int, lastKey : String }


type Msg
    = Count String
    | Reset String


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { count = 0, lastKey = "none" }, Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Count key ->
            ( { count = model.count + 1, lastKey = key }, Cmd.none )

        Reset key ->
            ( { count = 0, lastKey = key }, Cmd.none )


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.width 48, Attr.height 3 ]
        [ TeaUI.hotKey
            [ Attr.hotKey "x"
            , Attr.string "label" "Count"
            , Events.onPressKey (.full >> Count)
            ]
        , TeaUI.hotKey
            [ Attr.json "hotKey" (Encode.object [ ( "char", Encode.string "r" ), ( "ctrl", Encode.bool True ) ])
            , Attr.string "label" "Reset"
            , Events.onPressKey (.full >> Reset)
            ]
        , TeaUI.text [] "HotKey registers without drawing"
        , TeaUI.text [] "Press x to count; Ctrl+R to reset"
        , TeaUI.text [] ("Count: " ++ String.fromInt model.count ++ " | Last key: " ++ model.lastKey)
        ]
