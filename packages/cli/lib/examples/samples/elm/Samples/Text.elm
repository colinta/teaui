module Samples.Text exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Style as Style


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
    TeaUI.stackDown [ Attr.width 36, Attr.height 11 ]
        [ TeaUI.text [ Attr.style (Style.style [ Style.bold, Style.foreground (Style.hex "#ffaa00") ]) ]
            "Text: style, wrap, alignment"
        , TeaUI.text [ Attr.width 36, Attr.alignment "left" ] "Left aligned"
        , TeaUI.text
            [ Attr.width 36
            , Attr.alignment "center"
            , Attr.style (Style.style [ Style.italic, Style.foreground (Style.hex "#88aaff") ])
            ]
            "Centered"
        , TeaUI.text
            [ Attr.width 36
            , Attr.alignment "right"
            , Attr.style
                (Style.style
                    [ Style.underline
                    , Style.foreground (Style.hex "#00ff88")
                    , Style.background (Style.hex "#202040")
                    ]
                )
            ]
            "Right aligned"
        , TeaUI.text
            [ Attr.width 18
            , Attr.height 3
            , Attr.wrap True
            , Attr.style (Style.style [ Style.foreground (Style.hex "#00ff88") ])
            ]
            "Wrap: words stay together with room to spare"
        , TeaUI.text [ Attr.width 18, Attr.wrap False ] "No wrap: this line is clipped here."
        , TeaUI.text [] "First source line\nSecond source line"
        , TeaUI.text [ Attr.font "monospace" ] "TeaUI 123"
        ]
