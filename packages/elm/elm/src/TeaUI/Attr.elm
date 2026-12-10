module TeaUI.Attr exposing
    ( Attribute, none, batch, map
    , key, id
    , string, int, float, bool, json, strings, ints
    , width, height, widthFill, heightFill, widthShrink, heightShrink, widthNatural, heightNatural
    , minWidth, minHeight, maxWidth, maxHeight, x, y, flex, flexShrink, flexNatural
    , padding, paddingEdges, paddingTop, paddingRight, paddingBottom, paddingLeft
    , gap, direction, location, alignment, background, purpose, heading, isVisible, isEnabled, debug
    , title, text, placeholder, value, boolValue, floatValue, jsonValue, hotKey
    , style, formatStyle, font, wrap, ellipsis, multiline, secret, border, align
    , isOpen, isCollapsed, showCollapsed, preview, multiple, selected, selectedIndexes, selectedValue, selectedValues, activeIndex, selectedIndex
    , range, step, formName, titles, choices, filterable, wrapAround, columns, rows, logs, points, xLabels, yLabelFormat, canvasOps, CanvasOp
    , canvasSet, canvasUnset, canvasLine, canvasRect, canvasFillRect, canvasCircle, canvasFillCircle, canvasClear
    , showScrollbars, keepAtBottom, cellPadding, dim, dismissOnEsc, dismissOnClick, hidesWhenClosed
    , layout, resizable, movable, showClose, showMinimize, showMaximize, isMinimized, isMaximized
    , date, visibleDate, now, firstDayOfWeek, sortKey, sortDirection, showRowNumbers, isSelectable, showSelected
    , alignmentPoint, alignmentName, Edge, edge, alignedTo, placeTop, placeRight, placeBottom, placeLeft
    , offset, scrollable
    )

{-| Props for TeaUI elements. Prop names and values are TeaUI's own, so the
TeaUI documentation for a component applies: `title "Save"` is the
`title` prop.

Anything not covered here can be set with [`string`](#string), [`int`](#int),
[`bool`](#bool), or [`json`](#json):

    TeaUI.button [ Attr.string "purpose" "cancel" ] []


# Attributes

@docs Attribute, none, batch, map
@docs key, id


# Any prop

@docs string, int, float, bool, json, strings, ints


# Size and position

@docs width, height, widthFill, heightFill, widthShrink, heightShrink, widthNatural, heightNatural
@docs minWidth, minHeight, maxWidth, maxHeight, x, y, flex, flexShrink, flexNatural
@docs padding, paddingEdges, paddingTop, paddingRight, paddingBottom, paddingLeft
@docs gap, direction, location, alignment, background, purpose, heading, isVisible, isEnabled, debug


# Content

@docs title, text, placeholder, value, boolValue, floatValue, jsonValue, hotKey
@docs style, formatStyle, font, wrap, ellipsis, multiline, secret, border, align


# State

@docs isOpen, isCollapsed, showCollapsed, preview, multiple, selected, selectedIndexes, selectedValue, selectedValues, activeIndex, selectedIndex
@docs range, step, formName, titles, choices, filterable, wrapAround, columns, rows, logs, points, xLabels, yLabelFormat, canvasOps, CanvasOp
@docs canvasSet, canvasUnset, canvasLine, canvasRect, canvasFillRect, canvasCircle, canvasFillCircle, canvasClear
@docs showScrollbars, keepAtBottom, cellPadding, dim, dismissOnEsc, dismissOnClick, hidesWhenClosed
@docs layout, resizable, movable, showClose, showMinimize, showMaximize, isMinimized, isMaximized
@docs date, visibleDate, now, firstDayOfWeek, sortKey, sortDirection, showRowNumbers, isSelectable, showSelected


# Alignment

@docs alignmentPoint, alignmentName, Edge, edge, alignedTo, placeTop, placeRight, placeBottom, placeLeft


# Scrolling

@docs offset, scrollable

-}

import Json.Encode as Encode exposing (Value)
import TeaUI.Internal.Node as Node
import TeaUI.Style as Style exposing (Color, Style)


{-| A prop, handler, key, or id for an element.
-}
type alias Attribute msg =
    Node.Attribute msg


{-| No attribute, for conditionals.
-}
none : Attribute msg
none =
    Node.Batch []


{-| Several attributes as one.
-}
batch : List (Attribute msg) -> Attribute msg
batch =
    Node.Batch


{-| -}
map : (a -> b) -> Attribute a -> Attribute b
map =
    Node.mapAttribute


{-| Identifies a child among its siblings, so that it keeps its view (and
the view's state, like focus or scrolling) when the children are reordered.
-}
key : String -> Attribute msg
key =
    Node.Key


{-| Names an element for `TeaUI.focus` and `TeaUI.Effect.measure`.
-}
id : String -> Attribute msg
id =
    Node.Id



-- ANY PROP


{-| -}
string : String -> String -> Attribute msg
string name v =
    json name (Encode.string v)


{-| -}
int : String -> Int -> Attribute msg
int name v =
    json name (Encode.int v)


{-| -}
float : String -> Float -> Attribute msg
float name v =
    json name (Encode.float v)


{-| -}
bool : String -> Bool -> Attribute msg
bool name v =
    json name (Encode.bool v)


{-| -}
strings : String -> List String -> Attribute msg
strings name vs =
    json name (Encode.list Encode.string vs)


{-| -}
ints : String -> List Int -> Attribute msg
ints name vs =
    json name (Encode.list Encode.int vs)


{-| Any JSON value.
-}
json : String -> Value -> Attribute msg
json =
    Node.Prop



-- SIZE AND POSITION


{-| Width in columns.
-}
width : Int -> Attribute msg
width =
    int "width"


{-| Height in rows.
-}
height : Int -> Attribute msg
height =
    int "height"


{-| -}
widthFill : Attribute msg
widthFill =
    string "width" "fill"


{-| -}
heightFill : Attribute msg
heightFill =
    string "height" "fill"


{-| -}
widthShrink : Attribute msg
widthShrink =
    string "width" "shrink"


{-| -}
heightShrink : Attribute msg
heightShrink =
    string "height" "shrink"


{-| -}
widthNatural : Attribute msg
widthNatural =
    string "width" "natural"


{-| -}
heightNatural : Attribute msg
heightNatural =
    string "height" "natural"


{-| -}
minWidth : Int -> Attribute msg
minWidth =
    int "minWidth"


{-| -}
minHeight : Int -> Attribute msg
minHeight =
    int "minHeight"


{-| -}
maxWidth : Int -> Attribute msg
maxWidth =
    int "maxWidth"


{-| -}
maxHeight : Int -> Attribute msg
maxHeight =
    int "maxHeight"


{-| -}
x : Int -> Attribute msg
x =
    int "x"


{-| -}
y : Int -> Attribute msg
y =
    int "y"


{-| The share of the remaining space, inside a stack.
-}
flex : Int -> Attribute msg
flex =
    int "flex"


{-| -}
flexShrink : Attribute msg
flexShrink =
    string "flex" "shrink"


{-| -}
flexNatural : Attribute msg
flexNatural =
    string "flex" "natural"


{-| -}
padding : Int -> Attribute msg
padding =
    int "padding"


{-| -}
paddingEdges : { top : Int, right : Int, bottom : Int, left : Int } -> Attribute msg
paddingEdges edges =
    json "padding"
        (Encode.object
            [ ( "top", Encode.int edges.top )
            , ( "right", Encode.int edges.right )
            , ( "bottom", Encode.int edges.bottom )
            , ( "left", Encode.int edges.left )
            ]
        )


{-| -}
paddingTop : Int -> Attribute msg
paddingTop =
    int "paddingTop"


{-| -}
paddingRight : Int -> Attribute msg
paddingRight =
    int "paddingRight"


{-| -}
paddingBottom : Int -> Attribute msg
paddingBottom =
    int "paddingBottom"


{-| -}
paddingLeft : Int -> Attribute msg
paddingLeft =
    int "paddingLeft"


{-| -}
gap : Int -> Attribute msg
gap =
    int "gap"


{-| `"down"`, `"up"`, `"left"`, `"right"`, or for sliders and separators
`"horizontal"` and `"vertical"`.
-}
direction : String -> Attribute msg
direction =
    string "direction"


{-| For `TeaUI.at` (`"top-left"`, `"center"`, …) and `TeaUI.drawer`
(`"top"`, `"right"`, `"bottom"`, `"left"`).
-}
location : String -> Attribute msg
location =
    string "location"


{-| Text alignment: `"left"`, `"center"`, or `"right"`.
-}
alignment : String -> Attribute msg
alignment =
    string "alignment"


{-| -}
background : Color -> Attribute msg
background color =
    json "background" (Style.encodeColor color)


{-| A palette purpose, such as `"primary"`, `"proceed"`, or `"cancel"`.
-}
purpose : String -> Attribute msg
purpose =
    string "purpose"


{-| -}
heading : String -> Attribute msg
heading =
    string "heading"


{-| -}
isVisible : Bool -> Attribute msg
isVisible =
    bool "isVisible"


{-| -}
isEnabled : Bool -> Attribute msg
isEnabled =
    bool "isEnabled"


{-| -}
debug : Bool -> Attribute msg
debug =
    bool "debug"



-- CONTENT


{-| -}
title : String -> Attribute msg
title =
    string "title"


{-| -}
text : String -> Attribute msg
text =
    string "text"


{-| -}
placeholder : String -> Attribute msg
placeholder =
    string "placeholder"


{-| The `value` of an input. With `TeaUI.Events.onInput`, the input is
controlled by your model.
-}
value : String -> Attribute msg
value =
    string "value"


{-| The `value` of a checkbox or toggle.
-}
boolValue : Bool -> Attribute msg
boolValue =
    bool "value"


{-| The `value` of a slider.
-}
floatValue : Float -> Attribute msg
floatValue =
    float "value"


{-| The `value` of a radio button or radio group, or a font style.
-}
jsonValue : Value -> Attribute msg
jsonValue =
    json "value"


{-| A keyboard shortcut, e.g. `"c"` or `"C-s"`.
-}
hotKey : String -> Attribute msg
hotKey =
    string "hotKey"


{-| -}
style : Style -> Attribute msg
style value_ =
    json "style" (Style.encode value_)


{-| Draws an input's text in this style (the `format` prop, for Elm).
-}
formatStyle : Style -> Attribute msg
formatStyle value_ =
    json "formatStyle" (Style.encode value_)


{-| -}
font : String -> Attribute msg
font =
    string "font"


{-| -}
wrap : Bool -> Attribute msg
wrap =
    bool "wrap"


{-| -}
ellipsis : Bool -> Attribute msg
ellipsis =
    bool "ellipsis"


{-| How an input treats Enter: `"disabled"` (the default, single-line),
`"submit"` (Enter calls `TeaUI.Events.onSubmit`), `"multiline"`, or
`"mixed"` (Shift+Enter is a newline, Enter submits).
-}
multiline : String -> Attribute msg
multiline =
    string "multiline"


{-| -}
secret : Bool -> Attribute msg
secret =
    bool "secret"


{-| -}
border : String -> Attribute msg
border =
    string "border"


{-| Content alignment of a button: `"left"`, `"center"`, or `"right"`.
-}
align : String -> Attribute msg
align =
    string "align"



-- STATE


{-| -}
isOpen : Bool -> Attribute msg
isOpen =
    bool "isOpen"


{-| -}
isCollapsed : Bool -> Attribute msg
isCollapsed =
    bool "isCollapsed"


{-| -}
showCollapsed : Bool -> Attribute msg
showCollapsed =
    bool "showCollapsed"


{-| -}
preview : Int -> Attribute msg
preview =
    int "preview"


{-| -}
multiple : Bool -> Attribute msg
multiple =
    bool "multiple"


{-| The selected tab, or the selected dropdown choice.
-}
selected : Int -> Attribute msg
selected =
    int "selected"


{-| The selected toggle group buttons, or dropdown choices.
-}
selectedIndexes : List Int -> Attribute msg
selectedIndexes =
    ints "selected"


{-| The selected choice of a dropdown or picker, by the value you sent with it
in `choices`.
-}
selectedValue : Value -> Attribute msg
selectedValue =
    json "selected"


{-| The selected choices of a multiple dropdown or picker, by value.
-}
selectedValues : List Value -> Attribute msg
selectedValues values =
    json "selected" (Encode.list identity values)


{-| -}
activeIndex : Int -> Attribute msg
activeIndex =
    int "activeIndex"


{-| -}
selectedIndex : Int -> Attribute msg
selectedIndex =
    int "selectedIndex"


{-| A slider's range.
-}
range : ( Float, Float ) -> Attribute msg
range ( low, high ) =
    json "range" (Encode.list Encode.float [ low, high ])


{-| -}
step : Float -> Attribute msg
step =
    float "step"


{-| -}
formName : String -> Attribute msg
formName =
    string "formName"


{-| A toggle group's buttons.
-}
titles : List String -> Attribute msg
titles =
    strings "titles"


{-| A dropdown's or picker's choices: a label, and the value that
`onSelectValue` (dropdown) or `onSubmitValue` (picker) reports.
-}
choices : List ( String, Value ) -> Attribute msg
choices list =
    json "choices" (Encode.list (\( label, choice ) -> Encode.list identity [ Encode.string label, choice ]) list)


{-| Whether a picker filters its choices as you type.
-}
filterable : Bool -> Attribute msg
filterable =
    bool "filterable"


{-| Whether a picker's cursor wraps from the last choice to the first (default
`True`).
-}
wrapAround : Bool -> Attribute msg
wrapAround =
    bool "wrapAround"


{-| A table's columns.
-}
columns : List { key : String, title : String, width : Maybe Int, align : Maybe String, sortable : Bool } -> Attribute msg
columns list =
    json "columns"
        (Encode.list
            (\column ->
                Encode.object
                    (List.filterMap identity
                        [ Just ( "key", Encode.string column.key )
                        , Just ( "title", Encode.string column.title )
                        , Maybe.map (\w -> ( "width", Encode.int w )) column.width
                        , Maybe.map (\a -> ( "align", Encode.string a )) column.align
                        , Just ( "sortable", Encode.bool column.sortable )
                        ]
                    )
            )
            list
        )


{-| A table's rows: the text of each cell, by column key.
-}
rows : List (List ( String, String )) -> Attribute msg
rows list =
    json "rows" (Encode.list (\cells -> Encode.object (List.map (Tuple.mapSecond Encode.string) cells)) list)


{-| A log's lines: a level (`"info"`, `"warn"`, …) and the text.
-}
logs : List ( String, String ) -> Attribute msg
logs list =
    json "logs"
        (Encode.list
            (\( level, line ) ->
                Encode.object
                    [ ( "level", Encode.string level )
                    , ( "args", Encode.list Encode.string [ line ] )
                    ]
            )
            list
        )


{-| A chart's data: `( x, y )` points.
-}
points : List ( Float, Float ) -> Attribute msg
points list =
    json "data" (Encode.list (\( px, py ) -> Encode.list Encode.float [ px, py ]) list)


{-| A label for each point of a chart.
-}
xLabels : List String -> Attribute msg
xLabels =
    strings "xLabels"


{-| How a plot formats its y-axis labels: `decimals` places, between `prefix`
and `suffix`, and no label for values below `hideBelow`.
-}
yLabelFormat : { decimals : Int, hideBelow : Maybe Float, prefix : String, suffix : String } -> Attribute msg
yLabelFormat format =
    json "yLabelFormat"
        (Encode.object
            [ ( "decimals", Encode.int format.decimals )
            , ( "hideBelow", Maybe.map Encode.float format.hideBelow |> Maybe.withDefault Encode.null )
            , ( "prefix", Encode.string format.prefix )
            , ( "suffix", Encode.string format.suffix )
            ]
        )


{-| A canvas drawing operation, in braille pixels (2 per column, 4 per
row).
-}
type CanvasOp
    = CanvasOp Value


{-| -}
canvasOps : List CanvasOp -> Attribute msg
canvasOps ops =
    json "ops" (Encode.list (\(CanvasOp op) -> op) ops)


canvasOp : String -> List Int -> CanvasOp
canvasOp name args =
    CanvasOp (Encode.list identity (Encode.string name :: List.map Encode.int args))


{-| -}
canvasSet : Int -> Int -> CanvasOp
canvasSet px py =
    canvasOp "set" [ px, py ]


{-| -}
canvasUnset : Int -> Int -> CanvasOp
canvasUnset px py =
    canvasOp "unset" [ px, py ]


{-| -}
canvasLine : ( Int, Int ) -> ( Int, Int ) -> CanvasOp
canvasLine ( x0, y0 ) ( x1, y1 ) =
    canvasOp "line" [ x0, y0, x1, y1 ]


{-| -}
canvasRect : { x : Int, y : Int, width : Int, height : Int } -> CanvasOp
canvasRect r =
    canvasOp "rect" [ r.x, r.y, r.width, r.height ]


{-| -}
canvasFillRect : { x : Int, y : Int, width : Int, height : Int } -> CanvasOp
canvasFillRect r =
    canvasOp "fillRect" [ r.x, r.y, r.width, r.height ]


{-| -}
canvasCircle : ( Int, Int ) -> Int -> CanvasOp
canvasCircle ( cx, cy ) radius =
    canvasOp "circle" [ cx, cy, radius ]


{-| -}
canvasFillCircle : ( Int, Int ) -> Int -> CanvasOp
canvasFillCircle ( cx, cy ) radius =
    canvasOp "fillCircle" [ cx, cy, radius ]


{-| -}
canvasClear : CanvasOp
canvasClear =
    canvasOp "clear" []


{-| -}
showScrollbars : Bool -> Attribute msg
showScrollbars =
    bool "showScrollbars"


{-| -}
keepAtBottom : Bool -> Attribute msg
keepAtBottom =
    bool "keepAtBottom"


{-| -}
cellPadding : Int -> Attribute msg
cellPadding =
    int "cellPadding"


{-| Dims what is behind a modal or alert.
-}
dim : Bool -> Attribute msg
dim =
    bool "dim"


{-| -}
dismissOnEsc : Bool -> Attribute msg
dismissOnEsc =
    bool "dismissOnEsc"


{-| -}
dismissOnClick : Bool -> Attribute msg
dismissOnClick =
    bool "dismissOnClick"


{-| -}
hidesWhenClosed : Bool -> Attribute msg
hidesWhenClosed =
    bool "hidesWhenClosed"


{-| A desktop's window layout: `"floating"` or `"tiled"`.
-}
layout : String -> Attribute msg
layout =
    string "layout"


{-| -}
resizable : Bool -> Attribute msg
resizable =
    bool "resizable"


{-| -}
movable : Bool -> Attribute msg
movable =
    bool "movable"


{-| -}
showClose : Bool -> Attribute msg
showClose =
    bool "showClose"


{-| -}
showMinimize : Bool -> Attribute msg
showMinimize =
    bool "showMinimize"


{-| -}
showMaximize : Bool -> Attribute msg
showMaximize =
    bool "showMaximize"


{-| -}
isMinimized : Bool -> Attribute msg
isMinimized =
    bool "isMinimized"


{-| -}
isMaximized : Bool -> Attribute msg
isMaximized =
    bool "isMaximized"


dateProp : String -> Int -> Attribute msg
dateProp name millis =
    json name
        (Encode.object
            [ ( "$teaui", Encode.string "date" )
            , ( "ms", Encode.int millis )
            ]
        )


{-| A calendar's date, in milliseconds since 1970 (`Time.posixToMillis`).
-}
date : Int -> Attribute msg
date =
    dateProp "date"


{-| The month a calendar shows, in milliseconds since 1970.
-}
visibleDate : Int -> Attribute msg
visibleDate =
    dateProp "visibleDate"


{-| "Today", for a calendar, in milliseconds since 1970.
-}
now : Int -> Attribute msg
now =
    dateProp "now"


{-| 0 (Sunday) or 1 (Monday).
-}
firstDayOfWeek : Int -> Attribute msg
firstDayOfWeek =
    int "firstDayOfWeek"


{-| -}
sortKey : String -> Attribute msg
sortKey =
    string "sortKey"


{-| `"asc"` or `"desc"`.
-}
sortDirection : String -> Attribute msg
sortDirection =
    string "sortDirection"


{-| -}
showRowNumbers : Bool -> Attribute msg
showRowNumbers =
    bool "showRowNumbers"


{-| -}
isSelectable : Bool -> Attribute msg
isSelectable =
    bool "isSelectable"


{-| -}
showSelected : Bool -> Attribute msg
showSelected =
    bool "showSelected"



-- ALIGNMENT


{-| The alignment point an `TeaUI.alignment` marker publishes. Points are
shared by name across the program.
-}
alignmentPoint : String -> Attribute msg
alignmentPoint name =
    json "point"
        (Encode.object
            [ ( "$teaui", Encode.string "alignment" )
            , ( "name", Encode.string name )
            ]
        )


{-| A name for debugging a `TeaUI.alignment` marker.
-}
alignmentName : String -> Attribute msg
alignmentName =
    string "name"


{-| A `TeaUI.placement` edge: a fixed offset from the scope, or an
alignment point.
-}
type Edge
    = Fixed Int
    | Aligned String Int


{-| -}
edge : Int -> Edge
edge =
    Fixed


{-| The point's coordinate, plus an offset: `alignedTo "cards" -1` is one
cell before the `"cards"` point.
-}
alignedTo : String -> Int -> Edge
alignedTo =
    Aligned


encodeEdge : String -> Edge -> Value
encodeEdge axis value_ =
    case value_ of
        Fixed n ->
            Encode.int n

        Aligned name amount ->
            Encode.object
                [ ( "$teaui", Encode.string "coordinate" )
                , ( "name", Encode.string name )
                , ( "axis", Encode.string axis )
                , ( "offset", Encode.int amount )
                ]


{-| -}
placeTop : Edge -> Attribute msg
placeTop =
    encodeEdge "y" >> json "top"


{-| -}
placeRight : Edge -> Attribute msg
placeRight =
    encodeEdge "x" >> json "right"


{-| -}
placeBottom : Edge -> Attribute msg
placeBottom =
    encodeEdge "y" >> json "bottom"


{-| -}
placeLeft : Edge -> Attribute msg
placeLeft =
    encodeEdge "x" >> json "left"



-- SCROLLING


{-| A scrollable's offset. With `TeaUI.Events.onOffsetChange`, the offset is
controlled by your model.
-}
offset : { x : Int, y : Int } -> Attribute msg
offset point =
    json "offset"
        (Encode.object
            [ ( "$teaui", Encode.string "xy" )
            , ( "x", Encode.int point.x )
            , ( "y", Encode.int point.y )
            ]
        )


{-| Whether a stack scrolls.
-}
scrollable : Bool -> Attribute msg
scrollable =
    bool "scrollable"
