module Main exposing (Effect(..), Model, Msg(..), config, main)

{-| A todo list, built with `TeaUI.Effect.program`: `update` returns plain
`Effect` values, so the tests in `tests/` can check them.
-}

import Json.Decode exposing (Value)
import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Effect
import TeaUI.Events as Events
import TeaUI.Style as Style


type alias Todo =
    { id : Int
    , title : String
    , done : Bool
    }


type alias Model =
    { draft : String
    , todos : List Todo
    , nextId : Int
    , listHeight : Maybe Int
    }


type Msg
    = DraftChanged String
    | Add
    | Toggled Int Bool
    | Remove Int
    | ClearDone
    | Measured (Maybe TeaUI.Effect.Frame)
    | Quit


type Effect
    = NoEffect
    | FocusDraft
    | MeasureList
    | Exit


main : TeaUI.Program Model Msg
main =
    TeaUI.Effect.program config


config : TeaUI.Effect.Config Model Msg Effect
config =
    { init = init
    , update = update
    , view = view
    , subscriptions = \_ -> Sub.none
    , perform = perform
    }


init : TeaUI.Context -> Value -> ( Model, Effect )
init _ _ =
    ( { draft = ""
      , todos = [ { id = 1, title = "Try @teaui/elm", done = False } ]
      , nextId = 2
      , listHeight = Nothing
      }
    , FocusDraft
    )


update : Msg -> Model -> ( Model, Effect )
update msg model =
    case msg of
        DraftChanged draft ->
            ( { model | draft = draft }, NoEffect )

        Add ->
            if String.isEmpty (String.trim model.draft) then
                ( model, NoEffect )

            else
                ( { model
                    | draft = ""
                    , todos = model.todos ++ [ { id = model.nextId, title = String.trim model.draft, done = False } ]
                    , nextId = model.nextId + 1
                  }
                , MeasureList
                )

        Toggled todoId done ->
            ( { model
                | todos =
                    List.map
                        (\todo ->
                            if todo.id == todoId then
                                { todo | done = done }

                            else
                                todo
                        )
                        model.todos
              }
            , NoEffect
            )

        Remove todoId ->
            ( { model | todos = List.filter (\todo -> todo.id /= todoId) model.todos }, FocusDraft )

        ClearDone ->
            ( { model | todos = List.filter (not << .done) model.todos }, FocusDraft )

        Measured frame ->
            ( { model | listHeight = Maybe.map .height frame }, NoEffect )

        Quit ->
            ( model, Exit )


perform : Effect -> TeaUI.Effect.Effect Msg
perform effect =
    case effect of
        NoEffect ->
            TeaUI.Effect.none

        FocusDraft ->
            TeaUI.Effect.focus "draft"

        MeasureList ->
            TeaUI.Effect.measure "todos" Measured

        Exit ->
            TeaUI.Effect.exit 0


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.padding 1, Attr.gap 1 ]
        [ TeaUI.h1 [] "Todos"
        , TeaUI.input
            [ Attr.id "draft"
            , Attr.placeholder "What needs doing?"
            , Attr.value model.draft
            , Attr.multiline "submit"
            , Events.onInput DraftChanged
            , Events.onSubmit (\_ -> Add)
            ]
        , TeaUI.stackDown [ Attr.id "todos" ] (List.map viewTodo model.todos)
        , TeaUI.styledText []
            [ Style.plain (String.fromInt (List.length (List.filter (not << .done) model.todos)) ++ " left")
            , Style.span [ Style.dim ]
                (case model.listHeight of
                    Just height ->
                        " · list is " ++ String.fromInt height ++ " rows"

                    Nothing ->
                        ""
                )
            ]
        , TeaUI.stackRight [ Attr.gap 1 ]
            [ TeaUI.button [ Attr.title "Clear done", Attr.hotKey "C-d", Events.onClick ClearDone ] []
            , TeaUI.button [ Attr.title "Quit", Attr.hotKey "C-q", Events.onClick Quit ] []
            ]
        ]


viewTodo : Todo -> TeaUI.Node Msg
viewTodo todo =
    TeaUI.keyed (String.fromInt todo.id) <|
        TeaUI.stackRight [ Attr.gap 1 ]
            [ TeaUI.checkbox
                [ Attr.id ("todo-" ++ String.fromInt todo.id)
                , Attr.title todo.title
                , Attr.boolValue todo.done
                , Events.onCheck (Toggled todo.id)
                ]
            , TeaUI.button
                [ Attr.id ("remove-" ++ String.fromInt todo.id)
                , Attr.title "×"
                , Attr.border "none"
                , Events.onClick (Remove todo.id)
                ]
                []
            ]
