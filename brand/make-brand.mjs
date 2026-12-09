// Generates Owlbrake brand files: SVG mark + wordmark lockups, and PNG exports.
// Usage: node make-brand.mjs <fontsDir> <outDir>
import fs from 'node:fs'
import path from 'node:path'
import opentype from 'opentype.js'
import sharp from 'sharp'

const [fontsDir, outDir] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const C = { bg: '#0E1116', card: '#171B22', text: '#E9E7E2', fog: '#8B9099', calm: '#3FBF9B', amber: '#E8A33D' }
const fraunces = opentype.parse(fs.readFileSync(path.join(fontsDir, 'fraunces/600SemiBold/Fraunces_600SemiBold.ttf')).buffer)
const inter = opentype.parse(fs.readFileSync(path.join(fontsDir, 'inter/500Medium/Inter_500Medium.ttf')).buffer)

// The owl mark, drawn in a 1024 box (same geometry as the app icon).
// Content spans roughly x 252..772, y 278..736.
const mark = `
  <g fill="none" stroke="${C.calm}" stroke-linecap="round">
    <path d="M312 298 L392 332" stroke-width="40"/>
    <path d="M712 298 L632 332" stroke-width="40"/>
    <circle cx="392" cy="452" r="118" stroke-width="44"/>
    <circle cx="632" cy="452" r="118" stroke-width="44"/>
  </g>
  <circle cx="392" cy="452" r="34" fill="${C.text}"/>
  <circle cx="632" cy="452" r="34" fill="${C.text}"/>
  <path d="M482 560 L542 560 L512 618 Z" fill="${C.amber}"/>
  <rect x="316" y="688" width="392" height="48" rx="24" fill="${C.amber}"/>`
const MARK_BOX = { x: 230, y: 256, w: 564, h: 502 } // tight crop with a little air

/** Text as outlined paths, returns { d, width } at the given size with baseline at y=0. */
function outline(font, text, size, letterSpacing = 0) {
  let x = 0
  const parts = []
  for (const g of [...text].map((ch) => font.charToGlyph(ch))) {
    parts.push(g.getPath(x, 0, size).toPathData(2))
    x += (g.advanceWidth / font.unitsPerEm) * size + letterSpacing
  }
  return { d: parts.join(' '), width: x - letterSpacing }
}

function wordmark(size) {
  const owl = outline(fraunces, 'Owl', size, -size * 0.01)
  const brake = outline(fraunces, 'brake', size, -size * 0.01)
  const gap = -size * 0.01
  return {
    svg: `<path d="${owl.d}" fill="${C.text}"/><g transform="translate(${owl.width + gap} 0)"><path d="${brake.d}" fill="${C.amber}"/></g>`,
    width: owl.width + gap + brake.width,
    capHeight: size * 0.7,
  }
}

const svgDoc = (w, h, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${body}</svg>\n`

/** Mark scaled to height h, placed at (x, y). */
const placeMark = (x, y, h) => {
  const s = h / MARK_BOX.h
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(${-MARK_BOX.x} ${-MARK_BOX.y})">${mark}</g>`
}

/** Horizontal lockup: mark + wordmark, returns body + size. */
function lockup(markH) {
  const size = markH * 0.62
  const wm = wordmark(size)
  const gap = markH * 0.28
  const markW = (MARK_BOX.w / MARK_BOX.h) * markH
  const baseline = markH * 0.5 + wm.capHeight * 0.5
  const body = placeMark(0, 0, markH) + `<g transform="translate(${markW + gap} ${baseline})">${wm.svg}</g>`
  return { body, w: markW + gap + wm.width, h: markH }
}

const files = {}

// 1. Mark alone (transparent) and app-icon tile.
files['owlbrake-mark.svg'] = svgDoc(MARK_BOX.w, MARK_BOX.h, placeMark(0, 0, MARK_BOX.h))
files['owlbrake-icon.svg'] = svgDoc(1024, 1024, `<rect width="1024" height="1024" rx="224" fill="${C.bg}"/>${mark}`)

// 2. Horizontal logo (transparent, for dark backgrounds) + on-dark tile.
{
  const L = lockup(200)
  const pad = 40
  files['owlbrake-logo.svg'] = svgDoc(Math.ceil(L.w + pad * 2), L.h + pad * 2, `<g transform="translate(${pad} ${pad})">${L.body}</g>`)
  files['owlbrake-logo-dark.svg'] = svgDoc(Math.ceil(L.w + pad * 2), L.h + pad * 2, `<g transform="translate(${pad} ${pad})">${L.body}</g>`, C.bg)
}

// 3. Banners with tagline: X header (1500x500) and README header (1280x400).
function banner(W, H, markH, tag) {
  const L = lockup(markH)
  const tagSize = markH * 0.2
  const t = outline(inter, tag, tagSize, tagSize * 0.01)
  const totalH = L.h + tagSize * 2.2
  const x0 = (W - L.w) / 2
  const y0 = (H - totalH) / 2
  // soft glow behind the mark
  const markCx = x0 + ((MARK_BOX.w / MARK_BOX.h) * markH) / 2
  const glow = `<defs><radialGradient id="g" cx="${markCx}" cy="${y0 + markH / 2}" r="${markH * 1.6}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.calm}" stop-opacity="0.16"/><stop offset="1" stop-color="${C.calm}" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>`
  const body =
    glow +
    `<g transform="translate(${x0} ${y0})">${L.body}</g>` +
    `<g transform="translate(${(W - t.width) / 2} ${y0 + L.h + tagSize * 1.9})"><path d="${t.d}" fill="${C.fog}"/></g>`
  return svgDoc(W, H, body, C.bg)
}
const TAG = 'A calm coach for your 2am trades'
files['owlbrake-x-header.svg'] = banner(1500, 500, 150, TAG)
files['owlbrake-readme-header.svg'] = banner(1280, 400, 120, TAG)

// 4. Square avatar for X / Superteam profile.
files['owlbrake-avatar.svg'] = svgDoc(1024, 1024, mark, C.bg)

for (const [name, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, name), svg)
}

// PNG exports.
const png = async (svgName, out, width) =>
  sharp(Buffer.from(files[svgName]), { density: 300 }).resize({ width }).png().toFile(path.join(outDir, out))
await png('owlbrake-logo.svg', 'owlbrake-logo.png', 1600)
await png('owlbrake-logo-dark.svg', 'owlbrake-logo-dark.png', 1600)
await png('owlbrake-x-header.svg', 'owlbrake-x-header.png', 1500)
await png('owlbrake-readme-header.svg', 'owlbrake-readme-header.png', 1280)
await png('owlbrake-avatar.svg', 'owlbrake-avatar.png', 800)
await png('owlbrake-icon.svg', 'owlbrake-icon.png', 1024)
console.log('wrote', fs.readdirSync(outDir).join(', '))
