module Samples.ScrollableList exposing (main)

import TeaUI
import TeaUI.Attr as Attr


type alias Task =
    { name : String, active : Bool, detail : String }


tasks : List Task
tasks =
    [ Task "Draft" True "Write the proposal"
    , Task "Archive" False "Store old notes"
    , Task "Review" True "Collect feedback"
    , Task "Build" True "Implement the plan"
    , Task "Pause" False "Wait for approval"
    , Task "Test" True "Check the result"
    , Task "Ship" True "Publish the release"
    , Task "Follow up" True "Gather lessons"
    ]


main : TeaUI.Program () Never
main =
    TeaUI.program
        { init = \_ _ -> ( (), Cmd.none )
        , update = \_ model -> ( model, Cmd.none )
        , view = \_ -> view
        , subscriptions = \_ -> Sub.none
        }


view : TeaUI.Node Never
view =
    let
        activeTasks =
            List.filter .active tasks
    in
    TeaUI.stackDown [ Attr.width 36, Attr.height 13 ]
        [ TeaUI.text [] "Active tasks: filtered row indices"
        , TeaUI.scrollableList [ Attr.width 36, Attr.height 4 ]
            (List.indexedMap (\index task -> TeaUI.text [] (String.fromInt (index + 1) ++ ". " ++ task.name)) activeTasks)
        , TeaUI.text [] "Details: two lines per JSX row"
        , TeaUI.scrollableList [ Attr.width 36, Attr.height 4 ]
            (List.map (\task -> TeaUI.text [ Attr.wrap False ] (task.name ++ "\n  " ++ task.detail)) activeTasks)
        , TeaUI.text [] "Events: JSX string items"
        , TeaUI.scrollableList [ Attr.width 36, Attr.height 2 ]
            (List.map (TeaUI.text []) [ "Queued", "Started", "Reviewed", "Tested", "Published" ])
        ]
