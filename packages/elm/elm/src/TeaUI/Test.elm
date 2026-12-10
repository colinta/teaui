module TeaUI.Test exposing
    ( ProgramTest, start, startWith
    , Selector, id, text, tag, all
    , click, fire, fillIn, submit, check, selectIndex, pressHotKey, send
    , ensureHas, ensureHasNot, ensureModel, ensureEffects
    , expectModel, expectEffects, expectView, done
    , Found, findAll
    )

{-| Test a program in Elm, without a terminal: start it, fire the handlers a
user would trigger, and check the tree, the model, and the effects.

    import TeaUI.Test as T

    suite : Test
    suite =
        test "+1 counts" <|
            \() ->
                T.start Main.config
                    |> T.click (T.text "+1")
                    |> T.ensureHas (T.text "Count: 1")
                    |> T.done

`start` takes the record you pass to `TeaUI.program` or
`TeaUI.Effect.program`. Layout happens in the host, so these tests see the
tree, not the screen: test what the screen shows from JavaScript.

Using this module needs `elm-explorations/test` in your `elm.json`.


# Starting

@docs ProgramTest, start, startWith


# Selecting elements

@docs Selector, id, text, tag, all


# Simulating

@docs click, fire, fillIn, submit, check, selectIndex, pressHotKey, send


# Checking along the way

@docs ensureHas, ensureHasNot, ensureModel, ensureEffects


# Finishing

@docs expectModel, expectEffects, expectView, done


# Querying

@docs Found, findAll

-}

import Dict exposing (Dict)
import Expect exposing (Expectation)
import Json.Decode as Decode exposing (Value)
import Json.Encode as Encode
import TeaUI.Internal.Node exposing (Node(..))
import TeaUI.Internal.Protocol as Protocol
import Test.Runner


{-| A running test.
-}
type ProgramTest model msg effect
    = ProgramTest
        { model : model
        , update : msg -> model -> ( model, effect )
        , view : model -> Node msg

        -- effects since the start, the newest first
        , effects : List effect
        , failure : Maybe String
        }


type alias Program config model msg effect =
    { config
        | init : { width : Int, height : Int } -> Value -> ( model, effect )
        , update : msg -> model -> ( model, effect )
        , view : model -> Node msg
    }


{-| Starts a program in an 80×24 terminal, with `null` flags.
-}
start : Program config model msg effect -> ProgramTest model msg effect
start =
    startWith { width = 80, height = 24 } Encode.null


{-| Starts a program with this terminal size and these flags.
-}
startWith : { width : Int, height : Int } -> Value -> Program config model msg effect -> ProgramTest model msg effect
startWith context flags program =
    let
        ( model, effect ) =
            program.init context flags
    in
    ProgramTest
        { model = model
        , update = program.update
        , view = program.view
        , effects = [ effect ]
        , failure = Nothing
        }



-- SELECTORS


{-| Picks elements of the tree.
-}
type Selector
    = Selector String (Found -> Bool)


{-| An element of the tree.
-}
type alias Found =
    { path : List Int
    , tag : String
    , id : Maybe String
    , props : Dict String Value
    , handlers : List String
    , text : String
    }


{-| The element with this `TeaUI.Attr.id`.
-}
id : String -> Selector
id value =
    Selector ("id " ++ value) (\found -> found.id == Just value)


{-| Elements whose own text (its `text`, `title`, styled spans, or
`placeholder`) contains this.
-}
text : String -> Selector
text value =
    Selector ("text " ++ quote value) (\found -> String.contains value found.text)


{-| Elements of this type, e.g. `"tui-button"`.
-}
tag : String -> Selector
tag value =
    Selector ("tag " ++ value) (\found -> found.tag == value)


{-| Elements that match every selector.
-}
all : List Selector -> Selector
all selectors =
    Selector
        (String.join " and " (List.map (\(Selector name _) -> name) selectors))
        (\found -> List.all (\(Selector _ matches) -> matches found) selectors)


quote : String -> String
quote value =
    "\"" ++ value ++ "\""


{-| Every element of a tree that matches, in tree order.
-}
findAll : Selector -> Node msg -> List Found
findAll (Selector _ matches) node =
    flatten [] node []
        |> List.reverse
        |> List.filter matches


flatten : List Int -> Node msg -> List Found -> List Found
flatten reversedPath (Node el) acc =
    let
        props : Dict String Value
        props =
            Dict.fromList el.props

        found : Found
        found =
            { path = List.reverse reversedPath
            , tag = el.tag
            , id = el.id
            , props = props
            , handlers = List.map Tuple.first el.handlers
            , text = ownText props
            }
    in
    List.foldl
        (\( index, child ) nested -> flatten (index :: reversedPath) child nested)
        (found :: acc)
        (List.indexedMap Tuple.pair el.children)


ownText : Dict String Value -> String
ownText props =
    [ "text", "title", "placeholder" ]
        |> List.filterMap (\name -> Dict.get name props |> Maybe.andThen (Decode.decodeValue Decode.string >> Result.toMaybe))
        |> (\texts -> texts ++ spanTexts props)
        |> String.join " "


spanTexts : Dict String Value -> List String
spanTexts props =
    Dict.get "spans" props
        |> Maybe.andThen (Decode.decodeValue (Decode.list (Decode.field "text" Decode.string)) >> Result.toMaybe)
        |> Maybe.map (String.join "" >> List.singleton)
        |> Maybe.withDefault []



-- SIMULATING


{-| Calls the `onClick` handler of the one element that matches.
-}
click : Selector -> ProgramTest model msg effect -> ProgramTest model msg effect
click selector =
    fire selector "onClick" []


{-| Calls a handler of the one element that matches, with these arguments.

    T.fire (T.id "list") "onSelect" [ Encode.int 2, Encode.int 2 ]

-}
fire : Selector -> String -> List Value -> ProgramTest model msg effect -> ProgramTest model msg effect
fire ((Selector description _) as selector) handler args programTest =
    andThen
        (\state ->
            let
                tree : Node msg
                tree =
                    state.view state.model
            in
            case findAll selector tree of
                [ found ] ->
                    let
                        ( _, handlers ) =
                            Protocol.encodeTree tree
                    in
                    case Protocol.lookup found.path handler handlers of
                        Nothing ->
                            Err ("The element with " ++ description ++ " has no " ++ handler ++ " handler. It has: " ++ String.join ", " found.handlers)

                        Just decoder ->
                            case Decode.decodeValue decoder (Encode.list identity args) of
                                Ok msg ->
                                    Ok (step msg state)

                                Err error ->
                                    Err ("The " ++ handler ++ " handler of the element with " ++ description ++ " could not decode its arguments: " ++ Decode.errorToString error)

                [] ->
                    Err ("No element with " ++ description)

                many ->
                    Err (String.fromInt (List.length many) ++ " elements with " ++ description ++ "; expected one")
        )
        programTest


{-| Types into an input: calls its `onChange` with the new text.
-}
fillIn : Selector -> String -> ProgramTest model msg effect -> ProgramTest model msg effect
fillIn selector value =
    fire selector "onChange" [ Encode.string value ]


{-| Presses Enter in an input: calls its `onSubmit` with its `value`.
-}
submit : Selector -> ProgramTest model msg effect -> ProgramTest model msg effect
submit selector ((ProgramTest state) as programTest) =
    let
        value : String
        value =
            findAll selector (state.view state.model)
                |> List.head
                |> Maybe.andThen (.props >> Dict.get "value")
                |> Maybe.andThen (Decode.decodeValue Decode.string >> Result.toMaybe)
                |> Maybe.withDefault ""
    in
    fire selector "onSubmit" [ Encode.string value ] programTest


{-| Checks or unchecks a checkbox or toggle: calls its `onChange`.
-}
check : Selector -> Bool -> ProgramTest model msg effect -> ProgramTest model msg effect
check selector value =
    fire selector "onChange" [ Encode.bool value ]


{-| Selects an item of a scrollable list or a row of a table: calls its
`onSelect` with the index.
-}
selectIndex : Selector -> Int -> ProgramTest model msg effect -> ProgramTest model msg effect
selectIndex selector index =
    fire selector "onSelect" [ Encode.int index, Encode.int index ]


{-| Presses the hot key of the element whose `hotKey` is this key: calls its
`onClick` (buttons) or `onPress` (`TeaUI.hotKey`).
-}
pressHotKey : String -> ProgramTest model msg effect -> ProgramTest model msg effect
pressHotKey key ((ProgramTest state) as programTest) =
    let
        selector : Selector
        selector =
            Selector ("hotKey " ++ quote key)
                (\found -> Dict.get "hotKey" found.props == Just (Encode.string key))
    in
    case state.failure of
        Just _ ->
            programTest

        Nothing ->
            case findAll selector (state.view state.model) of
                [ found ] ->
                    if List.member "onPress" found.handlers then
                        fire selector "onPress" [] programTest

                    else
                        fire selector "onClick" [] programTest

                [] ->
                    ProgramTest { state | failure = Just ("No element with hotKey " ++ quote key) }

                _ ->
                    ProgramTest { state | failure = Just ("More than one element with hotKey " ++ quote key) }


{-| Sends a message to `update`, as a subscription or command would.
-}
send : msg -> ProgramTest model msg effect -> ProgramTest model msg effect
send msg =
    andThen (step msg >> Ok)


step : msg -> State model msg effect -> State model msg effect
step msg state =
    let
        ( model, effect ) =
            state.update msg state.model
    in
    { state | model = model, effects = effect :: state.effects }


type alias State model msg effect =
    { model : model
    , update : msg -> model -> ( model, effect )
    , view : model -> Node msg
    , effects : List effect
    , failure : Maybe String
    }


andThen : (State model msg effect -> Result String (State model msg effect)) -> ProgramTest model msg effect -> ProgramTest model msg effect
andThen f (ProgramTest state) =
    case state.failure of
        Just _ ->
            ProgramTest state

        Nothing ->
            case f state of
                Ok next ->
                    ProgramTest next

                Err failure ->
                    ProgramTest { state | failure = Just failure }



-- CHECKING


{-| Fails the test unless an element matches.
-}
ensureHas : Selector -> ProgramTest model msg effect -> ProgramTest model msg effect
ensureHas ((Selector description _) as selector) =
    andThen
        (\state ->
            if List.isEmpty (findAll selector (state.view state.model)) then
                Err ("Expected an element with " ++ description ++ ". The tree has:\n" ++ describeTree (state.view state.model))

            else
                Ok state
        )


{-| Fails the test if an element matches.
-}
ensureHasNot : Selector -> ProgramTest model msg effect -> ProgramTest model msg effect
ensureHasNot ((Selector description _) as selector) =
    andThen
        (\state ->
            if List.isEmpty (findAll selector (state.view state.model)) then
                Ok state

            else
                Err ("Expected no element with " ++ description)
        )


{-| Checks the model, and continues.
-}
ensureModel : (model -> Expectation) -> ProgramTest model msg effect -> ProgramTest model msg effect
ensureModel check_ =
    andThen (\state -> fromExpectation (check_ state.model) state)


{-| Checks the effects since the start (the oldest first), and continues.
-}
ensureEffects : (List effect -> Expectation) -> ProgramTest model msg effect -> ProgramTest model msg effect
ensureEffects check_ =
    andThen (\state -> fromExpectation (check_ (List.reverse state.effects)) state)


fromExpectation : Expectation -> State model msg effect -> Result String (State model msg effect)
fromExpectation expectation state =
    case Test.Runner.getFailureReason expectation of
        Nothing ->
            Ok state

        Just { description } ->
            Err description


describeTree : Node msg -> String
describeTree node =
    flatten [] node []
        |> List.reverse
        |> List.map
            (\found ->
                String.repeat (List.length found.path * 2) " "
                    ++ found.tag
                    ++ (found.id |> Maybe.map (\value -> " #" ++ value) |> Maybe.withDefault "")
                    ++ (if found.text == "" then
                            ""

                        else
                            " " ++ quote found.text
                       )
            )
        |> String.join "\n"



-- FINISHING


{-| Passes unless a step failed.
-}
done : ProgramTest model msg effect -> Expectation
done (ProgramTest state) =
    case state.failure of
        Just failure ->
            Expect.fail failure

        Nothing ->
            Expect.pass


{-| Checks the model.
-}
expectModel : (model -> Expectation) -> ProgramTest model msg effect -> Expectation
expectModel check_ programTest =
    ensureModel check_ programTest |> done


{-| Checks the effects since the start, the oldest first.
-}
expectEffects : (List effect -> Expectation) -> ProgramTest model msg effect -> Expectation
expectEffects check_ programTest =
    ensureEffects check_ programTest |> done


{-| Checks the elements that match.
-}
expectView : Selector -> (List Found -> Expectation) -> ProgramTest model msg effect -> Expectation
expectView selector check_ (ProgramTest state) =
    case state.failure of
        Just failure ->
            Expect.fail failure

        Nothing ->
            check_ (findAll selector (state.view state.model))
