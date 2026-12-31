// Golden hour: water widget for Scriptable (iPhone, iPad).
// Run it once in Scriptable to connect it. Your GitHub token is kept in the iOS Keychain, never in this file.
const FILE = 'golden-hour.json', KEY = 'golden-hour-water'
const fm = FileManager.local(), STORE = fm.joinPath(fm.documentsDirectory(), 'golden-water.json')
const C = { ink: new Color('#fff7ea'), soft: new Color('#c9c4ee'), sun: new Color('#ffc757'), water: new Color('#6fb7ff'), deep: new Color('#4f8df0') }

// the planner's day ends at 4 am
const day = (back = 0) => { const n = new Date(Date.now() - 4 * 36e5), d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - back, 12), p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` }
const ml = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',')

// ---- what this device remembers: the last numbers seen, and drinks not sent yet ----
const load = () => { try { return { days: {}, goal: 2000, cup: 250, pending: [], ...JSON.parse(fm.readString(STORE)) } } catch { return { days: {}, goal: 2000, cup: 250, pending: [] } } }
const keep = s => fm.writeString(STORE, JSON.stringify(s))
const total = (s, d = day()) => Math.max(0, (s.days[d] || 0) + s.pending.filter(p => p.d === d).reduce((a, p) => a + p.ml, 0))

// ---- GitHub ----
const conf = () => Keychain.contains(KEY) ? JSON.parse(Keychain.get(KEY)) : null
async function gh(c, path, method = 'GET', body) {
  const r = new Request('https://api.github.com/repos/' + c.repo + path + (method === 'GET' ? '?t=' + Date.now() : ''))
  r.method = method; r.timeoutInterval = 12
  r.headers = { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }
  if (body) r.body = JSON.stringify(body)
  let j; try { j = await r.loadJSON() } catch (e) { if (!r.response || !r.response.statusCode) throw new Error('No connection.'); j = {} }
  return { status: r.response.statusCode, j }
}
const why = n => n === 401 ? 'GitHub didn’t accept that token.' : n === 403 ? 'That token can’t write to the repository.' : n === 404 ? 'No repository by that name for this token.' : 'GitHub answered with an error (' + n + ').'
const text = b => Data.fromBase64String(b.replace(/\s/g, '')).toRawString()

async function sync(c) {
  for (let i = 0; i < 4; i++) {
    const r = await gh(c, '/contents/' + FILE); let all = { _t: {} }, sha
    if (r.status === 200) {
      sha = r.j.sha; let b = r.j
      if (b.encoding !== 'base64') { const x = await gh(c, '/git/blobs/' + sha); if (x.status !== 200) throw new Error(why(x.status)); b = x.j }
      all = JSON.parse(text(b.content))
    } else if (r.status !== 404) throw new Error(why(r.status))
    else { const x = await gh(c, ''); if (x.status !== 200) throw new Error(why(x.status)); if (!x.j.private) throw new Error('That repository is public. Use the private one.') }
    const sent = load().pending, water = all.water = all.water || {}; all._t = all._t || {}
    let changed = false
    for (const p of sent) {
      // this script only ever writes its own tally, so it can't undo a drink logged elsewhere; ids stop a retry counting twice
      const id = p.d + '_w', w = water[id] || { d: p.d, n: 0, ids: [] }; if ((w.ids || []).includes(p.id)) continue
      water[id] = { ...w, n: w.n + p.ml, ids: [...(w.ids || []), p.id].slice(-20) }; all._t['water/' + id] = Math.max(Date.now(), (all._t['water/' + id] || 0) + 1); changed = true
    }
    if (changed) {
      const w = await gh(c, '/contents/' + FILE, 'PUT', { message: 'Log water', content: Data.fromString(JSON.stringify(all)).toBase64String(), sha })
      if (w.status === 409 || w.status === 422) continue
      if (w.status !== 200 && w.status !== 201) throw new Error(why(w.status))
    }
    const s = load(), done = new Set(sent.map(p => p.id)), set = (all.meta || {}).water || {}, days = {}
    for (const w of Object.values(water)) days[w.d] = (days[w.d] || 0) + (w.n || 0)
    s.days = Object.fromEntries(Object.entries(days).sort().slice(-14)); s.goal = set.goal || 2000; s.cup = set.cup || 250; s.pending = s.pending.filter(p => !done.has(p.id)); keep(s); return s
  }
  throw new Error('Another device is saving. It will go up next time.')
}
const pour = n => { const s = load(); s.pending.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), d: day(), ml: n }); keep(s) }

// ---- pictures ----
const ctx = (w, h) => { const c = new DrawContext(); c.size = new Size(w, h); c.opaque = false; c.respectScreenScale = true; return c }
function glass(f, w, h) {
  const c = ctx(w, h), t = 4, b = h - 4, l = y => 4 + (y - t) / (b - t) * w * .13, r = y => w - l(y), full = Math.min(1, f)
  const body = new Path(); body.move(new Point(l(t), t)); body.addLine(new Point(l(b), b)); body.addLine(new Point(r(b), b)); body.addLine(new Point(r(t), t)); body.closeSubpath()
  c.addPath(body); c.setFillColor(new Color('#ffffff', .1)); c.fillPath()
  if (full > 0) {
    const y = b - (b - t - 8) * full, k = h * .035, m = w / 2
    const wave = (o, col) => { const p = new Path(); p.move(new Point(l(y), y)); p.addCurve(new Point(r(y), y), new Point(m * .8, y - k * o), new Point(m * 1.2, y + k * o)); p.addLine(new Point(r(b), b)); p.addLine(new Point(l(b), b)); p.closeSubpath(); c.addPath(p); c.setFillColor(col); c.fillPath() }
    wave(-3, new Color('#9fd3ff', .6)); wave(3, C.water)
  }
  const e = new Path(); e.move(new Point(l(t), t)); e.addLine(new Point(l(b), b)); e.addLine(new Point(r(b), b)); e.addLine(new Point(r(t), t))
  c.addPath(e); c.setStrokeColor(new Color('#e6f2ff', .85)); c.setLineWidth(3); c.strokePath()
  return c.getImage()
}
function week(s, w, h) {
  const c = ctx(w, h), g = 5, bw = (w - g * 6) / 7
  for (let i = 0; i < 7; i++) { const f = Math.min(1, total(s, day(6 - i)) / s.goal), x = i * (bw + g), bar = (hh, col) => { const p = new Path(); p.addRoundedRect(new Rect(x, h - hh, bw, hh), 3, 3); c.addPath(p); c.setFillColor(col); c.fillPath() }; bar(h, new Color('#ffffff', .12)); if (f > 0) bar(Math.max(4, h * f), f >= 1 ? C.sun : C.water) }
  return c.getImage()
}
const link = q => { const u = URLScheme.forRunningScript(); return u + (u.includes('?') ? '&' : '?') + q }

function widget(s, fam) {
  const w = new ListWidget(), n = total(s), f = n / s.goal
  w.refreshAfterDate = new Date(Date.now() + 15 * 6e4)
  if (!conf()) { const t = w.addText('Run this script once in Scriptable to connect it.'); t.font = Font.systemFont(12); w.url = link('menu=1'); return w }
  w.url = link('add=' + s.cup)
  if (fam === 'accessoryInline') { w.addText(`${ml(n)} of ${ml(s.goal)} ml`); return w }
  if (fam === 'accessoryCircular') { w.addAccessoryWidgetBackground = true; const i = w.addImage(SFSymbol.named('drop.fill').image); i.imageSize = new Size(16, 16); i.centerAlignImage(); const t = w.addText(Math.round(f * 100) + '%'); t.font = Font.boldSystemFont(14); t.centerAlignText(); return w }
  if (fam === 'accessoryRectangular') { const t = w.addText('Water'); t.font = Font.boldSystemFont(14); w.addText(`${ml(n)} of ${ml(s.goal)} ml`).font = Font.systemFont(14); w.addText(n >= s.goal ? 'Full glass' : `${ml(s.goal - n)} to go`).font = Font.systemFont(12); return w }
  const g = new LinearGradient(); g.colors = [new Color('#262457'), new Color('#53408f'), new Color('#a75a8e')]; g.locations = [0, .65, 1]; w.backgroundGradient = g
  const say = (st, a, size, col, bold) => { const t = st.addText(a); t.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size); t.textColor = col; t.lineLimit = 1; t.minimumScaleFactor = .6; return t }
  if (fam === 'small') {
    w.setPadding(14, 14, 14, 14)
    const i = w.addImage(glass(f, 62, 74)); i.imageSize = new Size(62, 74); w.addSpacer(6)
    say(w, ml(n) + ' ml', 21, C.ink, true); say(w, n >= s.goal ? 'Full for today' : `of ${ml(s.goal)}`, 12, C.soft)
    return w
  }
  w.setPadding(14, 16, 14, 16)
  const row = w.addStack(); row.centerAlignContent()
  const i = row.addImage(glass(f, 84, 112)); i.imageSize = new Size(84, 112); row.addSpacer(18)
  const col = row.addStack(); col.layoutVertically()
  say(col, ml(n) + ' ml', 26, C.ink, true); say(col, n >= s.goal ? 'Full for today' : `${ml(s.goal - n)} to go`, 13, C.soft); col.addSpacer(8)
  const wk = col.addImage(week(s, 120, 22)); wk.imageSize = new Size(120, 22); col.addSpacer(10)
  const bt = col.addStack()
  for (const [t, q] of [['+' + s.cup, 'add=' + s.cup], ['+' + s.cup * 2, 'add=' + s.cup * 2], ['More', 'menu=1']]) { const b = bt.addStack(); b.setPadding(8, 11, 8, 11); b.cornerRadius = 15; const more = t === 'More'; b.backgroundColor = more ? new Color('#ffffff', .16) : C.sun; b.url = link(q); say(b, t, 13, more ? C.ink : new Color('#3a2440'), true); bt.addSpacer(7) }
  return w
}

// ---- in the app ----
const tell = async (title, message) => { const a = new Alert(); a.title = title; a.message = message || ''; a.addAction('OK'); await a.presentAlert() }
async function setup() {
  const a = new Alert(); a.title = 'Connect to your planner'; a.message = 'The same private repository your planner syncs with, and a token limited to it (Contents: read and write).'
  a.addTextField('you/golden-hour-data', (conf() || {}).repo || ''); a.addSecureTextField('Token'); a.addAction('Connect'); a.addCancelAction('Cancel')
  if (await a.presentAlert() < 0) return false
  const c = { repo: a.textFieldValue(0).trim().replace(/^https?:\/\/github\.com\//, '').replace(/(\.git)?\/?$/, ''), token: a.textFieldValue(1).trim() }
  try { const r = await gh(c, ''); if (r.status !== 200) throw new Error(why(r.status)); if (!r.j.private) throw new Error('That repository is public. Use the private one.'); await sync(c) } catch (e) { await tell('Not connected', e.message); return false }
  Keychain.set(KEY, JSON.stringify(c)); return true
}
async function log(n, quiet) {
  pour(n); let late = ''; try { await sync(conf()) } catch (e) { late = e.message + ' Kept on this phone, and it will be sent next time.' }
  const s = load(), msg = `${ml(total(s))} of ${ml(s.goal)} ml today`
  if (quiet) return msg + (late ? '. ' + late : '')
  try { await Notification.removeDelivered(['golden-water']); const t = new Notification(); t.identifier = 'golden-water'; t.title = n > 0 ? `+${ml(n)} ml` : `${ml(n)} ml`; t.body = msg + (late ? '. ' + late : ''); await t.schedule() } catch { await tell(msg, late) }
}
async function menu() {
  try { await sync(conf()) } catch (e) { await tell('Showing the last known numbers', e.message) }
  for (;;) {
    const s = load(), a = new Alert(); a.title = `${ml(total(s))} of ${ml(s.goal)} ml`; a.message = 'Change your goal and glass size in the planner.'
    a.addAction(`Pour ${s.cup} ml`); a.addAction(`Pour ${s.cup * 2} ml`); a.addAction('Another amount'); a.addAction(`Take back ${s.cup} ml`); a.addAction('Change repository or token'); a.addCancelAction('Done')
    const i = await a.presentSheet(); if (i < 0) return
    if (i === 0) await log(s.cup); if (i === 1) await log(s.cup * 2)
    if (i === 2) { const b = new Alert(); b.title = 'How many ml?'; b.addTextField('330').setNumberPadKeyboard(); b.addAction('Pour'); b.addCancelAction('Cancel'); if (await b.presentAlert() >= 0) { const n = Math.round(+b.textFieldValue(0)); if (n > 0 && n <= 5000) await log(n) } }
    if (i === 3) { const n = Math.min(s.cup, total(s)); if (n) await log(-n) }
    if (i === 4) await setup()
  }
}
async function main() {
  if (config.runsInWidget || config.runsInAccessoryWidget) { const c = conf(); if (c) try { await sync(c) } catch {} Script.setWidget(widget(load(), config.widgetFamily || 'medium')); return Script.complete() }
  const q = args.queryParameters || {}, short = args.shortcutParameter
  if (!conf()) { if (config.runsWithSiri || !await setup()) return Script.complete() }
  if (short != null && +short) { Script.setShortcutOutput(await log(Math.round(+short), true)); return Script.complete() }
  const n = Math.round(+q.add)
  if (n > 0 && n <= 5000) { await log(n); Script.complete(); if (typeof App !== 'undefined' && App.close) App.close(); return }
  await menu(); Script.complete()
}
await main()
