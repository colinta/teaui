module Samples.RadioGroup exposing (main)

import Json.Decode as Decode
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    String


type Msg
    = Changed String


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( "standard", Cmd.none )
        , update = \(Changed value) _ -> ( value, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


options : List ( String, String )
options =
    [ ( "Economy", "economy" ), ( "Standard", "standard" ), ( "Express", "express" ) ]


describeSelection : String -> String
describeSelection value =
    "Shipping: "
        ++ (options
                |> List.filter (\( _, option ) -> option == value)
                |> List.head
                |> Maybe.map Tuple.first
                |> Maybe.withDefault "none"
           )


view : Model -> TeaUI.Node Msg
view value =
    TeaUI.radioGroup [ Attr.width 32, Attr.height 5, Attr.value value, Events.onChangeValue Decode.string Changed ]
        [ TeaUI.stackDown [ Attr.gap 1 ]
            [ TeaUI.stackDown []
                (List.map
                    (\( title, option ) -> TeaUI.radio [ Attr.key option, Attr.title title, Attr.value option ])
                    options
                )
            , TeaUI.text [] (describeSelection value)
            ]
        ]
