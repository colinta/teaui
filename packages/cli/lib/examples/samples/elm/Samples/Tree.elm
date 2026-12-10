module Samples.Tree exposing (main)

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



-- The Tree owns expansion. Click src, then components, to open the project.
-- Elm has no command to inject the two screen clicks used by the React sample.


view : TeaUI.Node Never
view =
    TeaUI.tree [ Attr.width 30, Attr.height 10 ]
        (TeaUI.text [] "Project")
        [ item "src"
            [ item "components" [ item "App.tsx" [], item "Button.tsx" [] ]
            , item "index.ts" []
            ]
        , item "assets" [ item "logo.svg" [] ]
        , item "package.json" []
        ]


item : String -> List (TeaUI.Node Never) -> TeaUI.Node Never
item name children =
    TeaUI.treeItem (TeaUI.text [] name) children
