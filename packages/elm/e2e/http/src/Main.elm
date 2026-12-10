module Main exposing (main)

{-| Fetches the URL in its flags with elm/http, under Node (see the
"HTTP" section of the README).
-}

import Http
import Json.Decode as Decode exposing (Value)
import TeaUI


type Model
    = Loading
    | Loaded String
    | Failed


type Msg
    = Got (Result Http.Error String)


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = init
        , update = \(Got result) _ -> ( result |> Result.map Loaded |> Result.withDefault Failed, Cmd.none )
        , view = view
        , subscriptions = \_ -> Sub.none
        }


init : TeaUI.Context -> Value -> ( Model, Cmd Msg )
init _ flags =
    case Decode.decodeValue (Decode.field "url" Decode.string) flags of
        Ok url ->
            ( Loading, Http.get { url = url, expect = Http.expectString Got } )

        Err _ ->
            ( Failed, Cmd.none )


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.text []
        (case model of
            Loading ->
                "loading"

            Loaded body ->
                "got: " ++ body

            Failed ->
                "failed"
        )
