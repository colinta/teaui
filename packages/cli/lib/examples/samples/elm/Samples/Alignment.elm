module Samples.Alignment exposing (main)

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
    TeaUI.alignmentScope [ Attr.width 40, Attr.height 6 ]
        [ TeaUI.placement [ Attr.placeLeft (Attr.edge 0), Attr.placeRight (Attr.alignedTo "cards" -1) ]
            [ TeaUI.text [ Attr.wrap True ] "This text stops one column before the widest card." ]
        , TeaUI.at [ Attr.location "top-right" ]
            [ TeaUI.stackDown []
                [ TeaUI.alignment [ Attr.alignmentPoint "cards" ]
                , TeaUI.stackLeft [] [ TeaUI.box [] [ TeaUI.text [] "Ready" ] ]
                , TeaUI.stackLeft [] [ TeaUI.box [] [ TeaUI.text [] "Next step" ] ]
                ]
            ]
        ]
