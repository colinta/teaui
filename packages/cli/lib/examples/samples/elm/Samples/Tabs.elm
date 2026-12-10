module Samples.Tabs exposing (main)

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
    TeaUI.stackDown [ Attr.width 36, Attr.height 10 ]
        [ TeaUI.text [] "Bordered: second tab selected"
        , TeaUI.tabs [ Attr.bool "border" True, Attr.selected 1, Attr.width 36, Attr.height 4 ]
            [ section "Info" "Information panel"
            , section "Settings" "Change your preferences."
            , section "Help" "Help panel"
            ]
        , TeaUI.space [ Attr.height 1 ]
        , TeaUI.text [] "Borderless: first tab selected"
        , TeaUI.tabs [ Attr.bool "border" False, Attr.selected 0, Attr.width 36, Attr.height 3 ]
            [ section "Overview" "Welcome to TeaUI.", section "Details" "More details here." ]
        ]


section : String -> String -> TeaUI.Node Never
section title content =
    TeaUI.tabsSection [ Attr.title title ] [ TeaUI.text [] content ]
