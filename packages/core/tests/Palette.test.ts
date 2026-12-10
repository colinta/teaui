import {describe, expect, it} from 'vitest'
import {Palette} from '../lib/Palette.js'

describe('Palette', () => {
  it("aliases 'destructive' to 'cancel' (and 'red')", () => {
    expect(Palette.destructive).toBe(Palette.cancel)
    expect(Palette.destructive).toBe(Palette.red)
  })

  describe('ui', () => {
    const p = Palette.primary

    it('uses flat controls by default and raises controls explicitly', () => {
      expect(p.ui().background).toBe(p.flatBackgroundColor)
      expect(p.ui({variant: 'raised'}).background).toBe(p.raisedBackgroundColor)
    })

    it('resolves pressed, focus, hover, and rest in precedence order', () => {
      expect(p.ui({isHover: true}).background).toBe(p.hoverBackgroundColor)
      expect(p.ui({isHover: true, hasFocus: true}).background).toBe(
        p.focusBackgroundColor,
      )
      expect(
        p.ui({
          isHover: true,
          hasFocus: true,
          isPressed: true,
        }).background,
      ).toBe(p.pressedBackgroundColor)
    })

    it('bolds focused controls and ornaments', () => {
      expect(p.ui().bold).toBe(false)
      expect(p.ui({hasFocus: true}).bold).toBe(true)
      expect(p.ui({hasFocus: true, isSelected: true}).bold).toBe(true)
      expect(p.ui({hasFocus: true, isOrnament: true}).bold).toBe(true)
    })

    it('uses explicit placeholder and selection colors', () => {
      expect(
        p.ui({
          variant: 'flat',
          isPlaceholder: true,
        }).foreground,
      ).toBe(p.placeholderTextColor)
      const inactive = p.ui({isSelected: true})
      expect(inactive.foreground).toBe(p.inactiveSelectionTextColor)
      expect(inactive.background).toBe(p.inactiveSelectionBackgroundColor)
      const active = p.ui({isSelected: true, hasFocus: true})
      expect(active.foreground).toBe(p.selectionTextColor)
      expect(active.background).toBe(p.selectionBackgroundColor)
    })
  })

  describe('text', () => {
    const p = Palette.primary

    it('resolves semantic text tones on the passive surface', () => {
      const text = p.text()
      expect(text.foreground).toBe(p.textColor)
      expect(text.background).toBe(p.flatBackgroundColor)
      expect(p.text({tone: 'muted'}).foreground).toBe(p.mutedTextColor)
      expect(p.text({tone: 'placeholder'}).foreground).toBe(
        p.placeholderTextColor,
      )
      expect(p.text({tone: 'accent'}).foreground).toBe(p.accentTextColor)
    })
  })
})
