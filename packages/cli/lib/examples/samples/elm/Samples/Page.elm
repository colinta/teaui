module Samples.Page exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type Msg
    = Changed Int


main : TeaUI.Program Int Msg
main =
    TeaUI.program
        { init = \_ _ -> ( 1, Cmd.none )
        , update = \(Changed index) _ -> ( index, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


view : Int -> TeaUI.Node Msg
view activeIndex =
    TeaUI.stackDown [ Attr.width 36, Attr.height 11, Attr.gap 1 ]
        [ TeaUI.page
            [ Attr.width 36
            , Attr.height 6
            , Attr.activeIndex activeIndex
            , Events.onChangeIndex Changed
            ]
            [ TeaUI.pageSection [ Attr.title "Overview" ]
                [ TeaUI.text [] "Overview content (inactive)" ]
            , TeaUI.pageSection []
                [ TeaUI.text [ Attr.heading "Details" ] "Title falls back to child heading\nPageUp / PageDown changes section\nHome / End jumps to an edge" ]
            , TeaUI.pageSection [ Attr.title "" ]
                [ TeaUI.text [ Attr.heading "Hidden title" ] "Help content (inactive)" ]
            ]
        , TeaUI.page [ Attr.width 36, Attr.height 4 ]
            [ TeaUI.text [] "Untitled pages: dots without a title"
            , TeaUI.text [] "Second untitled page (inactive)"
            ]
        ]
