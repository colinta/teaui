module Samples.Slider exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type alias Model =
    Float


type Msg
    = Changed Float


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( 20, Cmd.none )
        , update = \(Changed value) _ -> ( value, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


view : Model -> TeaUI.Node Msg
view value =
    TeaUI.stackDown [ Attr.width 44, Attr.height 27 ]
        [ TeaUI.text [] "Default: range [0, 1], value 0"
        , TeaUI.slider [ Attr.width 44, Attr.height 1 ]
        , TeaUI.text [] "Bordered: range [0, 100], value 50"
        , TeaUI.slider [ Attr.range ( 0, 100 ), Attr.floatValue 50, Attr.bool "border" True, Attr.width 44, Attr.height 3 ]
        , TeaUI.text [] ("Buttons: range [10, 30], value " ++ String.fromFloat value)
        , TeaUI.slider
            [ Attr.range ( 10, 30 )
            , Attr.floatValue value
            , Attr.step 5
            , Attr.bool "buttons" True
            , Attr.width 44
            , Attr.height 1
            , Events.onSlide Changed
            ]
        , TeaUI.text [] "Border + buttons: value 75, step 5"
        , TeaUI.slider
            [ Attr.direction "horizontal"
            , Attr.range ( 0, 100 )
            , Attr.floatValue 75
            , Attr.step 5
            , Attr.bool "buttons" True
            , Attr.bool "border" True
            , Attr.purpose "primary"
            , Attr.width 44
            , Attr.height 3
            ]
        , TeaUI.stackRight [ Attr.gap 2 ]
            [ TeaUI.text [ Attr.width 21 ] "Minimum 0", TeaUI.text [ Attr.width 21 ] "Maximum 100" ]
        , TeaUI.stackRight [ Attr.gap 2 ]
            [ TeaUI.slider [ Attr.range ( 0, 100 ), Attr.floatValue 0, Attr.width 21, Attr.height 1 ]
            , TeaUI.slider [ Attr.range ( 0, 100 ), Attr.floatValue 100, Attr.width 21, Attr.height 1 ]
            ]
        , TeaUI.text [] "Vertical: [0, 100], step 25; down = more"
        , TeaUI.stackRight [ Attr.height 12, Attr.gap 1 ]
            [ vertical "Plain" 10 1 False False
            , vertical "Border" 10 3 True False
            , vertical "Buttons" 10 1 False True
            , vertical "Both" 11 3 True True
            ]
        ]


vertical : String -> Int -> Int -> Bool -> Bool -> TeaUI.Node Msg
vertical title columnWidth sliderWidth border buttons =
    TeaUI.stackDown [ Attr.width columnWidth ]
        [ TeaUI.text [] title
        , TeaUI.slider
            [ Attr.direction "vertical"
            , Attr.range ( 0, 100 )
            , Attr.floatValue 50
            , Attr.step 25
            , Attr.width sliderWidth
            , Attr.height 11
            , Attr.bool "border" border
            , Attr.bool "buttons" buttons
            ]
        ]
