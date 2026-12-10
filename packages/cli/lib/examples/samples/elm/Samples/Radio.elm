module Samples.Radio exposing (main)

import Json.Decode as Decode
import Json.Encode as Encode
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
        { init = \_ _ -> ( "comfortable", Cmd.none )
        , update = \(Changed value) _ -> ( value, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


view : Model -> TeaUI.Node Msg
view value =
    TeaUI.stackDown [ Attr.width 28, Attr.height 5 ]
        [ TeaUI.text [] "Choose a density"
        , TeaUI.radioGroup [ Attr.value value, Events.onChangeValue Decode.string Changed, Attr.purpose "primary" ]
            [ TeaUI.stackDown []
                [ option "Compact" "compact" "c"
                , option "Comfortable" "comfortable" "o"
                , option "Spacious" "spacious" "s"
                ]
            ]
        , TeaUI.text [] ("Selected: " ++ value)
        ]


option : String -> String -> String -> TeaUI.Node Msg
option title value char =
    TeaUI.radio
        [ Attr.title title
        , Attr.value value
        , Attr.height 1
        , Attr.json "hotKey" (Encode.object [ ( "char", Encode.string char ), ( "alt", Encode.bool True ) ])
        ]
