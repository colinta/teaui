module Samples.Dropdown exposing (main)

import Json.Decode as Decode
import Json.Encode as Encode
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    { single : Maybe String
    , multiple : List String
    }


type Msg
    = Selected (Maybe String)
    | SelectedMultiple (List String)


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { single = Nothing, multiple = [ "apple", "cherry" ] }, Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Selected value ->
            ( { model | single = value }, Cmd.none )

        SelectedMultiple values ->
            ( { model | multiple = values }, Cmd.none )


choices : List ( String, Encode.Value )
choices =
    List.map (Tuple.mapSecond Encode.string)
        [ ( "Apple", "apple" ), ( "Banana", "banana" ), ( "Cherry", "cherry" ) ]


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.width 30, Attr.height 12 ]
        [ TeaUI.text [] "Single selection"
        , TeaUI.dropdown
            [ Attr.choices choices
            , Attr.title "Pick a fruit"
            , Attr.multiple False
            , Attr.json "selected" (Maybe.map Encode.string model.single |> Maybe.withDefault Encode.null)
            , Attr.height 1
            , Events.onSelectValue (Decode.nullable Decode.string) Selected
            ]
        , TeaUI.text [] "Multiple selection"
        , TeaUI.dropdown
            [ Attr.choices choices
            , Attr.title "Pick several fruits"
            , Attr.multiple True
            , Attr.json "selected" (Encode.list Encode.string model.multiple)
            , Attr.height 1
            , Events.onSelectValues Decode.string SelectedMultiple
            ]
        , TeaUI.space [ Attr.flex 1 ]
        ]
