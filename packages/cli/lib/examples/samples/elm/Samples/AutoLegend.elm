module Samples.AutoLegend exposing (main)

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
    TeaUI.stackDown [ Attr.width 48, Attr.height 4, Attr.gap 1 ]
        [ TeaUI.zstack []
            [ TeaUI.input [ Attr.value "Search docs" ]

            -- The CLI already binds Ctrl+C to quit.
            , TeaUI.hotKey [ Attr.hotKey "C-c", Attr.string "label" "Quit" ]
            ]
        , TeaUI.autoLegend []
        ]
