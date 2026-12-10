#!/usr/bin/env node

import {Command} from 'commander'
import {create} from './index.js'
import {expandCommandAbbreviation} from './commandAbbreviation.js'
import type {CliFramework} from './examples.js'

interface ExampleOptions {
  react?: boolean
  core?: boolean
  elm?: boolean
}

const program = new Command()

program
  .name('teaui')
  .description('CLI for creating TeaUI applications')
  .version('1.2.1')

program
  .command('example')
  .description('Show TeaUI component examples')
  .argument('[name]', 'Example name or unique abbreviation')
  .option('--react', 'Show the @teaui/react example (default)')
  .option('--core', 'Show the @teaui/core example')
  .option('--elm', 'Show the @teaui/elm example')
  .action(async (name: string | undefined, options: ExampleOptions) => {
    try {
      const framework = exampleFramework(options)
      const {listExamples, showExample} = await import('./examples.js')
      process.stdout.write(
        name
          ? await showExample(name, framework)
          : listExamples(
              options.react || options.core || options.elm
                ? framework
                : undefined,
            ),
      )
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
    }
  })

program
  .command('create')
  .description('Create a new TeaUI application')
  .argument('<name>', 'Name of the application')
  .requiredOption(
    '-f, --framework <framework> (none, react, elm)',
    'Framework to use',
    value => {
      if (!['react', 'none', 'elm'].includes(value)) {
        throw new Error(
          `Invalid framework: ${value}. Must be one of: react, none, elm`,
        )
      }
      return value
    },
  )
  .action(async (name: string, options: {framework: string}) => {
    try {
      await create(name, options)
    } catch (error) {
      console.error(`Error creating application: ${error}`)
      process.exit(1)
    }
  })

expandCommandAbbreviation(
  process.argv,
  program.commands.map(command => command.name()),
)
program.parse()

function exampleFramework(options: ExampleOptions): CliFramework {
  const chosen = (['react', 'core', 'elm'] as const).filter(
    framework => options[framework],
  )
  if (chosen.length > 1) {
    throw new Error(`Choose one of ${chosen.map(f => `--${f}`).join(', ')}.`)
  }
  return chosen[0] ?? 'react'
}
