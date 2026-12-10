module TeaUI exposing
    ( Program, Context, ProgramConfig, program
    , Node, Attribute, node, keyed, map
    , exit, focus, onResize
    , text, styledText, label, header, h1, h2, h3, h4, h5, h6, digits, badge, breadcrumb, legend, autoLegend, logo, collapsibleText
    , stack, stackDown, stackUp, stackLeft, stackRight, zstack, at, align, alignRow
    , box, pane, callout, alert, modal, collapsible, drawer, geometry, trackMouse, space, separator, skeleton, spinner, progress
    , scrollable, scrollableDown, scrollableUp, scrollableLeft, scrollableRight, scrollableList
    , button, pressable, hotKey, keyboard, mouse
    , input, checkbox, toggle, toggleGroup, slider, radioGroup, radio, dropdown, picker, fontStyle, calendar, form, formSubmitButton
    , table, tree, treeItem, grid, gridRow
    , tabs, tabsSection, accordion, accordionSection, page, pageSection
    , desktop, window, windowTitleBar
    , plot, barChart, lineChart, canvas, log, consoleLog
    , alignmentScope, alignment, placement
    )

{-| Build terminal UIs in Elm with TeaUI. Your program describes a tree of
TeaUI components after every update; `@teaui/elm` turns it into views, and
sends the views' events back as messages.

    import TeaUI
    import TeaUI.Attr as Attr
    import TeaUI.Events as Events

    main : TeaUI.Program Int Msg
    main =
        TeaUI.program
            { init = \_ _ -> ( 0, Cmd.none )
            , update = \Increment count -> ( count + 1, Cmd.none )
            , view = view
            , subscriptions = \_ -> Sub.none
            }

    view : Int -> TeaUI.Node Msg
    view count =
        TeaUI.stackDown [ Attr.gap 1 ]
            [ TeaUI.text [] ("Count: " ++ String.fromInt count)
            , TeaUI.button [ Attr.title "+1", Attr.hotKey "c", Events.onClick Increment ] []
            ]

Views keep their own interaction state: scrolling, focus, the cursor in an
input, which tree items are expanded. Your program hears about it through
handlers, and can set it through props.


# Programs

@docs Program, Context, ProgramConfig, program


# Nodes

@docs Node, Attribute, node, keyed, map


# Commands and subscriptions

@docs exit, focus, onResize


# Text

@docs text, styledText, label, header, h1, h2, h3, h4, h5, h6, digits, badge, breadcrumb, legend, autoLegend, logo, collapsibleText


# Layout

@docs stack, stackDown, stackUp, stackLeft, stackRight, zstack, at, align, alignRow
@docs box, pane, callout, alert, modal, collapsible, drawer, geometry, trackMouse, space, separator, skeleton, spinner, progress
@docs scrollable, scrollableDown, scrollableUp, scrollableLeft, scrollableRight, scrollableList


# Buttons and keys

@docs button, pressable, hotKey, keyboard, mouse


# Inputs

@docs input, checkbox, toggle, toggleGroup, slider, radioGroup, radio, dropdown, picker, fontStyle, calendar, form, formSubmitButton


# Data

@docs table, tree, treeItem, grid, gridRow


# Sections

@docs tabs, tabsSection, accordion, accordionSection, page, pageSection


# Windows

@docs desktop, window, windowTitleBar


# Charts and drawing

@docs plot, barChart, lineChart, canvas, log, consoleLog


# Alignment

@docs alignmentScope, alignment, placement

-}

import Json.Decode exposing (Value)
import Json.Encode as Encode
import TeaUI.Internal.Node as Node
import TeaUI.Internal.Ports as Ports
import TeaUI.Internal.Protocol as Protocol
import TeaUI.Internal.Runtime as Runtime
import TeaUI.Style as Style exposing (Span)



-- PROGRAMS


{-| A TeaUI program. Start it from JavaScript with `run()` from
`@teaui/elm`.
-}
type alias Program model msg =
    Platform.Program Value (Runtime.Model model msg) (Runtime.Msg msg)


{-| The size the program draws in: the terminal, or in an inline display, the
region. `init` receives it before the screen starts (for an inline display
with a natural height, that is the terminal's size); subscribe to
[`onResize`](#onResize) for the size the program gets, and for changes.
-}
type alias Context =
    { width : Int
    , height : Int
    }


{-| What `program` takes. `init` receives the starting size and the `flags`
passed to `run()`, as JSON.

The same record can be passed to `TeaUI.Test.start`.

-}
type alias ProgramConfig model msg =
    { init : Context -> Value -> ( model, Cmd msg )
    , update : msg -> model -> ( model, Cmd msg )
    , view : model -> Node msg
    , subscriptions : model -> Sub msg
    }


{-| -}
program : ProgramConfig model msg -> Program model msg
program config =
    Runtime.program
        { init = config.init
        , update = config.update
        , view = config.view
        , subscriptions = config.subscriptions
        , perform = Runtime.Command
        }



-- NODES


{-| -}
type alias Node msg =
    Node.Node msg


{-| -}
type alias Attribute msg =
    Node.Attribute msg


{-| Any TeaUI element, including ones registered from JavaScript with
`registerElement`:

    TeaUI.node "tui-subprocess" [ Attr.string "command" "/bin/bash" ] []

-}
node : String -> List (Attribute msg) -> List (Node msg) -> Node msg
node =
    Node.element


{-| Gives a node a key, see `TeaUI.Attr.key`.
-}
keyed : String -> Node msg -> Node msg
keyed key (Node.Node el) =
    Node.Node { el | key = Just key }


{-| -}
map : (a -> b) -> Node a -> Node b
map =
    Node.mapNode



-- COMMANDS


{-| Restores the terminal and exits with this code.
-}
exit : Int -> Cmd msg
exit code =
    Ports.teauiOut (Protocol.encodeExit code)


{-| Focuses the element with this id (`TeaUI.Attr.id`). It may be in the
tree that this update renders.
-}
focus : String -> Cmd msg
focus id =
    Ports.teauiOut (Protocol.encodeFocus id)


{-| The size the program draws in changed: the terminal was resized, or an
inline display's region grew or shrank.
-}
onResize : (Context -> msg) -> Sub msg
onResize =
    Ports.teauiResize



-- TEXT


{-| -}
text : List (Attribute msg) -> String -> Node msg
text attributes value =
    node "elm-text" (Node.Prop "text" (Encode.string value) :: attributes) []


{-| Text made of styled spans:

    TeaUI.styledText []
        [ Style.plain "Status: "
        , Style.span [ Style.bold ] "ok"
        ]

-}
styledText : List (Attribute msg) -> List Span -> Node msg
styledText attributes spans =
    node "elm-text" (Node.Prop "spans" (Encode.list Style.encodeSpan spans) :: attributes) []


withText : String -> String -> List (Attribute msg) -> String -> Node msg
withText tag prop attributes value =
    node tag (Node.Prop prop (Encode.string value) :: attributes) []


{-| A form label. `Attr.string "for" "email"` names the input whose errors
it shows.
-}
label : List (Attribute msg) -> String -> Node msg
label =
    withText "tui-label" "text"


{-| -}
header : List (Attribute msg) -> String -> Node msg
header =
    withText "tui-header" "text"


{-| -}
h1 : List (Attribute msg) -> String -> Node msg
h1 =
    withText "tui-h1" "text"


{-| -}
h2 : List (Attribute msg) -> String -> Node msg
h2 =
    withText "tui-h2" "text"


{-| -}
h3 : List (Attribute msg) -> String -> Node msg
h3 =
    withText "tui-h3" "text"


{-| -}
h4 : List (Attribute msg) -> String -> Node msg
h4 =
    withText "tui-h4" "text"


{-| -}
h5 : List (Attribute msg) -> String -> Node msg
h5 =
    withText "tui-h5" "text"


{-| -}
h6 : List (Attribute msg) -> String -> Node msg
h6 =
    withText "tui-h6" "text"


{-| Large digits.
-}
digits : List (Attribute msg) -> String -> Node msg
digits =
    withText "tui-digits" "text"


{-| -}
badge : List (Attribute msg) -> String -> Node msg
badge =
    withText "tui-badge" "text"


{-| `Attr.json "items" …` sets the crumbs.
-}
breadcrumb : List (Attribute msg) -> Node msg
breadcrumb attributes =
    node "tui-breadcrumb" attributes []


{-| `Attr.json "items" …` sets the entries.
-}
legend : List (Attribute msg) -> Node msg
legend attributes =
    node "tui-legend" attributes []


{-| A legend of the hot keys of the focused view.
-}
autoLegend : List (Attribute msg) -> Node msg
autoLegend attributes =
    node "tui-auto-legend" attributes []


{-| -}
logo : List (Attribute msg) -> Node msg
logo attributes =
    node "tui-logo" attributes []


{-| -}
collapsibleText : List (Attribute msg) -> String -> Node msg
collapsibleText =
    withText "tui-collapsible-text" "text"



-- LAYOUT


{-| -}
stack : List (Attribute msg) -> List (Node msg) -> Node msg
stack =
    node "tui-stack"


directed : String -> String -> List (Attribute msg) -> List (Node msg) -> Node msg
directed tag direction attributes =
    node tag (Node.Prop "direction" (Encode.string direction) :: attributes)


{-| -}
stackDown : List (Attribute msg) -> List (Node msg) -> Node msg
stackDown =
    directed "tui-stack" "down"


{-| -}
stackUp : List (Attribute msg) -> List (Node msg) -> Node msg
stackUp =
    directed "tui-stack" "up"


{-| -}
stackLeft : List (Attribute msg) -> List (Node msg) -> Node msg
stackLeft =
    directed "tui-stack" "left"


{-| -}
stackRight : List (Attribute msg) -> List (Node msg) -> Node msg
stackRight =
    directed "tui-stack" "right"


{-| Children on top of each other.
-}
zstack : List (Attribute msg) -> List (Node msg) -> Node msg
zstack =
    node "tui-zstack"


{-| Places its children at `Attr.location`, e.g. `"top-right"`.
-}
at : List (Attribute msg) -> List (Node msg) -> Node msg
at =
    node "tui-at"


{-| -}
align : List (Attribute msg) -> List (Node msg) -> Node msg
align =
    node "tui-align"


{-| -}
alignRow : List (Attribute msg) -> List (Node msg) -> Node msg
alignRow =
    node "tui-align-row"


{-| -}
box : List (Attribute msg) -> List (Node msg) -> Node msg
box =
    node "tui-box"


{-| -}
pane : List (Attribute msg) -> List (Node msg) -> Node msg
pane =
    node "tui-pane"


{-| -}
callout : List (Attribute msg) -> List (Node msg) -> Node msg
callout =
    node "tui-callout"


{-| -}
alert : List (Attribute msg) -> List (Node msg) -> Node msg
alert =
    node "tui-alert"


{-| -}
modal : List (Attribute msg) -> List (Node msg) -> Node msg
modal =
    node "tui-modal"


{-| Shows `collapsed`, or `expanded` when it is open.
-}
collapsible : List (Attribute msg) -> { collapsed : Node msg, expanded : Node msg } -> Node msg
collapsible attributes { collapsed, expanded } =
    node "tui-collapsible" attributes [ collapsed, expanded ]


{-| A drawer that slides over `content`, from `Attr.location`.
-}
drawer : List (Attribute msg) -> { content : Node msg, drawer : Node msg } -> Node msg
drawer attributes parts =
    node "tui-drawer" attributes [ parts.content, parts.drawer ]


{-| Reports its size with `TeaUI.Events.onLayout`.
-}
geometry : List (Attribute msg) -> List (Node msg) -> Node msg
geometry =
    node "tui-geometry"


{-| Shows the mouse position, for debugging.
-}
trackMouse : List (Attribute msg) -> List (Node msg) -> Node msg
trackMouse =
    node "tui-track-mouse"


{-| -}
space : List (Attribute msg) -> Node msg
space attributes =
    node "tui-space" attributes []


{-| -}
separator : List (Attribute msg) -> Node msg
separator attributes =
    node "tui-separator" attributes []


{-| -}
skeleton : List (Attribute msg) -> Node msg
skeleton attributes =
    node "tui-skeleton" attributes []


{-| -}
spinner : List (Attribute msg) -> Node msg
spinner attributes =
    node "tui-spinner" attributes []


{-| `Attr.float "value"`, `Attr.float "min"`, `Attr.float "max"`.
-}
progress : List (Attribute msg) -> Node msg
progress attributes =
    node "tui-progress" attributes []


{-| -}
scrollable : List (Attribute msg) -> List (Node msg) -> Node msg
scrollable =
    node "tui-scrollable"


{-| -}
scrollableDown : List (Attribute msg) -> List (Node msg) -> Node msg
scrollableDown =
    directed "tui-scrollable" "down"


{-| -}
scrollableUp : List (Attribute msg) -> List (Node msg) -> Node msg
scrollableUp =
    directed "tui-scrollable" "up"


{-| -}
scrollableLeft : List (Attribute msg) -> List (Node msg) -> Node msg
scrollableLeft =
    directed "tui-scrollable" "left"


{-| -}
scrollableRight : List (Attribute msg) -> List (Node msg) -> Node msg
scrollableRight =
    directed "tui-scrollable" "right"


{-| A scrolling list with one item per child. It has no selection: use
`table` to let users select rows.
-}
scrollableList : List (Attribute msg) -> List (Node msg) -> Node msg
scrollableList =
    node "elm-list"



-- BUTTONS AND KEYS


{-| A button. Children replace the title.
-}
button : List (Attribute msg) -> List (Node msg) -> Node msg
button =
    node "tui-button"


{-| Makes its children clickable.
-}
pressable : List (Attribute msg) -> List (Node msg) -> Node msg
pressable =
    node "tui-pressable"


{-| A global hot key, with `Attr.hotKey` and `TeaUI.Events.onPress`.
-}
hotKey : List (Attribute msg) -> Node msg
hotKey attributes =
    node "tui-hotkey" attributes []


{-| Receives the keys its children do not handle, with
`TeaUI.Events.onKey`.
-}
keyboard : List (Attribute msg) -> List (Node msg) -> Node msg
keyboard =
    node "tui-keyboard"


{-| Receives mouse events over its children, with `TeaUI.Events.onMouse`.
`Attr.string "mouse" "mouse.button.left"` picks the events.
-}
mouse : List (Attribute msg) -> List (Node msg) -> Node msg
mouse =
    node "tui-mouse"



-- INPUTS


{-| -}
input : List (Attribute msg) -> Node msg
input attributes =
    node "tui-input" attributes []


{-| -}
checkbox : List (Attribute msg) -> Node msg
checkbox attributes =
    node "tui-checkbox" attributes []


{-| -}
toggle : List (Attribute msg) -> Node msg
toggle attributes =
    node "tui-toggle" attributes []


{-| `Attr.titles` and `Attr.selectedIndexes`.
-}
toggleGroup : List (Attribute msg) -> Node msg
toggleGroup attributes =
    node "tui-toggle-group" attributes []


{-| -}
slider : List (Attribute msg) -> Node msg
slider attributes =
    node "tui-slider" attributes []


{-| A group of `radio` buttons; `Attr.jsonValue` and
`TeaUI.Events.onChangeValue`.
-}
radioGroup : List (Attribute msg) -> List (Node msg) -> Node msg
radioGroup =
    node "tui-radio-group"


{-| `Attr.title` and `Attr.jsonValue`.
-}
radio : List (Attribute msg) -> Node msg
radio attributes =
    node "tui-radio" attributes []


{-| `Attr.choices` and `TeaUI.Events.onSelectValue`.
-}
dropdown : List (Attribute msg) -> Node msg
dropdown attributes =
    node "tui-dropdown" attributes []


{-| A list of choices, picked with the keyboard or mouse: `Attr.choices`,
`Attr.selectedValue` (or `Attr.selectedValues`), and
`TeaUI.Events.onSubmitValue` (or `onSubmitValues`). `Attr.filterable` adds
type-to-filter.

`Attr.multiple` is read when the picker is created: give the picker an
`Attr.key` that changes with it to switch between single and multiple.

-}
picker : List (Attribute msg) -> Node msg
picker attributes =
    node "tui-picker" attributes []


{-| -}
fontStyle : List (Attribute msg) -> Node msg
fontStyle attributes =
    node "tui-font-style" attributes []


{-| -}
calendar : List (Attribute msg) -> Node msg
calendar attributes =
    node "tui-calendar" attributes []


{-| Collects the values of the inputs inside it that have an
`Attr.formName`, for `TeaUI.Events.onSubmitForm`.
-}
form : List (Attribute msg) -> List (Node msg) -> Node msg
form =
    node "tui-form"


{-| Submits the form it is in.
-}
formSubmitButton : List (Attribute msg) -> List (Node msg) -> Node msg
formSubmitButton =
    node "tui-form-submit-button"



-- DATA


{-| A table with `Attr.columns`, and `Attr.rows` of formatted cells.
-}
table : List (Attribute msg) -> Node msg
table attributes =
    node "elm-table" attributes []


{-| A tree with a title and `treeItem`s. The tree keeps track of which items
are expanded.
-}
tree : List (Attribute msg) -> Node msg -> List (Node msg) -> Node msg
tree attributes title items =
    node "elm-tree" attributes (title :: items)


{-| A tree item: its label, and its sub-items.
-}
treeItem : Node msg -> List (Node msg) -> Node msg
treeItem itemLabel items =
    node "elm-tree-item" [] (itemLabel :: items)


{-| A grid of `gridRow`s. Configure the columns with
`Attr.json "columns"`, e.g. `[{"align": "right"}]`.
-}
grid : List (Attribute msg) -> List (Node msg) -> Node msg
grid =
    node "tui-grid"


{-| Each child is a cell.
-}
gridRow : List (Attribute msg) -> List (Node msg) -> Node msg
gridRow =
    node "tui-grid-row"



-- SECTIONS


{-| -}
tabs : List (Attribute msg) -> List (Node msg) -> Node msg
tabs =
    node "tui-tabs"


{-| -}
tabsSection : List (Attribute msg) -> List (Node msg) -> Node msg
tabsSection =
    node "tui-tabs-section"


{-| -}
accordion : List (Attribute msg) -> List (Node msg) -> Node msg
accordion =
    node "tui-accordion"


{-| -}
accordionSection : List (Attribute msg) -> List (Node msg) -> Node msg
accordionSection =
    node "tui-accordion-section"


{-| -}
page : List (Attribute msg) -> List (Node msg) -> Node msg
page =
    node "tui-page"


{-| -}
pageSection : List (Attribute msg) -> List (Node msg) -> Node msg
pageSection =
    node "tui-page-section"



-- WINDOWS


{-| -}
desktop : List (Attribute msg) -> List (Node msg) -> Node msg
desktop =
    node "tui-desktop"


{-| -}
window : List (Attribute msg) -> List (Node msg) -> Node msg
window =
    node "tui-window"


{-| Content for a window's title bar; make it a child of the window.
-}
windowTitleBar : List (Attribute msg) -> List (Node msg) -> Node msg
windowTitleBar =
    node "tui-window-title-bar"



-- CHARTS AND DRAWING


{-| Axes for `barChart` and `lineChart` children.
-}
plot : List (Attribute msg) -> List (Node msg) -> Node msg
plot =
    node "tui-plot"


{-| `Attr.points` and `Attr.xLabels`.
-}
barChart : List (Attribute msg) -> Node msg
barChart attributes =
    node "elm-bar-chart" attributes []


{-| `Attr.points` and `Attr.xLabels`.
-}
lineChart : List (Attribute msg) -> Node msg
lineChart attributes =
    node "elm-line-chart" attributes []


{-| Braille-pixel drawing, with `Attr.canvasOps`.
-}
canvas : List (Attribute msg) -> Node msg
canvas attributes =
    node "elm-canvas" attributes []


{-| `Attr.logs`.
-}
log : List (Attribute msg) -> Node msg
log attributes =
    node "tui-log" attributes []


{-| Shows `console.log` output, including Elm's `Debug.log`.
-}
consoleLog : List (Attribute msg) -> Node msg
consoleLog attributes =
    node "tui-console" attributes []



-- ALIGNMENT


{-| Lays out its `placement` children relative to `alignment` points.
-}
alignmentScope : List (Attribute msg) -> List (Node msg) -> Node msg
alignmentScope =
    node "tui-alignment-scope"


{-| A zero-sized marker that publishes `Attr.alignmentPoint`.
-}
alignment : List (Attribute msg) -> Node msg
alignment attributes =
    node "tui-alignment" attributes []


{-| Positions its children with `Attr.placeTop` and friends.
-}
placement : List (Attribute msg) -> List (Node msg) -> Node msg
placement =
    node "tui-placement"
