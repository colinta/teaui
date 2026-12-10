module TeaUI.Internal.Node exposing
    ( Attribute(..)
    , Element
    , Node(..)
    , element
    , mapAttribute
    , mapNode
    )

{-| The tree that a view returns. Not part of the public API: build nodes
with `TeaUI` and attributes with `TeaUI.Attr` and `TeaUI.Events`.
-}

import Json.Decode exposing (Decoder)
import Json.Encode exposing (Value)


type Node msg
    = Node (Element msg)


type alias Element msg =
    { tag : String
    , key : Maybe String
    , id : Maybe String
    , props : List ( String, Value )
    , handlers : List ( String, Decoder msg )
    , children : List (Node msg)
    }


type Attribute msg
    = Prop String Value
    | Handler String (Decoder msg)
    | Key String
    | Id String
    | Batch (List (Attribute msg))


{-| Builds an element from attributes. Later attributes win: a prop or
handler set twice keeps the last value.
-}
element : String -> List (Attribute msg) -> List (Node msg) -> Node msg
element tag attributes children =
    let
        empty : Element msg
        empty =
            { tag = tag
            , key = Nothing
            , id = Nothing
            , props = []
            , handlers = []
            , children = children
            }
    in
    Node (List.foldl addAttribute empty attributes |> finish)


addAttribute : Attribute msg -> Element msg -> Element msg
addAttribute attribute el =
    case attribute of
        Prop name value ->
            { el | props = ( name, value ) :: List.filter (\( other, _ ) -> other /= name) el.props }

        Handler name decoder ->
            { el | handlers = ( name, decoder ) :: List.filter (\( other, _ ) -> other /= name) el.handlers }

        Key key ->
            { el | key = Just key }

        Id id ->
            { el | id = Just id }

        Batch attributes ->
            List.foldl addAttribute el attributes


finish : Element msg -> Element msg
finish el =
    { el | props = List.reverse el.props, handlers = List.reverse el.handlers }


mapNode : (a -> b) -> Node a -> Node b
mapNode f (Node el) =
    Node
        { tag = el.tag
        , key = el.key
        , id = el.id
        , props = el.props
        , handlers = List.map (Tuple.mapSecond (Json.Decode.map f)) el.handlers
        , children = List.map (mapNode f) el.children
        }


mapAttribute : (a -> b) -> Attribute a -> Attribute b
mapAttribute f attribute =
    case attribute of
        Prop name value ->
            Prop name value

        Handler name decoder ->
            Handler name (Json.Decode.map f decoder)

        Key key ->
            Key key

        Id id ->
            Id id

        Batch attributes ->
            Batch (List.map (mapAttribute f) attributes)
