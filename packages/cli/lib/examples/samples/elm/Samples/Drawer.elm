module Samples.Drawer exposing (main)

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
    -- The host runs the opening animation. Unlike React's ref, Elm has no
    -- receiveTick command to settle it synchronously for a screenshot.
    TeaUI.stackDown [ Attr.width 32, Attr.height 10, Attr.gap 1 ]
        [ TeaUI.drawer
            [ Attr.location "right", Attr.isOpen True, Attr.title "Folders", Attr.hotKey "A-d", Attr.width 32, Attr.height 6 ]
            { content = TeaUI.text [] "Messages\nPick a folder\nAlt+D toggles"
            , drawer = TeaUI.text [ Attr.width 12 ] "Inbox\nDrafts\nArchive"
            }
        , TeaUI.drawer
            [ Attr.location "left", Attr.bool "hidesWhenClosed" True, Attr.hotKey "A-h", Attr.title "Settings", Attr.width 32, Attr.height 3 ]
            { content = TeaUI.text [] "Hidden when closed\nAlt+H opens hidden panel\nFull-width content, no chrome"
            , drawer = TeaUI.text [ Attr.width 12 ] "Preferences"
            }
        ]
