module Main exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import TeaUI.Style


type alias Model =
    { count : Int }


type Msg
    = Increment
    | Decrement
    | Quit


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { count = 0 }, Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Increment ->
            ( { model | count = model.count + 1 }, Cmd.none )

        Decrement ->
            ( { model | count = model.count - 1 }, Cmd.none )

        Quit ->
            ( model, TeaUI.exit 0 )


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.gap 1, Attr.padding 1 ]
        [ TeaUI.text [] ("Count: " ++ String.fromInt model.count)
        , TeaUI.stackRight [ Attr.gap 1 ]
            [ TeaUI.button [ Attr.title "-1", Attr.hotKey "-", Events.onClick Decrement ] []
            , TeaUI.button [ Attr.title "+1", Attr.hotKey "+", Events.onClick Increment ] []
            ]
        , TeaUI.hotKey [ Attr.hotKey "q", Events.onPress Quit ]
        , TeaUI.text [ Attr.style (TeaUI.Style.style [ TeaUI.Style.dim ]) ] "+ and - to count, q to quit"
        ]
