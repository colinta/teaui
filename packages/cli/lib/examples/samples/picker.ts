import {readFileSync} from 'node:fs'

import {captureExample} from './capture.js'
import type {ComponentExample} from './types.js'

const WIDTH = 30
const HEIGHT = 12

export const pickerExample: ComponentExample = {
  name: 'picker',
  availability: 'both',
  description:
    'Choose generic values from an always-visible list, using the keyboard or mouse',
  props: [
    {
      name: 'choices',
      type: '[string, T][]',
      description:
        'Required label/value pairs; T is the value type, matched by strict equality. Labels may span several lines',
      availability: 'both',
    },
    {
      name: 'multiple',
      type: 'boolean',
      description:
        'Defaults to false; true shows checkboxes, Space or a click toggles a choice, and Enter submits every selected value. Choose the mode at construction (Core generic M); do not toggle it in updates',
      availability: 'both',
    },
    {
      name: 'selected',
      type: 'M extends true ? readonly T[] : T | undefined',
      description:
        'Optional initial selection: an array when multiple is true, a scalar otherwise. Single selection shows ◯/⦿ markers once a value is selected',
      availability: 'core',
    },
    {
      name: 'selected',
      type: 'T | readonly T[]',
      description:
        'React: scalar when multiple is false or omitted; array when true. Updates only apply when the value changes, so toggles survive re-renders',
      availability: 'react',
    },
    {
      name: 'onSubmit',
      type: 'M extends true ? (values: T[]) => void : (value: T) => void',
      description:
        'Optional Core callback; Enter or a click submits the choice under the cursor, or Enter submits every selected value in multiple mode',
      availability: 'core',
    },
    {
      name: 'onSubmit',
      type: '((value: T) => void) | ((values: T[]) => void)',
      description:
        'Optional React callback determined by multiple; receives T on Enter or click, or T[] on Enter in multiple mode',
      availability: 'react',
    },
    {
      name: 'filterable',
      type: 'boolean',
      description:
        'Defaults to false; true shows a filter query above the choices. Typing and pasting edit it, Backspace deletes, Escape clears. When false, typing jumps to the choice starting with the typed letters (reset after a 1s pause)',
      availability: 'both',
    },
    {
      name: 'filter',
      type: '(query: string, label: string, value: T) => boolean',
      description:
        'Custom match for filterable pickers; defaults to a case-insensitive substring match on the label',
      availability: 'both',
    },
    {
      name: 'wrapAround',
      type: 'boolean',
      description:
        'Defaults to true; up on the first choice moves to the last, and down on the last moves to the first',
      availability: 'both',
    },
    {
      name: 'isEnabled',
      type: 'boolean',
      description:
        'Defaults to true; when false the picker is drawn dimmed and ignores input. In a Form, it is also disabled while the form is submitting',
      availability: 'both',
    },
    {
      name: 'formName',
      type: 'string',
      description:
        "The name of this input's value in its Form; defaults to '' (not part of the form). A single selection is not reported when nothing is selected; multiple selections are one array FormField",
      availability: 'both',
    },
    {
      name: 'purpose',
      type: 'Palette | Purpose',
      description: 'Semantic palette; the cursor row uses its hover background',
      availability: 'both',
    },
    {
      name: 'width',
      type: 'Dimension',
      description:
        'Naturally the widest label plus the cursor and marker columns',
      availability: 'both',
    },
    {
      name: 'height',
      type: 'Dimension',
      description:
        'Naturally every choice (plus the filter query); a shorter height scrolls and shows a scrollbar',
      availability: 'both',
    },
  ],
  source: {
    core: () => readExampleSource('picker.core.js'),
    react: () => readExampleSource('picker.react.tsx'),
  },
  render: {
    core: () => renderSample('picker.core.js'),
    react: () => renderSample('picker.react.tsx'),
  },
}

function readExampleSource(filename: string): string {
  return readFileSync(
    new URL(`./${filename}`, import.meta.url),
    'utf8',
  ).trimEnd()
}

function renderSample(filename: string): Promise<string> {
  return captureExample(new URL(`./${filename}`, import.meta.url), {
    width: WIDTH,
    height: HEIGHT,
  })
}
