port module Main exposing (main)

{-| A stopwatch: `Time.every` drives it, `TeaUI.onResize` reports the
terminal size, and two ports of its own talk to `run.mjs`.
-}

import Json.Decode exposing (Value)
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import Time


{-| Tells JavaScript about laps.
-}
port lap : String -> Cmd msg


{-| JavaScript can reset the stopwatch.
-}
port reset : (() -> msg) -> Sub msg


type alias Model =
    { tenths : Int
    , running : Bool
    , laps : List Int
    , size : TeaUI.Context
    }


type Msg
    = Tick Time.Posix
    | Toggle
    | Lap
    | Reset
    | Resized TeaUI.Context
    | Quit


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = init
        , update = update
        , view = view
        , subscriptions = subscriptions
        }


init : TeaUI.Context -> Value -> ( Model, Cmd Msg )
init context _ =
    ( { tenths = 0, running = True, laps = [], size = context }, Cmd.none )


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Tick _ ->
            ( { model | tenths = model.tenths + 1 }, Cmd.none )

        Toggle ->
            ( { model | running = not model.running }, Cmd.none )

        Lap ->
            ( { model | laps = model.tenths :: model.laps }, lap (format model.tenths) )

        Reset ->
            ( { model | tenths = 0, laps = [] }, Cmd.none )

        Resized size ->
            ( { model | size = size }, Cmd.none )

        Quit ->
            ( model, TeaUI.exit 0 )


subscriptions : Model -> Sub Msg
subscriptions model =
    Sub.batch
        [ if model.running then
            Time.every 100 Tick

          else
            Sub.none
        , reset (\() -> Reset)
        , TeaUI.onResize Resized
        ]


format : Int -> String
format tenths =
    String.fromInt (tenths // 10) ++ "." ++ String.fromInt (modBy 10 tenths) ++ "s"


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.padding 1, Attr.gap 1 ]
        [ TeaUI.digits [] (format model.tenths)
        , TeaUI.stackRight [ Attr.gap 1 ]
            [ TeaUI.button
                [ Attr.title
                    (if model.running then
                        "Pause"

                     else
                        "Start"
                    )
                , Attr.hotKey "space"
                , Events.onClick Toggle
                ]
                []
            , TeaUI.button [ Attr.title "Lap", Attr.hotKey "l", Events.onClick Lap ] []
            ]
        , TeaUI.stackDown [] (List.indexedMap viewLap (List.reverse model.laps))
        , TeaUI.text [] ("Terminal: " ++ String.fromInt model.size.width ++ "×" ++ String.fromInt model.size.height)
        , TeaUI.hotKey [ Attr.hotKey "q", Events.onPress Quit ]
        ]


viewLap : Int -> Int -> TeaUI.Node Msg
viewLap index tenths =
    TeaUI.text [] ("Lap " ++ String.fromInt (index + 1) ++ ": " ++ format tenths)
