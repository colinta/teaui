module Samples.Collapsible exposing (main)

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
    TeaUI.stackDown [ Attr.width 32, Attr.height 8, Attr.gap 1 ]
        [ TeaUI.collapsible [ Attr.isCollapsed True, Attr.preview 2 ]
            { collapsed = TeaUI.text [] "Two-line preview\nClick to expand\nHidden preview line"
            , expanded = TeaUI.text [] "Hidden expanded content"
            }
        , TeaUI.collapsible [ Attr.isCollapsed False ]
            { collapsed = TeaUI.text [] "Replaced preview"
            , expanded = TeaUI.text [] "Expanded content\nClick to collapse"
            }
        , TeaUI.collapsible [ Attr.isCollapsed False, Attr.showCollapsed True ]
            { collapsed = TeaUI.text [] "Summary stays visible"
            , expanded = TeaUI.text [] "Additional details"
            }
        ]
