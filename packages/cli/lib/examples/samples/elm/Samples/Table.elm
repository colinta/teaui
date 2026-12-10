module Samples.Table exposing (main)

import Json.Encode as Encode
import TeaUI
import TeaUI.Attr as Attr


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
    TeaUI.stackDown [ Attr.width 42, Attr.height 18 ]
        [ TeaUI.text [] "Text cells: quantity ascending"
        , TeaUI.table
            [ Attr.width 42
            , Attr.height 5
            , Attr.rows stock
            , Attr.json "columns" columns
            , Attr.sortKey "quantity"
            , Attr.sortDirection "asc"
            , Attr.selectedIndex 1
            , Attr.showRowNumbers True
            ]
        , TeaUI.text [] "Text cells: name descending + selection"
        , TeaUI.table
            [ Attr.width 42
            , Attr.height 5
            , Attr.rows stock
            , Attr.json "columns" columns
            , Attr.sortKey "name"
            , Attr.sortDirection "desc"
            , Attr.selectedIndex 1
            , Attr.isSelectable True
            , Attr.showSelected True
            ]
        , TeaUI.text [] "Custom rows: input order"
        , TeaUI.stackDown [ Attr.width 42, Attr.height 5 ]
            [ TeaUI.table
                [ Attr.rows summaries
                , Attr.json "columns"
                    (Encode.list identity [ Encode.object [ ( "key", Encode.string "name" ), ( "title", Encode.string "Stock summary" ), ( "width", Encode.string "auto" ) ] ])
                , Attr.selectedIndex 2
                , Attr.showRowNumbers True
                ]
            ]
        ]


stock : List (List ( String, String ))
stock =
    [ [ ( "name", "Cherries" ), ( "quantity", "30" ), ( "status", "Ready" ) ]
    , [ ( "name", "Apples" ), ( "quantity", "10" ), ( "status", "Packed" ) ]
    , [ ( "name", "Bananas" ), ( "quantity", "2" ), ( "status", "Ready" ) ]
    ]


columns : Encode.Value
columns =
    Encode.list identity
        [ Encode.object [ ( "key", Encode.string "name" ), ( "title", Encode.string "Name" ), ( "width", Encode.string "auto" ), ( "sortable", Encode.bool True ) ]
        , Encode.object [ ( "key", Encode.string "quantity" ), ( "title", Encode.string "Qty " ), ( "width", Encode.int 8 ), ( "align", Encode.string "right" ), ( "sortable", Encode.bool True ) ]
        , Encode.object [ ( "key", Encode.string "status" ), ( "title", Encode.string "Status" ), ( "width", Encode.string "30%" ), ( "align", Encode.string "center" ) ]
        ]



-- The Elm adapter accepts formatted cells rather than a renderItem function.
-- A single text column reproduces the React sample's custom Text rows.


summaries : List (List ( String, String ))
summaries =
    [ [ ( "name", "1: Cherries (30 units)" ) ]
    , [ ( "name", "2: Apples (10 units)" ) ]
    , [ ( "name", "3: Bananas (2 units)" ) ]
    ]
