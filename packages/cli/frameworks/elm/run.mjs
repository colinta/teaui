import {loadElm, run} from '@teaui/elm'

const Elm = await loadElm(new URL('./build/main.js', import.meta.url))
await run(Elm.Main, {flags: {name: '{{name}}'}})
