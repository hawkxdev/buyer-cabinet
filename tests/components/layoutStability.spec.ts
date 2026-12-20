import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import CabinetHeader from '../../src/components/layout/CabinetHeader.vue'
import { mountWithApp } from '../helpers/mountWithApp'

const ROOT_DIR = resolve(__dirname, '../..')

describe('Layout and navigation stability guards', () => {
  it('stabilizes root scrollbar-gutter in main.css with fallback, muted canvas, and print reset', () => {
    const css = readFileSync(resolve(ROOT_DIR, 'src/assets/css/main.css'), 'utf8')

    expect(css).toMatch(
      /html\s*\{[^}]*overflow-y:\s*scroll;[^}]*background-color:\s*var\(--ui-bg-muted\);[^}]*\}/s
    )
    expect(css).toMatch(
      /@supports\s*\(scrollbar-gutter:\s*stable\)\s*\{\s*html\s*\{[^}]*overflow-y:\s*auto;[^}]*scrollbar-gutter:\s*stable;[^}]*\}\s*\}/s
    )

    const printStart = css.indexOf('@media print')
    expect(printStart).toBeGreaterThan(-1)
    const printBlock = css.slice(printStart)
    expect(printBlock).toMatch(
      /html\s*\{[^}]*overflow-y:\s*visible;[^}]*scrollbar-gutter:\s*auto;[^}]*\}/s
    )
  })

  it('defines scrollBehavior in src/main.ts returning savedPosition or { top: 0 }', () => {
    const mainTs = readFileSync(resolve(ROOT_DIR, 'src/main.ts'), 'utf8')

    expect(mainTs).toMatch(/scrollBehavior\s*\(\s*_to\s*,\s*_from\s*,\s*savedPosition\s*\)/)
    expect(mainTs).toMatch(/if\s*\(\s*savedPosition\s*\)\s*\{\s*return savedPosition\s*\}/s)
    expect(mainTs).toMatch(/return\s*\{\s*top:\s*0\s*\}/)
  })

  it('switches CabinetHeader inline and 2nd-row navigation at md (768px) instead of sm (640px)', async () => {
    const { wrapper } = await mountWithApp(CabinetHeader, {
      initialRoute: '/',
      wrapInUApp: false
    })

    const navs = wrapper.findAll('nav')
    expect(navs).toHaveLength(2)

    const inlineNavClasses = navs[0]?.classes() ?? []
    const secondRowNavClasses = navs[1]?.classes() ?? []

    expect(inlineNavClasses).toContain('hidden')
    expect(inlineNavClasses).toContain('md:flex')
    expect(inlineNavClasses).not.toContain('sm:flex')

    expect(secondRowNavClasses).toContain('md:hidden')
    expect(secondRowNavClasses).not.toContain('sm:hidden')

    wrapper.unmount()
  })
})
