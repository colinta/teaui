module Samples.ConsoleLog exposing (main)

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
    -- Elm cannot call JavaScript's console. Seed a Log with the same entries.
    TeaUI.log
        [ Attr.width 36
        , Attr.height 5
        , Attr.logs
            [ ( "log", "Application ready" )
            , ( "info", "Server started" )
            , ( "warn", "Slow connection" )
            , ( "error", "Retry needed\nCheck the network" )
            ]
        ]
