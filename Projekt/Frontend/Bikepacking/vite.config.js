import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Ohne `VITE_SITE_URL` gilt die Adresse des Vorschau-Servers, damit kein Build eine erfundene Domain in die Metadaten schreibt. */
const DEFAULT_SITE_URL = 'http://localhost:4173'

/** Nur Routen, die es wirklich gibt, also ohne `/tour/:id` und im Demo-Modus ohne `/user`. */
const routes = (demo) => (demo ? ['/', '/overview'] : ['/', '/overview', '/user'])

/** Muss mit `sizes` am `<img>` in SheetHero.jsx uebereinstimmen, sonst laedt der Browser zweimal. */
const HERO_SIZES = '(min-width: 1920px) 500px, (min-width: 1024px) 28vw, 92vw'

/** Legt `robots.txt` und `sitemap.xml` als echte Dateien an, weil die SPA sonst HTML mit Status 200 dafuer liefert. */
function siteMetadata(siteUrl, demo) {
  const base = siteUrl.replace(/\/+$/, '')
  const ROUTES = routes(demo)

  return {
    name: 'site-metadata',

    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        let out = html.replaceAll('%SITE_URL%', base)

        // Preload fuer das Aufmacherbild, weil es das LCP-Element ist und der Browser es sonst erst nach dem Rendern entdeckt.
        if (ctx.bundle) {
          const heroes = Object.keys(ctx.bundle)
            .filter((f) => /\/HeroIMG1(-\d+)?-[\w-]+\.webp$/.test('/' + f))
            .map((f) => {
              const m = f.match(/HeroIMG1-(\d+)-/)
              return { file: f, width: m ? Number(m[1]) : 2222 }
            })
            .sort((a, b) => a.width - b.width)

          if (heroes.length) {
            const srcset = heroes.map((h) => `/${h.file} ${h.width}w`).join(', ')
            const smallest = heroes[0].file
            out = out.replace(
              '</head>',
              `  <link rel="preload" as="image" fetchpriority="high" href="/${smallest}" imagesrcset="${srcset}" imagesizes="${HERO_SIZES}" />\n  </head>`
            )
          }
        }

        return out
      }
    },

    generateBundle() {
      const today = new Date().toISOString().split('T')[0]

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: [
          'User-agent: *',
          'Allow: /',
          '',
          `Sitemap: ${base}/sitemap.xml`,
          ''
        ].join('\n')
      })

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...ROUTES.map((route) =>
            [
              '  <url>',
              `    <loc>${base}${route}</loc>`,
              `    <lastmod>${today}</lastmod>`,
              '  </url>'
            ].join('\n')
          ),
          '</urlset>',
          ''
        ].join('\n')
      })
    }
  }
}

export default defineConfig(({ mode }) => {
  // '.' statt process.cwd(), damit die Datei frei von Node-Globals bleibt.
  const env = loadEnv(mode, '.', '')
  const siteUrl = env.VITE_SITE_URL || DEFAULT_SITE_URL

  return {
    plugins: [react(), tailwindcss(), siteMetadata(siteUrl, env.VITE_DEMO === 'true')]
  }
})
