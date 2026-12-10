port module TeaUI.Internal.Ports exposing (teauiIn, teauiOut, teauiResize)

{-| The ports `@teaui/elm` talks through. The names are the protocol: see
`lib/protocol.ts`.

`teauiResize` only exists in the compiled program when the app uses
`TeaUI.onResize` (Elm removes ports that are never used), and the host only
sends sizes when it does.

-}

import Json.Encode exposing (Value)


port teauiOut : Value -> Cmd msg


port teauiIn : (Value -> msg) -> Sub msg


port teauiResize : ({ width : Int, height : Int } -> msg) -> Sub msg
