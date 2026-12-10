module Samples.Picker exposing (main)

import Json.Decode as Decode
import Json.Encode as Encode
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type Msg
    = Picked String
    | PickedMany (List String)


main : TeaUI.Program String Msg
main =
    TeaUI.program
        { init = \_ _ -> ( "nothing yet", Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> String -> ( String, Cmd Msg )
update msg _ =
    case msg of
        Picked value ->
            ( value, Cmd.none )

        PickedMany values ->
            ( String.join ", " values, Cmd.none )


choices : List ( String, Encode.Value )
choices =
    List.map (Tuple.mapSecond Encode.string)
        [ ( "Apple", "apple" ), ( "Banana", "banana" ), ( "Cherry", "cherry" ), ( "Durian", "durian" ) ]


view : String -> TeaUI.Node Msg
view picked =
    TeaUI.stackDown [ Attr.width 30, Attr.height 12 ]
        [ TeaUI.text [] "Single selection"
        , TeaUI.picker [ Attr.choices choices, Events.onSubmitValue Decode.string Picked ]
        , TeaUI.text [] "Multiple, filterable"
        , TeaUI.picker
            [ Attr.choices choices
            , Attr.multiple True
            , Attr.filterable True
            , Attr.selectedValues [ Encode.string "banana" ]
            , Events.onSubmitValues Decode.string PickedMany
            ]
        , TeaUI.text [] ("Picked: " ++ picked)
        ]
