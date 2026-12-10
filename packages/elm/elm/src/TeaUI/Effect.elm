module TeaUI.Effect exposing
    ( Effect, none, batch, map, cmd, exit, focus, measure, Frame
    , program, Config
    , toCommands, toQueries, Command(..), Query(..)
    )

{-| Effects as data. `init` and `update` return your own effect type, and
`perform` turns it into TeaUI effects. Because your effects are plain values,
tests can look at them (see `TeaUI.Test.expectEffect`), and because TeaUI's
effects are data too, the program can ask the host questions, such as
[`measure`](#measure).

    type Effect
        = NoEffect
        | FocusSearch
        | MeasureList

    perform : Effect -> TeaUI.Effect.Effect Msg
    perform effect =
        case effect of
            NoEffect ->
                TeaUI.Effect.none

            FocusSearch ->
                TeaUI.Effect.focus "search"

            MeasureList ->
                TeaUI.Effect.measure "list" GotListSize

Use `TeaUI.Effect.Effect msg` as your effect type and `identity` as
`perform` if you don't need your own.


# Effects

@docs Effect, none, batch, map, cmd, exit, focus, measure, Frame


# Programs

@docs program, Config


# Inspecting

@docs toCommands, toQueries, Command, Query

-}

import Json.Decode exposing (Value)
import TeaUI.Internal.Node exposing (Node)
import TeaUI.Internal.Runtime as Runtime


{-| -}
type alias Effect msg =
    Runtime.Effect msg


{-| Where a view was drawn, and its size.
-}
type alias Frame =
    Runtime.Frame


{-| -}
none : Effect msg
none =
    Runtime.None


{-| -}
batch : List (Effect msg) -> Effect msg
batch =
    Runtime.Batch


{-| Any Elm command.
-}
cmd : Cmd msg -> Effect msg
cmd =
    Runtime.Command


{-| Restores the terminal and exits with this code.
-}
exit : Int -> Effect msg
exit =
    Runtime.Exit


{-| Focuses the element with this id.
-}
focus : String -> Effect msg
focus =
    Runtime.Focus


{-| Asks where the element with this id was last drawn. `Nothing` if there is
no such element.
-}
measure : String -> (Maybe Frame -> msg) -> Effect msg
measure =
    Runtime.Measure


{-| -}
map : (a -> b) -> Effect a -> Effect b
map f effect =
    case effect of
        Runtime.None ->
            Runtime.None

        Runtime.Batch effects ->
            Runtime.Batch (List.map (map f) effects)

        Runtime.Command command ->
            Runtime.Command (Cmd.map f command)

        Runtime.Exit code ->
            Runtime.Exit code

        Runtime.Focus id ->
            Runtime.Focus id

        Runtime.Measure id toMsg ->
            Runtime.Measure id (toMsg >> f)


{-| What `program` takes.
-}
type alias Config model msg effect =
    { init : { width : Int, height : Int } -> Value -> ( model, effect )
    , update : msg -> model -> ( model, effect )
    , view : model -> Node msg
    , subscriptions : model -> Sub msg
    , perform : effect -> Effect msg
    }


{-| Like `TeaUI.program`, with effects as data.
-}
program : Config model msg effect -> Platform.Program Value (Runtime.Model model msg) (Runtime.Msg msg)
program =
    Runtime.program



-- INSPECTING


{-| The commands in an effect, for tests. Elm commands (`cmd`) are opaque,
so they are listed as `ElmCommand`.
-}
type Command
    = ElmCommand
    | ExitCommand Int
    | FocusCommand String


{-| -}
type Query msg
    = MeasureQuery String (Maybe Frame -> msg)


{-| -}
toCommands : Effect msg -> List Command
toCommands effect =
    case effect of
        Runtime.None ->
            []

        Runtime.Batch effects ->
            List.concatMap toCommands effects

        Runtime.Command _ ->
            [ ElmCommand ]

        Runtime.Exit code ->
            [ ExitCommand code ]

        Runtime.Focus id ->
            [ FocusCommand id ]

        Runtime.Measure _ _ ->
            []


{-| The questions an effect asks the host, for tests: answer one by calling
its function.
-}
toQueries : Effect msg -> List (Query msg)
toQueries effect =
    case effect of
        Runtime.Batch effects ->
            List.concatMap toQueries effects

        Runtime.Measure id toMsg ->
            [ MeasureQuery id toMsg ]

        _ ->
            []
