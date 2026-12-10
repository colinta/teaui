module Samples.Header exposing (main)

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
    TeaUI.stackDown [ Attr.width 48, Attr.height 19, Attr.gap 1 ]
        [ TeaUI.h1 [] "H1: Double / bold"
        , TeaUI.h2 [] "H2: Heavy / bold"
        , TeaUI.h3 [] "H3: Single / bold"
        , TeaUI.h4 [] "H4: Single / normal"
        , TeaUI.h5 [] "H5: Single / dim"
        , TeaUI.h6 [] "H6: No border / dim"
        , TeaUI.header [ Attr.border "double", Attr.font "double-struck", Attr.bool "bold" False, Attr.bool "dim" True ] "Custom font"
        ]
