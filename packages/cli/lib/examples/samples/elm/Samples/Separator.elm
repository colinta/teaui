module Samples.Separator exposing (main)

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
    TeaUI.stackDown [ Attr.width 36, Attr.height 20 ]
        [ TeaUI.text [] "Horizontal borders"
        , TeaUI.stackDown [] (List.map horizontal borders)
        , TeaUI.text [] "Vertical: single / bold / double"
        , TeaUI.stackRight [ Attr.height 3 ]
            [ TeaUI.text [ Attr.width 8 ] "Left"
            , TeaUI.separator [ Attr.direction "vertical" ]
            , TeaUI.text [ Attr.width 8 ] "Middle"
            , TeaUI.separator [ Attr.direction "vertical", Attr.border "bold" ]
            , TeaUI.text [ Attr.width 8 ] "Right"
            , TeaUI.separator [ Attr.direction "vertical", Attr.border "double" ]
            ]
        , TeaUI.text [] "Numeric padding: 1 (five rows)"
        , TeaUI.separator [ Attr.direction "horizontal", Attr.border "double", Attr.padding 1 ]
        ]


borders : List String
borders =
    [ "single", "leading", "trailing", "bold", "dash", "dash2", "dash3", "dash4", "double" ]


horizontal : String -> TeaUI.Node Never
horizontal border =
    TeaUI.stackRight [ Attr.height 1 ]
        [ TeaUI.text [ Attr.width 10 ] border
        , TeaUI.separator [ Attr.direction "horizontal", Attr.border border, Attr.flex 1 ]
        ]
