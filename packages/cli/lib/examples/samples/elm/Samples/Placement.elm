module Samples.Placement exposing (main)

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
    TeaUI.alignmentScope [ Attr.width 40, Attr.height 8 ]
        [ TeaUI.placement [] [ TeaUI.text [] "Placement: edges, not insets" ]
        , TeaUI.placement
            [ Attr.placeLeft (Attr.edge 1)
            , Attr.placeRight (Attr.alignedTo "anchor" -1)
            , Attr.placeTop (Attr.alignedTo "anchor" 0)
            , Attr.placeBottom (Attr.alignedTo "anchor" 4)
            ]
            [ TeaUI.box [] [ TeaUI.text [] "Both edges fill.\nChildren are clipped.\nNot shown" ] ]
        , TeaUI.placement [ Attr.placeRight (Attr.alignedTo "anchor" -1), Attr.placeBottom (Attr.edge 8) ]
            [ TeaUI.text [] "Trailing edges" ]
        , TeaUI.placement [ Attr.placeLeft (Attr.alignedTo "anchor" 0), Attr.placeTop (Attr.alignedTo "anchor" 4) ]
            [ TeaUI.text [] "Leading" ]
        , TeaUI.placement [ Attr.placeLeft (Attr.edge 28), Attr.placeTop (Attr.edge 2) ]
            [ TeaUI.stackDown []
                [ TeaUI.alignment [ Attr.alignmentPoint "anchor" ]
                , TeaUI.box [] [ TeaUI.text [] "Anchor" ]
                ]
            ]
        ]
