module Samples.Pane exposing (main)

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
    TeaUI.stackDown [ Attr.width 44, Attr.height 8 ]
        [ TeaUI.pane [ Attr.bool "border" True, Attr.bool "collapsible" True, Attr.width 44, Attr.height 5 ]
            [ TeaUI.text [] "Folders\nInbox\nDrafts"
            , TeaUI.text [] "Files\nOne.txt\nTwo.txt"
            , TeaUI.text [] "Preview\nSelected message\nDrag separators to resize"
            ]
        , TeaUI.pane [ Attr.bool "border" False, Attr.bool "collapsible" False, Attr.width 44, Attr.height 3 ]
            [ TeaUI.text [] "Pinned\nHome\nHelp"
            , TeaUI.text [] "Non-collapsible\nClick keeps the sidebar open\nDrag minimum: 4 columns"
            ]
        ]
