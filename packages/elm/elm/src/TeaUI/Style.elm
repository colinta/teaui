module TeaUI.Style exposing
    ( Style, style, none, encode
    , Setting, bold, dim, italic, underline, strikeout, inverse, blink, invisible, foreground, background, link
    , Color, encodeColor
    , default, black, red, green, yellow, blue, magenta, cyan, white, gray
    , brightRed, brightGreen, brightYellow, brightBlue, brightMagenta, brightCyan, brightWhite
    , rgb, hex, sgr, grayscale
    , Span, span, plain, encodeSpan
    )

{-| Text styles and colors, for `TeaUI.styledText` and for props such as
`TeaUI.Attr.style` and `TeaUI.Attr.background`.

    TeaUI.styledText []
        [ Style.plain "Status: "
        , Style.span [ Style.bold, Style.foreground Style.green ] "ok"
        ]


# Styles

@docs Style, style, none, encode
@docs Setting, bold, dim, italic, underline, strikeout, inverse, blink, invisible, foreground, background, link


# Colors

@docs Color, encodeColor
@docs default, black, red, green, yellow, blue, magenta, cyan, white, gray
@docs brightRed, brightGreen, brightYellow, brightBlue, brightMagenta, brightCyan, brightWhite
@docs rgb, hex, sgr, grayscale


# Styled text

@docs Span, span, plain, encodeSpan

-}

import Json.Encode as Encode exposing (Value)


{-| A text style: attributes such as bold, and colors.
-}
type Style
    = Style (List ( String, Value ))


{-| One part of a style.
-}
type Setting
    = Setting String Value


{-| Builds a style. Later settings win.
-}
style : List Setting -> Style
style settings =
    Style (List.map (\(Setting name value) -> ( name, value )) settings)


{-| The default style.
-}
none : Style
none =
    Style []


flag : String -> Setting
flag name =
    Setting name (Encode.bool True)


{-| -}
bold : Setting
bold =
    flag "bold"


{-| -}
dim : Setting
dim =
    flag "dim"


{-| -}
italic : Setting
italic =
    flag "italic"


{-| -}
underline : Setting
underline =
    flag "underline"


{-| -}
strikeout : Setting
strikeout =
    flag "strikeout"


{-| -}
inverse : Setting
inverse =
    flag "inverse"


{-| -}
blink : Setting
blink =
    flag "blink"


{-| -}
invisible : Setting
invisible =
    flag "invisible"


{-| -}
foreground : Color -> Setting
foreground color =
    Setting "foreground" (encodeColor color)


{-| -}
background : Color -> Setting
background color =
    Setting "background" (encodeColor color)


{-| Makes the text a hyperlink (OSC 8), in terminals that support them.
-}
link : String -> Setting
link url =
    Setting "link" (Encode.string url)


{-| The JSON that the host turns into a TeaUI `Style`.
-}
encode : Style -> Value
encode (Style settings) =
    Encode.object (( "$teaui", Encode.string "style" ) :: settings)



-- COLORS


{-| A terminal color. Colors are degraded to what the terminal supports.
-}
type Color
    = Named String
    | Rgb Int Int Int
    | Hex String
    | Sgr Int
    | Grayscale Int


{-| The JSON for a TeaUI `Color`.
-}
encodeColor : Color -> Value
encodeColor color =
    case color of
        Named name ->
            Encode.string name

        Rgb r g b ->
            Encode.list Encode.int [ r, g, b ]

        Hex value ->
            Encode.string value

        Sgr index ->
            Encode.object [ ( "sgr", Encode.int index ) ]

        Grayscale level ->
            Encode.object [ ( "grayscale", Encode.int level ) ]


{-| The terminal's default color.
-}
default : Color
default =
    Named "default"


{-| -}
black : Color
black =
    Named "black"


{-| -}
red : Color
red =
    Named "red"


{-| -}
green : Color
green =
    Named "green"


{-| -}
yellow : Color
yellow =
    Named "yellow"


{-| -}
blue : Color
blue =
    Named "blue"


{-| -}
magenta : Color
magenta =
    Named "magenta"


{-| -}
cyan : Color
cyan =
    Named "cyan"


{-| -}
white : Color
white =
    Named "white"


{-| -}
gray : Color
gray =
    Named "gray"


{-| -}
brightRed : Color
brightRed =
    Named "brightRed"


{-| -}
brightGreen : Color
brightGreen =
    Named "brightGreen"


{-| -}
brightYellow : Color
brightYellow =
    Named "brightYellow"


{-| -}
brightBlue : Color
brightBlue =
    Named "brightBlue"


{-| -}
brightMagenta : Color
brightMagenta =
    Named "brightMagenta"


{-| -}
brightCyan : Color
brightCyan =
    Named "brightCyan"


{-| -}
brightWhite : Color
brightWhite =
    Named "brightWhite"


{-| Each channel is 0-255.
-}
rgb : Int -> Int -> Int -> Color
rgb r g b =
    Rgb (clamp 0 255 r) (clamp 0 255 g) (clamp 0 255 b)


{-| `hex "#ff8800"`
-}
hex : String -> Color
hex value =
    if String.startsWith "#" value then
        Hex value

    else
        Hex ("#" ++ value)


{-| One of the 256 terminal colors, 0-255.
-}
sgr : Int -> Color
sgr index =
    Sgr (clamp 0 255 index)


{-| 0 (black) to 255 (white).
-}
grayscale : Int -> Color
grayscale level =
    Grayscale (clamp 0 255 level)



-- SPANS


{-| A run of text with one style.
-}
type Span
    = Span String (List Setting)


{-| Styled text.
-}
span : List Setting -> String -> Span
span settings text =
    Span text settings


{-| Unstyled text.
-}
plain : String -> Span
plain text =
    Span text []


{-| -}
encodeSpan : Span -> Value
encodeSpan (Span text settings) =
    case settings of
        [] ->
            Encode.object [ ( "text", Encode.string text ) ]

        _ ->
            Encode.object
                [ ( "text", Encode.string text )
                , ( "style", Encode.object (List.map (\(Setting name value) -> ( name, value )) settings) )
                ]
