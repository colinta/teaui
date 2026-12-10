module Samples.Pressable exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    { keyboardClicks : Int, mouseClicks : Int }


type Msg
    = KeyboardClicked
    | MouseClicked


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { keyboardClicks = 0, mouseClicks = 0 }, Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        KeyboardClicked ->
            ( { model | keyboardClicks = model.keyboardClicks + 1 }, Cmd.none )

        MouseClicked ->
            ( { model | mouseClicks = model.mouseClicks + 1 }, Cmd.none )


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.width 40, Attr.height 6 ]
        [ TeaUI.text [] "Custom surfaces (no button decoration)"
        , TeaUI.pressable
            [ Attr.width 40
            , Attr.height 2
            , Attr.purpose "primary"
            , Attr.string "foreground" "white"
            , Attr.bool "focusable" True
            , Events.onClick KeyboardClicked
            ]
            [ TeaUI.stackDown [] [ TeaUI.text [] ("Keyboard + mouse\nActivations: " ++ String.fromInt model.keyboardClicks) ] ]
        , TeaUI.pressable
            [ Attr.width 40
            , Attr.height 2
            , Attr.purpose "proceed"
            , Attr.bool "focusable" False
            , Events.onClick MouseClicked
            ]
            [ TeaUI.stackDown [] [ TeaUI.text [] ("Mouse only (focusable: false)\nActivations: " ++ String.fromInt model.mouseClicks) ] ]
        , TeaUI.text [] "Tab then Enter, or click; Ctrl+C quits"
        ]
