module Samples.Grid exposing (main)

import Json.Encode as Encode
import TeaUI
import TeaUI.Attr as Attr


main : TeaUI.Program () Never
main =
    TeaUI.program
        { init = \_ _ -> ( (), Cmd.none )
        , update = \_ model -> ( model, Cmd.none )
        , view = \_ -> view
        , subscriptions = \_ -> Sub.none
        }


view : TeaUI.Node Never
view =
    TeaUI.grid
        [ Attr.width 36
        , Attr.height 12
        , Attr.json "columns"
            (Encode.list identity
                [ Encode.object []
                , Encode.object [ ( "align", Encode.string "right" ) ]
                , Encode.object [ ( "width", Encode.string "fill" ) ]
                ]
            )
        ]
        [ row [ Attr.string "type" "header" ] [ "Fruit", "Qty", "Note" ]
        , row [] [ "Apples", "3", "fresh" ]
        , row [] [ "Bananas", "12", "ripe" ]
        , row [] [ "Cherries", "40" ]
        , row [ Attr.string "type" "header" ] [ "Total", "55" ]
        , TeaUI.text [] "Cherries are out of stock."
        ]


row : List (TeaUI.Attribute msg) -> List String -> TeaUI.Node msg
row attributes cells =
    TeaUI.gridRow attributes (List.map (TeaUI.text []) cells)
