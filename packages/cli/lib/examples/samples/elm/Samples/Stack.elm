module Samples.Stack exposing (main)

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
    TeaUI.stackDown [ Attr.width 44, Attr.height 13 ]
        [ TeaUI.text [] "Directions: same children A, B, C"
        , TeaUI.stackRight [ Attr.gap 2 ] [ TeaUI.text [ Attr.width 21 ] "down (gap 1)", TeaUI.text [ Attr.width 21 ] "up (gap 1)" ]
        , TeaUI.stackRight [ Attr.height 5, Attr.gap 2 ]
            [ TeaUI.stackDown [ Attr.width 21, Attr.height 5, Attr.gap 1 ] letters
            , TeaUI.stackUp [ Attr.width 21, Attr.height 5, Attr.gap 1 ] letters
            ]
        , TeaUI.text [] "right (gap 2)"
        , TeaUI.stackRight [ Attr.gap 2 ] letters
        , TeaUI.text [] "left (gap 2)"
        , TeaUI.stackLeft [ Attr.gap 2 ] letters
        , fillExample True
        , fillExample False
        ]


letters : List (TeaUI.Node Never)
letters =
    List.map (TeaUI.text []) [ "A", "B", "C" ]


fillExample : Bool -> TeaUI.Node Never
fillExample fill =
    TeaUI.stackRight [ Attr.gap 1 ]
        [ TeaUI.text [ Attr.width 15 ]
            (if fill then
                "fill=true"

             else
                "fill=false"
            )
        , TeaUI.stackRight [ Attr.bool "fill" fill ]
            [ TeaUI.text [ Attr.flex 1 ] "A", TeaUI.text [ Attr.flex 1 ] "B" ]
        ]
