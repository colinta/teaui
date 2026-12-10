module Samples.Zstack exposing (main)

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
    TeaUI.stackDown [ Attr.width 44, Attr.height 15 ]
        [ TeaUI.text [] "Later children overwrite earlier ones"
        , TeaUI.zstack [] [ TeaUI.text [] "0123456789", TeaUI.text [] "OVER" ]
        , TeaUI.text [] "location: natural-size layers in 14x3 cells"
        , TeaUI.stackRight [ Attr.gap 1 ] (List.map locationExample [ "top-left", "top-center", "top-right" ])
        , TeaUI.stackRight [ Attr.gap 1 ] (List.map locationExample [ "left", "center", "right" ])
        , TeaUI.stackRight [ Attr.gap 1 ] (List.map locationExample [ "bottom-left", "bottom-center", "bottom-right" ])
        ]


locationExample : String -> TeaUI.Node Never
locationExample location =
    TeaUI.stackDown [ Attr.width 14 ]
        [ TeaUI.text [] location
        , TeaUI.zstack [ Attr.width 14, Attr.height 3, Attr.location location ]
            [ TeaUI.text [] (String.join "\n" (List.repeat 3 (String.repeat 14 ".")))
            , TeaUI.text [] "OK"
            , TeaUI.text [ Attr.isVisible False ] "hidden"
            ]
        ]
