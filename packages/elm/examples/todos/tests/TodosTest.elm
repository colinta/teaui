module TodosTest exposing (suite)

import Expect
import Main exposing (Effect(..), Msg(..))
import TeaUI.Test as T
import Test exposing (Test, describe, test)
import Test.Runner


suite : Test
suite =
    describe "todos"
        [ test "focuses the input at start" <|
            \() ->
                T.start Main.config
                    |> T.expectEffects (Expect.equal [ FocusDraft ])
        , test "adds a todo from the input" <|
            \() ->
                T.start Main.config
                    |> T.fillIn (T.id "draft") "Write tests"
                    |> T.submit (T.id "draft")
                    |> T.ensureHas (T.text "Write tests")
                    |> T.ensureHas (T.text "2 left")
                    |> T.expectModel (.draft >> Expect.equal "")
        , test "measures the list after adding" <|
            \() ->
                T.start Main.config
                    |> T.fillIn (T.id "draft") "More"
                    |> T.submit (T.id "draft")
                    |> T.expectEffects (List.reverse >> List.head >> Expect.equal (Just MeasureList))
        , test "does not add blank todos" <|
            \() ->
                T.start Main.config
                    |> T.fillIn (T.id "draft") "   "
                    |> T.submit (T.id "draft")
                    |> T.expectModel (.todos >> List.length >> Expect.equal 1)
        , test "checking a todo counts it as done, and Clear done removes it" <|
            \() ->
                T.start Main.config
                    |> T.check (T.id "todo-1") True
                    |> T.ensureHas (T.text "0 left")
                    |> T.pressHotKey "C-d"
                    |> T.ensureHasNot (T.text "Try @teaui/elm")
                    |> T.done
        , test "removes a todo" <|
            \() ->
                T.start Main.config
                    |> T.click (T.id "remove-1")
                    |> T.expectModel (.todos >> Expect.equal [])
        , test "shows the measured height" <|
            \() ->
                T.start Main.config
                    |> T.send (Measured (Just { x = 1, y = 5, width = 30, height = 2 }))
                    |> T.ensureHas (T.text "list is 2 rows")
                    |> T.done
        , test "quits" <|
            \() ->
                T.start Main.config
                    |> T.click (T.text "Quit")
                    |> T.expectEffects (List.reverse >> List.head >> Expect.equal (Just Exit))
        , describe "failures"
            [ test "a selector that matches nothing fails" <|
                \() ->
                    T.start Main.config
                        |> T.click (T.id "nope")
                        |> T.done
                        |> Test.Runner.getFailureReason
                        |> Maybe.map .description
                        |> Expect.equal (Just "No element with id nope")
            , test "a missing handler fails" <|
                \() ->
                    T.start Main.config
                        |> T.click (T.id "draft")
                        |> T.done
                        |> Test.Runner.getFailureReason
                        |> Expect.notEqual Nothing
            ]
        ]
