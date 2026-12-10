module Samples.Form exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import TeaUI.Style as Style


type alias Model =
    { email : String
    , terms : Bool
    , status : String
    , errors : List String
    }


type Msg
    = Email String
    | Terms Bool
    | Submit


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init = \_ _ -> ( { email = "ada", terms = False, status = "Not signed up", errors = [] }, Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Email email ->
            ( { model | email = email }, Cmd.none )

        Terms terms ->
            ( { model | terms = terms }, Cmd.none )

        Submit ->
            let
                errors =
                    (if String.contains "@" model.email then
                        []

                     else
                        [ "Email needs an @" ]
                    )
                        ++ (if model.terms then
                                []

                            else
                                [ "Accept the terms" ]
                           )
            in
            ( { model
                | errors = errors
                , status =
                    if List.isEmpty errors then
                        "Signed up: " ++ model.email

                    else
                        model.status
              }
            , Cmd.none
            )


view : Model -> TeaUI.Node Msg
view model =
    -- Validation callbacks must return synchronously in Core. In Elm, keep
    -- validation and the corresponding error display in the model instead.
    TeaUI.form [ Attr.width 32, Attr.height 10, Events.onSubmitForm (\_ -> Submit) ]
        [ TeaUI.box [ Attr.border "none", Attr.padding 1, Attr.isVisible (not (List.isEmpty model.errors)) ]
            [ TeaUI.stackDown [] (List.map (TeaUI.text [ Attr.style (Style.style [ Style.foreground Style.red ]) ]) model.errors) ]
        , TeaUI.label [ Attr.string "for" "email" ] "Email (Enter submits)"
        , TeaUI.input
            [ Attr.formName "email", Attr.value model.email, Events.onInput Email, Attr.multiline "submit" ]
        , TeaUI.checkbox
            [ Attr.formName "terms", Attr.title "Accept terms", Attr.boolValue model.terms, Events.onCheck Terms ]
        , TeaUI.formSubmitButton [ Attr.title "Sign up" ] []
        , TeaUI.text [] model.status
        ]
