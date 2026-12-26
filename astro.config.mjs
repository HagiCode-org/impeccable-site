import { fileURLToPath } from "node:url"

import sitemap from "@astrojs/sitemap"
import { hagilight as hagilightDiscovery } from "@hagicode/hagilight/integration"
import { defineConfig } from "astro/config"
import starlight from "@astrojs/starlight"
import hagilight from "@hagicode/hagilight-starlight"

import { getStarlightLocales, getStarlightSidebar } from "./src/lib/starlight/config.ts"
import { THEME_CLASS_SYNC_SCRIPT } from "./src/lib/theme-class-sync.mjs"

export default defineConfig({
  site: "https://impeccable.hagicode.com",
  output: "static",
  trailingSlash: "always",
  integrations: [
    starlight({
      // hagilight-starlight 0.25.0 no longer injects a default logo; keep the HagiCode icon explicitly.
      logo: { src: "@hagicode/hagilight-core/logo.png", alt: "HagiCode" },
      title: "Impeccable Commands",
      description: "Localized command documentation for the impeccable workflow.",
      defaultLocale: "root",
      locales: getStarlightLocales(),
      sidebar: getStarlightSidebar(),
      customCss: ["./src/styles/starlight.css"],
      // Sets the `dark` class on <html> for @hagicode/ui tokens; runs before the stylesheets load.
      head: [{ tag: "script", content: THEME_CLASS_SYNC_SCRIPT }],
      social: [{ icon: "github", label: "Upstream source", href: "https://github.com/pbakaus/impeccable" }],
      components: {
        MarkdownContent: "./src/components/docs/CommandMarkdownContent.astro",
      },
      plugins: [
        hagilight({
          links: {
            siteId: "impeccable-site",
            siteUrl: "https://impeccable.hagicode.com/",
          },
          seo: {
            title: "Impeccable Commands",
          },
          contentComponents: {
            markdownContent: false,
          },
        }),
      ],
    }),
    sitemap(),
    hagilightDiscovery(),
  ],
  vite: {
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  },
})
