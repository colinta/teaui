import {loadElm, run} from '@teaui/elm'

const Elm = await loadElm(new URL('./build/main.js', import.meta.url))
await run(Elm.Main, {
  screen: {
    display: {mode: 'inline', height: 'natural'},
  },
  ports(ports) {
    // lap times go to a log file, because stdout is the UI
    ports.lap.subscribe(time => console.info(`lap: ${time}`))
    // reset the stopwatch every minute
    setInterval(() => ports.reset.send(null), 60_000)
  },
})
