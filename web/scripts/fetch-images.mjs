// Downloads the product photos into public/images the first time you run
// `npm run dev` or `npm run build`. Commit public/images afterwards so the
// site never depends on the design tool's CDN.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'

const CDN = 'https://cdn.magicpatterns.com/patterns/generated-images'
const IMAGES = {
  'tray.jpg': `${CDN}/b9500b4e-dac7-44cf-9aaf-70af730ba42d.jpg`,
  'dozen.jpg': `${CDN}/8c8c81b9-12ca-460d-9b79-28bc754ba667.jpg`,
  'salmon.jpg': 'https://cdn.magicpatterns.com/uploads/asznMnG1f82p2VbSqAuRtW/IMG_7316.jpg',
}

mkdirSync('public/images', { recursive: true })
for (const [name, url] of Object.entries(IMAGES)) {
  const dest = `public/images/${name}`
  if (existsSync(dest)) continue
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Could not download ${url} (${res.status})`)
  writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
  console.log(`Saved ${dest}`)
}
