module Samples.Modal exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import TeaUI.Style as Style


type alias Model =
    Bool


type Msg
    = Dismissed


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( True, Cmd.none )
        , update = \Dismissed _ -> ( False, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


document : String
document =
    String.join "\n"
        [ "Document editor"
        , "Draft: quarterly report"
        , ""
        , "        Hidden draft text"
        , ""
        , ""
        , ""
        , ""
        , "Underlying content stays put"
        , "Click outside or Escape to dismiss"
        ]


view : Model -> TeaUI.Node Msg
view isOpen =
    -- Elm cannot call viewport.requestModal. Rendering Modal in a ZStack
    -- preserves its dimming and dismissal, but is not a modal-manager portal.
    TeaUI.zstack [ Attr.width 36, Attr.height 10 ]
        ([ TeaUI.text [ Attr.width 36, Attr.height 10 ] document ]
            ++ (if isOpen then
                    [ TeaUI.modal
                        [ Attr.dim True
                        , Attr.json "dimStyle" (Style.encode (Style.style [ Style.foreground Style.gray, Style.background Style.black ]))
                        , Attr.dismissOnClick True
                        , Attr.dismissOnEsc True
                        , Events.onDismiss Dismissed
                        ]
                        [ TeaUI.box
                            [ Attr.x 4
                            , Attr.y 2
                            , Attr.width 28
                            , Attr.height 6
                            , Attr.border "rounded"
                            , Attr.title "Publish document?"
                            ]
                            [ TeaUI.text [ Attr.padding 1 ] "Review the changes.\nClick outside or Esc." ]
                        ]
                    ]

                else
                    []
               )
        )
