module Samples.Breadcrumb exposing (main)

import Json.Encode as Encode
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
    TeaUI.breadcrumb
        [ Attr.json "items"
            (Encode.list (\title -> Encode.object [ ( "title", Encode.string title ) ])
                [ "Home", "Products", "Electronics" ]
            )
        ]
