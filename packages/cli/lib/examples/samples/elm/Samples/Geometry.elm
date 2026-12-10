module Samples.Geometry exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    { width : Int, height : Int }


type Msg
    = Layout Model


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { width = 0, height = 0 }, Cmd.none )
        , update = \(Layout size) _ -> ( size, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


view : Model -> TeaUI.Node Msg
view size =
    let
        visible =
            [ "Tea", "Coffee", "Cocoa", "Water", "Juice", "Milk" ]
                |> List.take (max 0 (size.height - 1))
                |> List.indexedMap (\index item -> String.fromInt (index + 1) ++ ". " ++ item)

        measurement =
            "Content: " ++ String.fromInt size.width ++ "×" ++ String.fromInt size.height
    in
    TeaUI.geometry [ Attr.padding 1, Events.onLayout Layout ]
        [ TeaUI.text [] (String.join "\n" (measurement :: visible)) ]
