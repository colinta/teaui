module Samples.FontStyle exposing (main)

import Json.Decode as Decode
import Json.Encode as Encode
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    { bold : Bool
    , italic : Bool
    , underline : Bool
    , strikethrough : Bool
    }


type Msg
    = Changed Model


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { bold = True, italic = False, underline = True, strikethrough = False }, Cmd.none )
        , update = \(Changed value) _ -> ( value, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


fields : Model -> List ( String, Bool )
fields value =
    [ ( "bold", value.bold )
    , ( "italic", value.italic )
    , ( "underline", value.underline )
    , ( "strikethrough", value.strikethrough )
    ]


decoder : Decode.Decoder Model
decoder =
    Decode.map4 Model
        (Decode.field "bold" Decode.bool)
        (Decode.field "italic" Decode.bool)
        (Decode.field "underline" Decode.bool)
        (Decode.field "strikethrough" Decode.bool)


view : Model -> TeaUI.Node Msg
view model =
    let
        enabled =
            fields model |> List.filter Tuple.second |> List.map Tuple.first

        description =
            if List.isEmpty enabled then
                "none"

            else
                String.join ", " enabled
    in
    TeaUI.stackDown [ Attr.width 48, Attr.height 5, Attr.gap 1 ]
        [ TeaUI.fontStyle
            [ Attr.jsonValue (Encode.object (List.map (Tuple.mapSecond Encode.bool) (fields model)))
            , Events.onChangeValue decoder Changed
            ]
        , TeaUI.text [] ("Enabled: " ++ description)
        ]
