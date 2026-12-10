module Samples.Calendar exposing (main)

import Json.Decode as Decode
import Task
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import Time


type alias Model =
    { date : Int
    , visibleDate : Int
    }


type Msg
    = DateChanged Int
    | VisibleDateChanged Int
    | TimeZoneLoaded Time.Zone


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init =
            \_ _ ->
                ( initialModel Time.utc, Task.perform TimeZoneLoaded Time.here )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        DateChanged date ->
            ( { model | date = date }, Cmd.none )

        VisibleDateChanged date ->
            ( { model | visibleDate = date }, Cmd.none )

        TimeZoneLoaded zone ->
            ( initialModel zone, Cmd.none )


initialModel : Time.Zone -> Model
initialModel zone =
    -- June 29 and June 1, 2026. Anchors are noon UTC; convert to local midnight.
    { date = localMidnight zone 1782734400000
    , visibleDate = localMidnight zone 1780315200000
    }


localMidnight : Time.Zone -> Int -> Int
localMidnight zone noonMillis =
    let
        noon =
            Time.millisToPosix noonMillis

        -- Noon UTC is either the desired local day or (east of UTC+12) the next.
        dayOffset =
            if Time.toDay zone noon == Time.toDay Time.utc noon then
                0

            else
                -86400000

        elapsed =
            (Time.toHour zone noon * 60 + Time.toMinute zone noon) * 60000
    in
    noonMillis + dayOffset - elapsed


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.calendar
        [ Attr.date model.date
        , Attr.visibleDate model.visibleDate
        , Events.on "onChange" (Decode.map DateChanged Decode.int)
        , Events.onVisibleDate VisibleDateChanged
        ]
