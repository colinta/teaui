module Samples.Digits exposing (main)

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
    TeaUI.stackDown [ Attr.gap 1 ]
        [ TeaUI.digits [] "tea\n3.14"
        , TeaUI.digits [ Attr.bool "bold" True, Attr.style (Style.style [ Style.foreground Style.cyan ]) ] "2026"
        ]
