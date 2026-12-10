module Samples.Input exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events
import TeaUI.Style as Style


type alias Model =
    { name : String
    , status : String
    , note : String
    , wrapped : String
    , multiline : String
    , font : String
    , styled : String
    , password : String
    }


type Msg
    = Name String
    | Submitted String
    | Note String
    | Wrapped String
    | Multiline String
    | Font String
    | Styled String
    | Password String


main : TeaUI.Program Model Msg
main =
    TeaUI.program
        { init =
            \_ _ ->
                ( { name = "TeaUI"
                  , status = "Ready"
                  , note = ""
                  , wrapped = "Wrapping keeps this one logical line."
                  , multiline = "first line\nsecond line"
                  , font = "TeaUI 123"
                  , styled = "Styled text"
                  , password = "hunter2"
                  }
                , Cmd.none
                )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Name value ->
            ( { model | name = value, status = "Editing: " ++ value }, Cmd.none )

        Submitted value ->
            ( { model | status = "Submitted: " ++ value }, Cmd.none )

        Note value ->
            ( { model | note = value }, Cmd.none )

        Wrapped value ->
            ( { model | wrapped = value }, Cmd.none )

        Multiline value ->
            ( { model | multiline = value }, Cmd.none )

        Font value ->
            ( { model | font = value }, Cmd.none )

        Styled value ->
            ( { model | styled = value }, Cmd.none )

        Password value ->
            ( { model | password = value }, Cmd.none )


view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stackDown [ Attr.width 36, Attr.height 21 ]
        [ TeaUI.text [] "Name (Enter submits)"
        , TeaUI.input
            [ Attr.value model.name
            , Attr.height 1
            , Attr.multiline "submit"
            , Events.onInput Name
            , Events.onSubmit Submitted
            ]
        , TeaUI.text [] model.status
        , TeaUI.text [] "Empty placeholder"
        , TeaUI.input [ Attr.value model.note, Attr.placeholder "Type a note...", Events.onInput Note, Attr.height 1 ]
        , TeaUI.text [] "Wrapped single line"
        , TeaUI.input [ Attr.value model.wrapped, Events.onInput Wrapped, Attr.wrap True, Attr.width 24, Attr.height 2 ]
        , TeaUI.text [] "Mixed (Shift+Enter adds a line)"
        , TeaUI.input [ Attr.value model.multiline, Events.onInput Multiline, Attr.multiline "mixed", Attr.wrap True, Attr.height 3 ]
        , TeaUI.text [] "Unicode font"
        , TeaUI.input [ Attr.value model.font, Events.onInput Font, Attr.font "double-struck", Attr.height 1 ]
        , TeaUI.text [] "ANSI format (value unchanged)"
        , TeaUI.input
            [ Attr.value model.styled
            , Events.onInput Styled
            , Attr.formatStyle (Style.style [ Style.bold, Style.foreground Style.cyan ])
            , Attr.height 1
            ]
        , TeaUI.text [] "Secret (password)"
        , TeaUI.input [ Attr.value model.password, Events.onInput Password, Attr.secret True, Attr.height 1 ]
        , TeaUI.text [] "Disabled"
        , TeaUI.input [ Attr.value "Not editable", Attr.isEnabled False, Attr.height 1 ]
        ]
