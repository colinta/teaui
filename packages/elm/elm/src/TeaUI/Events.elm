module TeaUI.Events exposing
    ( on, onArgs
    , onClick, onPress, onDismiss, onClose, onActivate
    , onInput, onSubmit, onCheck, onSlide, onChangeIndex, onChangeValue, onToggleGroup
    , onSelectIndex, onHighlightIndex, onSelectRow, onSelectValue, onSelectValues, onSelectionChange, onSort
    , onToggle, onMinimize, onMaximize, onMove, onWindowResize, onLayout, onOffsetChange
    , onDateRange, onVisibleDate, onSubmitForm
    , KeyEvent, onKey, onPressKey, decodeKeyEvent
    , MouseEvent, onMouse, decodeMouseEvent
    )

{-| Handlers for TeaUI elements. A handler is named after the TeaUI prop it
sets (`onChange`, `onSelect`, …), and decodes the handler's arguments, which
arrive as a JSON array.

The host only listens to the handlers you set, so events you don't handle
never reach your program.


# Any handler

@docs on, onArgs


# Buttons and dialogs

@docs onClick, onPress, onDismiss, onClose, onActivate


# Values

@docs onInput, onSubmit, onCheck, onSlide, onChangeIndex, onChangeValue, onToggleGroup


# Lists and tables

@docs onSelectIndex, onHighlightIndex, onSelectRow, onSelectValue, onSelectValues, onSelectionChange, onSort


# Layout

@docs onToggle, onMinimize, onMaximize, onMove, onWindowResize, onLayout, onOffsetChange


# Dates and forms

@docs onDateRange, onVisibleDate, onSubmitForm


# Keyboard and mouse

@docs KeyEvent, onKey, onPressKey, decodeKeyEvent
@docs MouseEvent, onMouse, decodeMouseEvent

-}

import Json.Decode as Decode exposing (Decoder)
import Json.Encode exposing (Value)
import TeaUI.Internal.Node as Node exposing (Attribute)


{-| Listens to a handler prop, decoding its first argument.

    on "onChange" (Decode.map Changed Decode.string)

-}
on : String -> Decoder msg -> Attribute msg
on name decoder =
    onArgs name (Decode.index 0 decoder)


{-| Listens to a handler prop, decoding its arguments (a JSON array).
-}
onArgs : String -> Decoder msg -> Attribute msg
onArgs =
    Node.Handler


constant : String -> msg -> Attribute msg
constant name msg =
    onArgs name (Decode.succeed msg)



-- BUTTONS AND DIALOGS


{-| A button or pressable was clicked (or pressed with Enter, or its hot key).
-}
onClick : msg -> Attribute msg
onClick =
    constant "onClick"


{-| A `TeaUI.hotKey` was pressed.
-}
onPress : msg -> Attribute msg
onPress =
    constant "onPress"


{-| A modal or alert was dismissed.
-}
onDismiss : msg -> Attribute msg
onDismiss =
    constant "onDismiss"


{-| -}
onClose : msg -> Attribute msg
onClose =
    constant "onClose"


{-| -}
onActivate : msg -> Attribute msg
onActivate =
    constant "onActivate"



-- VALUES


{-| An input's text changed.
-}
onInput : (String -> msg) -> Attribute msg
onInput toMsg =
    on "onChange" (Decode.map toMsg Decode.string)


{-| Enter was pressed in an input. The input needs
`TeaUI.Attr.multiline "submit"` (or `"mixed"`).
-}
onSubmit : (String -> msg) -> Attribute msg
onSubmit toMsg =
    on "onSubmit" (Decode.map toMsg Decode.string)


{-| A checkbox or toggle changed.
-}
onCheck : (Bool -> msg) -> Attribute msg
onCheck toMsg =
    on "onChange" (Decode.map toMsg Decode.bool)


{-| A slider moved.
-}
onSlide : (Float -> msg) -> Attribute msg
onSlide toMsg =
    on "onChange" (Decode.map toMsg Decode.float)


{-| A page (or other indexed view) changed.
-}
onChangeIndex : (Int -> msg) -> Attribute msg
onChangeIndex toMsg =
    on "onChange" (Decode.map toMsg Decode.int)


{-| A radio group or font style changed, to a value you sent as JSON.
-}
onChangeValue : Decoder a -> (a -> msg) -> Attribute msg
onChangeValue decoder toMsg =
    on "onChange" (Decode.map toMsg decoder)


{-| A toggle group changed: the button that changed, and the selected
buttons.
-}
onToggleGroup : (Int -> List Int -> msg) -> Attribute msg
onToggleGroup toMsg =
    onArgs "onChange"
        (Decode.map2 toMsg
            (Decode.index 0 Decode.int)
            (Decode.index 1 (Decode.list Decode.int))
        )



-- LISTS AND TABLES


{-| A `TeaUI.scrollableList` item was selected (Enter or click): its index.
-}
onSelectIndex : (Int -> msg) -> Attribute msg
onSelectIndex toMsg =
    onArgs "onSelect" (Decode.index 1 (Decode.map toMsg Decode.int))


{-| The highlighted item of a `TeaUI.scrollableList` changed.
-}
onHighlightIndex : (Int -> msg) -> Attribute msg
onHighlightIndex toMsg =
    onArgs "onHighlight" (Decode.index 1 (Decode.map toMsg Decode.int))


{-| A `TeaUI.table` row was selected: its index in the rows you sent.
-}
onSelectRow : (Int -> msg) -> Attribute msg
onSelectRow toMsg =
    onArgs "onSelect" (Decode.index 1 (Decode.map toMsg Decode.int))


{-| A dropdown choice was selected: the value you sent with it.
-}
onSelectValue : Decoder a -> (a -> msg) -> Attribute msg
onSelectValue decoder toMsg =
    on "onSelect" (Decode.map toMsg decoder)


{-| Several dropdown choices were selected (`multiple True`).
-}
onSelectValues : Decoder a -> (List a -> msg) -> Attribute msg
onSelectValues decoder toMsg =
    on "onSelect" (Decode.map toMsg (Decode.list decoder))


{-| The selection of a selectable list or table changed. List items are
their indexes; table items are the rows you sent.
-}
onSelectionChange : Decoder a -> (List a -> msg) -> Attribute msg
onSelectionChange decoder toMsg =
    on "onSelectionChange" (Decode.map toMsg (Decode.list decoder))


{-| A table was sorted: the column key and `"asc"` or `"desc"`.
-}
onSort : (String -> String -> msg) -> Attribute msg
onSort toMsg =
    onArgs "onSort"
        (Decode.map2 toMsg
            (Decode.index 0 Decode.string)
            (Decode.index 1 Decode.string)
        )



-- LAYOUT


{-| A drawer opened or closed.
-}
onToggle : (Bool -> msg) -> Attribute msg
onToggle toMsg =
    on "onToggle" (Decode.map toMsg Decode.bool)


{-| -}
onMinimize : (Bool -> msg) -> Attribute msg
onMinimize toMsg =
    on "onMinimize" (Decode.map toMsg Decode.bool)


{-| -}
onMaximize : (Bool -> msg) -> Attribute msg
onMaximize toMsg =
    on "onMaximize" (Decode.map toMsg Decode.bool)


point : Decoder { x : Int, y : Int }
point =
    Decode.map2 (\px py -> { x = px, y = py })
        (Decode.field "x" Decode.int)
        (Decode.field "y" Decode.int)


size : Decoder { width : Int, height : Int }
size =
    Decode.map2 (\w h -> { width = w, height = h })
        (Decode.field "width" Decode.int)
        (Decode.field "height" Decode.int)


{-| A window moved.
-}
onMove : ({ x : Int, y : Int } -> msg) -> Attribute msg
onMove toMsg =
    on "onMove" (Decode.map toMsg point)


{-| A window was resized.
-}
onWindowResize : ({ width : Int, height : Int } -> msg) -> Attribute msg
onWindowResize toMsg =
    on "onResize" (Decode.map toMsg size)


{-| A `TeaUI.geometry` view was laid out at a new size.
-}
onLayout : ({ width : Int, height : Int } -> msg) -> Attribute msg
onLayout toMsg =
    on "onLayout" (Decode.map toMsg size)


{-| A scrollable scrolled.
-}
onOffsetChange : ({ x : Int, y : Int } -> msg) -> Attribute msg
onOffsetChange toMsg =
    on "onOffsetChange" (Decode.map toMsg point)



-- DATES AND FORMS


{-| A calendar's selection changed: the start and end, in milliseconds since
1970 (`Time.millisToPosix`).
-}
onDateRange : (Int -> Int -> msg) -> Attribute msg
onDateRange toMsg =
    onArgs "onChange"
        (Decode.map2 toMsg
            (Decode.index 0 Decode.int)
            (Decode.index 1 Decode.int)
        )


{-| The month a calendar shows changed.
-}
onVisibleDate : (Int -> msg) -> Attribute msg
onVisibleDate toMsg =
    on "onChangeVisible" (Decode.map toMsg Decode.int)


{-| A form was submitted: a list of `{ name, type, value }` fields, as JSON.
Dates are milliseconds since 1970.
-}
onSubmitForm : (Value -> msg) -> Attribute msg
onSubmitForm toMsg =
    on "onSubmit" (Decode.map toMsg Decode.value)



-- KEYBOARD AND MOUSE


{-| A key: `name` is the key (`"a"`, `"return"`, `"escape"`), `full` adds
the modifiers (`"C-a"`), and `char` is the character it types, if any.
-}
type alias KeyEvent =
    { name : String
    , full : String
    , char : String
    , ctrl : Bool
    , alt : Bool
    , gui : Bool
    , shift : Bool
    }


{-| -}
decodeKeyEvent : Decoder KeyEvent
decodeKeyEvent =
    Decode.map7 KeyEvent
        (Decode.field "name" Decode.string)
        (Decode.oneOf [ Decode.field "full" Decode.string, Decode.field "name" Decode.string ])
        (Decode.oneOf [ Decode.field "char" Decode.string, Decode.succeed "" ])
        (flag "ctrl")
        (flag "alt")
        (flag "gui")
        (flag "shift")


flag : String -> Decoder Bool
flag name =
    Decode.oneOf [ Decode.field name Decode.bool, Decode.succeed False ]


{-| A key that a `TeaUI.keyboard`'s children did not handle.
-}
onKey : (KeyEvent -> msg) -> Attribute msg
onKey toMsg =
    on "onKey" (Decode.map toMsg decodeKeyEvent)


{-| A `TeaUI.hotKey` was pressed, with the key event (`onPress` ignores it).
-}
onPressKey : (KeyEvent -> msg) -> Attribute msg
onPressKey toMsg =
    on "onPress" (Decode.map toMsg decodeKeyEvent)


{-| -}
type alias MouseEvent =
    { name : String
    , x : Int
    , y : Int
    , button : String
    , ctrl : Bool
    , alt : Bool
    , gui : Bool
    , shift : Bool
    }


{-| -}
decodeMouseEvent : Decoder MouseEvent
decodeMouseEvent =
    Decode.map8 MouseEvent
        (Decode.field "name" Decode.string)
        (Decode.at [ "position", "x" ] Decode.int)
        (Decode.at [ "position", "y" ] Decode.int)
        (Decode.oneOf [ Decode.field "button" Decode.string, Decode.succeed "" ])
        (flag "ctrl")
        (flag "alt")
        (flag "gui")
        (flag "shift")


{-| A `TeaUI.mouse` mouse event.
-}
onMouse : (MouseEvent -> msg) -> Attribute msg
onMouse toMsg =
    on "onMouse" (Decode.map toMsg decodeMouseEvent)
