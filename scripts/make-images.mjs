// 검색·링크 미리보기용 이미지 만들기: public/og-image.png (1200x630), 앱 아이콘들
// 실행: node scripts/make-images.mjs  (playwright 필요. 이 레포엔 없어서 옆 레포 것을 빌려 씀)
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pwPath = process.env.PLAYWRIGHT ?? path.resolve(root, '../002_goods-radar/node_modules/playwright/index.js')
const { default: pw } = await import(pathToFileURL(pwPath).href)

const dataUrl = (f) => 'data:image/png;base64,' + readFileSync(path.join(root, 'public/emoji', f)).toString('base64')
const svg = readFileSync(path.join(root, 'public/favicon.svg'), 'utf8')
const font = `<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />`

const og = `<!doctype html><html><head><meta charset="utf-8">${font}<style>
  body{margin:0;width:1200px;height:630px;background:#1f2a44;font-family:'Pretendard Variable',sans-serif;color:#fff;display:flex;align-items:center;padding:0 90px;box-sizing:border-box;gap:40px}
  .t{flex:1} .k{color:#ffd34d;font-weight:800;font-size:44px;margin:0}
  h1{font-size:88px;font-weight:900;margin:14px 0 18px;letter-spacing:-2px}
  p{font-size:34px;color:#c9d2e6;margin:0;line-height:1.45}
  .e{display:grid;gap:24px} .e img{width:170px;height:170px}
</style></head><body><div class="t"><p class="k">영끌판독기</p><h1>내 집, 얼마면 돼?</h1>
<p>대출은 얼마나 나오고, 얼마까지 갚을 수 있을까?<br>저 집 사려면 나는 몇 년 걸릴까?</p></div>
<div class="e"><img src="${dataUrl('abacus.png')}"><img src="${dataUrl('melting.png')}"></div></body></html>`

const b = await pw.chromium.launch()
const shot = async (html, w, h, out) => {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.setContent(html, { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: path.join(root, 'public', out) })
  await p.close()
}
await shot(og, 1200, 630, 'og-image.png')
const icon = (s, pad = 0) => `<html><body style="margin:0;background:#1f2a44"><div style="width:${s}px;height:${s}px;padding:${pad}px;box-sizing:border-box">${svg.replace('<svg ', `<svg width="${s - pad * 2}" height="${s - pad * 2}" `)}</div></body></html>`
for (const [s, f] of [[180, 'apple-touch-icon.png'], [192, 'icon-192.png'], [512, 'icon-512.png'], [32, 'favicon-32.png']]) await shot(icon(s), s, s, f)
await b.close()
console.log('done')
