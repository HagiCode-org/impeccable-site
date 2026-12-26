import { readFileSync, readdirSync } from "node:fs"

import { describe, expect, it } from "vite-plus/test"

import { THEME_CLASS_SYNC_SCRIPT } from "../src/lib/theme-class-sync.mjs"

function read(relativePath: string): string {
  return readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8")
}

const starlightCss = read("src/styles/starlight.css")
const landingCss = read("src/styles/entry.css")
const astroConfig = read("astro.config.mjs")
const packageJson = JSON.parse(read("package.json")) as { dependencies: Record<string, string> }
const componentSources = readdirSync(new URL("../src/components/docs/", import.meta.url))
  .filter((name) => name.endsWith(".astro"))
  .map((name) => read(`src/components/docs/${name}`))

const COLOUR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(|\boklab\(/

// Every rule block as [selector, body].
function ruleBlocks(css: string): Array<[string, string]> {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => [match[1].trim(), match[2]])
}

describe("@hagicode/ui theme adoption", () => {
  it("pins @hagicode/ui exactly and imports its theme.css before the site rules", () => {
    expect(packageJson.dependencies["@hagicode/ui"]).toBe("0.19.0")
    expect(packageJson.dependencies.react).toBeUndefined()
    expect(packageJson.dependencies["react-dom"]).toBeUndefined()
    expect(starlightCss.trimStart().startsWith('@import "@hagicode/ui/theme.css";')).toBe(true)
    expect(landingCss.trimStart().startsWith('@import "@hagicode/ui/theme.css";')).toBe(true)
  })

  it("keeps hardcoded colour and shadow values out of the site stylesheets and components", () => {
    expect(COLOUR_LITERAL.test(starlightCss)).toBe(false)
    expect(COLOUR_LITERAL.test(landingCss)).toBe(false)
    for (const source of componentSources) {
      expect(COLOUR_LITERAL.test(source)).toBe(false)
    }
    expect(/box-shadow\s*:/.test(starlightCss)).toBe(false)
    expect(/box-shadow\s*:/.test(landingCss)).toBe(false)
  })

  it("maps every border radius to the theme radius, not a literal length", () => {
    for (const css of [starlightCss, landingCss]) {
      for (const [, body] of ruleBlocks(css)) {
        for (const radius of body.matchAll(/border-radius\s*:\s*([^;]+);/g)) {
          expect(radius[1].trim()).toMatch(/^var\(--radius\)$/)
        }
      }
    }
    expect(starlightCss).toMatch(/--sl-radius-md:\s*var\(--radius\)/)
    expect(starlightCss).toMatch(/--ec-brdRad:\s*calc\(var\(--radius\)/)
  })

  it("sets the brand overrides for light (:root) and dark (:root.dark), scoped to the forest preset", () => {
    for (const token of ["--primary", "--primary-foreground", "--primary-text", "--ring"]) {
      expect(starlightCss, `${token} in forest light`).toMatch(
        new RegExp(`:root\\[data-hagilight-theme="forest"\\][^{]*\\{[^}]*${token}:`),
      )
      expect(starlightCss, `${token} in forest dark`).toMatch(
        new RegExp(`:root\\.dark\\[data-hagilight-theme="forest"\\][^{]*\\{[^}]*${token}:`),
      )
    }
  })

  it("scopes every rule that sets a brand, link, radius or neutral token to the forest preset", () => {
    for (const [selector, body] of ruleBlocks(starlightCss)) {
      if (/--(primary|primary-text|primary-foreground|ring|sl-color-text-accent|sl-radius-[a-z]+|sl-color-(white|gray-[1-7]|bg(-[a-z-]+)?))\s*:/.test(body)) {
        expect(selector, `unscoped token block: ${selector}`).toMatch(/data-hagilight-theme="forest"/)
      }
    }
  })

  it("reads link and accent text from --primary-text in both modes", () => {
    expect(starlightCss).toMatch(/--sl-color-text-accent:\s*var\(--primary-text\)/)
    expect(starlightCss).toMatch(/--primary-text:\s*var\(--sl-color-accent-high\)/)
    expect(landingCss).toMatch(/\.landing-card a \{[^}]*color:\s*var\(--primary-text\)/)
  })

  it("maps Starlight neutrals to theme.css roles above forest's own grey ramp", () => {
    expect(starlightCss).toMatch(/:root:root\[data-hagilight-theme="forest"\]\[data-theme\]\s*\{/)
    expect(starlightCss).toMatch(/--sl-color-gray-5:\s*var\(--border\)/)
    expect(starlightCss).toMatch(/--sl-color-gray-6:\s*var\(--muted\)/)
    expect(starlightCss).toMatch(/--sl-color-gray-7:\s*var\(--card\)/)
    expect(starlightCss).toMatch(/--sl-color-bg:\s*var\(--background\)/)
    expect(starlightCss).toMatch(/--sl-color-bg-inline-code:\s*var\(--card\)/)
    expect(starlightCss).not.toMatch(/--sl-color-black:/)
  })

  it("wires the head script that sets the dark class, and keeps it in sync", () => {
    expect(THEME_CLASS_SYNC_SCRIPT).toMatch(/classList\.toggle\('dark'/)
    expect(THEME_CLASS_SYNC_SCRIPT).toMatch(/MutationObserver/)
    expect(THEME_CLASS_SYNC_SCRIPT).toMatch(/attributeFilter: \['data-theme', 'class'\]/)
    expect(astroConfig).toMatch(/head: \[\{ tag: "script", content: THEME_CLASS_SYNC_SCRIPT \}\]/)
  })
})
