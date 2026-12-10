module Main exposing (main)

import Json.Decode as Decode exposing (Value)
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import TeaUI.Style as Style
import Time


type alias Model =
    { name : String
    , clicks : Int
    , seconds : Int
    }


type Msg
    = Clicked
    | Tick Time.Posix
    | Quit


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = init
        , update = update
        , view = view
        , subscriptions = \_ -> Time.every 1000 Tick
        }


init : TeaUI.Context -> Value -> ( Model, Cmd Msg )
init _ flags =
    ( { name =
            Decode.decodeValue (Decode.field "name" Decode.string) flags
                |> Result.withDefault "TeaUI"
      , clicks = 0
      , seconds = 0
      }
    , Cmd.none
    )


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Clicked ->
            ( { model | clicks = model.clicks + 1 }, Cmd.none )

        Tick _ ->
            ( { model | seconds = model.seconds + 1 }, Cmd.none )

        Quit ->
            ( model, TeaUI.exit 0 )


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.padding 1, Attr.gap 1 ]
        [ TeaUI.styledText [ Attr.alignment "center" ]
            [ Style.plain "Hello to "
            , Style.span [ Style.bold, Style.foreground Style.yellow ] model.name
            ]
        , TeaUI.text [ Attr.alignment "center" ] ("Running for " ++ String.fromInt model.seconds ++ "s")
        , TeaUI.button
            [ Attr.title ("Clicked " ++ String.fromInt model.clicks ++ " times")
            , Attr.hotKey "c"
            , Events.onClick Clicked
            ]
            []
        , TeaUI.separator [ Attr.direction "horizontal" ]
        , TeaUI.button [ Attr.title "Quit", Attr.hotKey "q", Attr.purpose "cancel", Events.onClick Quit ] []
        ]
