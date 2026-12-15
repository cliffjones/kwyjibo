import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import packageJson from './package.json' with { type: 'json' }
import { generateMetadataMap } from './scripts/generate-metadata-map.mjs'

const base = new URL(packageJson.homepage).pathname.replace(/\/?$/, '/')

const offlineAppShell = {
  name: 'offline-app-shell',
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      const assets = Object.keys(bundle).filter((name) => name.startsWith('assets/')).sort()
      const publicFiles = ['manifest.webmanifest', 'favicon.svg', 'favicon.ico',
        'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']
      const files = ['index.html', ...assets, ...publicFiles]
      const source = readFileSync(new URL('./src/service-worker.js', import.meta.url), 'utf8')
      const hash = createHash('sha256')
        .update(JSON.stringify(files))
        .update(bundle['index.html'].source)
        .update(source)
      for (const file of publicFiles) {
        hash.update(readFileSync(new URL(`./public/${file}`, import.meta.url)))
      }
      const version = hash.digest('hex').slice(0, 16)
      const worker = source
        .replace('__APP_SHELL_FILES__', JSON.stringify(files))
        .replace('__APP_SHELL_VERSION__', JSON.stringify(version))
      this.emitFile({ type: 'asset', fileName: 'service-worker.js', source: worker })
    }
  }
}

const socialMetadata = {
  name: 'social-metadata',
  async generateBundle() {
    const metadata = await generateMetadataMap(
      fileURLToPath(new URL('./public/data', import.meta.url)),
      fileURLToPath(new URL('./private/data', import.meta.url)),
    )
    this.emitFile({
      type: 'asset',
      fileName: 'metadata-map.json',
      source: JSON.stringify(metadata),
    })
  }
}

const apacheSpaFallback = {
  name: 'apache-spa-fallback',
  generateBundle() {
    const envPath = fileURLToPath(new URL('./private/env.txt', import.meta.url))
    let extraLine = ''
    if (existsSync(envPath)) {
      extraLine = readFileSync(envPath, 'utf8').replace(/\r?\n$/, '')
      if (!extraLine || /[\r\n]/.test(extraLine)) {
        this.error('private/env.txt must contain exactly one non-empty line.')
      }
    }
    this.emitFile({
      type: 'asset',
      fileName: '.htaccess',
      source: [
        'Options -Indexes',
        'DirectoryIndex index.html',
        'RewriteEngine On',
        'RewriteBase /',
        'RewriteCond %{HTTP_HOST} !^kwyj\\.app$ [NC,OR]',
        'RewriteCond %{HTTPS} !=on',
        'RewriteRule ^(.*)$ https://kwyj.app/$1 [R=301,L,NE]',
        'RewriteRule ^data/?$ index.html [L]',
        'RewriteRule ^data/(?:.*/)?\\..* - [F,L]',
        'RewriteCond %{REQUEST_FILENAME} -f',
        'RewriteRule ^data/(?:[^/.]+/)?[^/.]+\\.k$ - [L]',
        'RewriteRule ^data/(?:[^/.]+/)?[^/.]+\\.k$ - [R=204,L]',
        'RewriteRule ^data/ - [F,L]',
        'RewriteCond %{REQUEST_FILENAME} -f',
        'RewriteRule ^ - [L]',
        'RewriteRule ^ metadata.php [L]',
        ...(extraLine ? [extraLine] : [])
      ].join('\n')
    })
  }
}

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), apacheSpaFallback, socialMetadata, offlineAppShell],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './test/setup.ts',
    include: ['src/**/*.test.ts?(x)'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.tsx'],
      exclude: ['src/**/*.test.tsx', 'src/main.tsx']
    }
  }
})
