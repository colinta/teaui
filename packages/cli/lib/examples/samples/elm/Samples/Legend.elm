module Samples.Legend exposing (main)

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
    TeaUI.stackDown [ Attr.width 48, Attr.height 8, Attr.gap 1 ]
        [ TeaUI.stackDown []
            [ TeaUI.text [] "Keyboard hints (48 columns)"
            , TeaUI.legend [ Attr.json "items" items ]
            ]
        , TeaUI.stackDown [ Attr.width 24 ]
            [ TeaUI.text [] "Wrapped (24 columns)"
            , TeaUI.legend [ Attr.json "items" items, Attr.purpose "primary" ]
            ]
        ]


items : Encode.Value
items =
    Encode.list identity
        [ Encode.object [ ( "key", Encode.list Encode.string [ "up", "down" ] ), ( "label", Encode.string "Move" ) ]
        , item "enter" "Select"
        , item "escape" "Cancel"
        , item "tab" "Switch"
        , item "C-c" "Quit"
        ]


item : String -> String -> Encode.Value
item key label =
    Encode.object [ ( "key", Encode.string key ), ( "label", Encode.string label ) ]
