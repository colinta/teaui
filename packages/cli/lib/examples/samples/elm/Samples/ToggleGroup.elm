module Samples.ToggleGroup exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    { single : List Int, multiple : List Int }


type Msg
    = SingleChanged (List Int)
    | MultipleChanged (List Int)


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { single = [ 1 ], multiple = [ 0, 2 ] }, Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        SingleChanged selected ->
            ( { model | single = selected }, Cmd.none )

        MultipleChanged selected ->
            ( { model | multiple = selected }, Cmd.none )


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.width 36, Attr.height 11 ]
        [ TeaUI.text [] "Single selection (click to toggle)"
        , TeaUI.toggleGroup
            [ Attr.titles singleTitles
            , Attr.selectedIndexes model.single
            , Attr.multiple False
            , Events.onToggleGroup (\_ selected -> SingleChanged selected)
            ]
        , TeaUI.text [] ("Single: " ++ describeSelection singleTitles model.single)
        , TeaUI.text [] "Multiple selection"
        , TeaUI.toggleGroup
            [ Attr.titles multipleTitles
            , Attr.selectedIndexes model.multiple
            , Attr.multiple True
            , Events.onToggleGroup (\_ selected -> MultipleChanged selected)
            ]
        , TeaUI.text [] ("Multiple: " ++ describeSelection multipleTitles model.multiple)
        , TeaUI.text [] "Click again to clear an option"
        ]


singleTitles : List String
singleTitles =
    [ "Left", "Center", "Right" ]


multipleTitles : List String
multipleTitles =
    [ "Bold", "Italic", "Underline" ]


describeSelection : List String -> List Int -> String
describeSelection titles selected =
    let
        names =
            List.filterMap (\index -> List.head (List.drop index titles)) selected
    in
    if List.isEmpty names then
        "none"

    else
        String.join ", " names
