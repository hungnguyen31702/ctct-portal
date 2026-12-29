'use strict'
const $ = (id) => document.getElementById(id),
  app = $('app'),
  esc = (v) =>
    String(v ?? '')
      .normalize('NFC')
      .replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const date = (v) =>
  new Date(v).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  })
const today = () => new Date(Date.now() + 25200000).toISOString().slice(0, 10)
const areas = {
  'Thanh Hóa': [105.78, 19.8],
  'Nghệ An': [105.65, 18.68],
  'Hà Tĩnh': [105.9, 18.34],
  'Quảng Trị': [106.6, 17.47],
  Huế: [107.59, 16.47],
}
const types = [
  'Sân chơi',
  'Đường nông thôn',
  'Gia đình chính sách',
  'Môi trường',
  'Văn hóa',
  'Trường học',
  'Khắc phục thiên tai',
]
const colors = ['#902b40', '#996425', '#773f76', '#12694c', '#255285', '#4d6085', '#913a18']
const node = (body, opts = [], hint = '') => ({
  body,
  seconds: 90,
  options: opts.map(([text, to]) => ({ text, to })),
  hint,
  inject: 'Thời gian còn ít. Một người tham gia đề nghị chốt ngay.',
})
function scenario(title, problem, one, two, context = '') {
  return {
    kind: 'sim',
    title,
    context,
    nodes: [
      node(
        problem,
        [
          [one, 1],
          [two, 2],
        ],
        'Ai chưa được lắng nghe? Điều gì vẫn là giả định?',
      ),
      node(
        'Một người cho biết còn thông tin chưa được đối chiếu. Bạn kết thúc thảo luận thế nào?',
        [
          ['Tóm tắt điều đã rõ và hẹn phản hồi phần còn thiếu', 3],
          ['Kết luận toàn bộ ngay', 4],
        ],
        'Có người chịu trách nhiệm phản hồi chưa?',
      ),
      node(
        'Hai người phản đối vì chưa được trình bày. Bạn làm gì?',
        [
          ['Mời từng bên nêu một điểm cụ thể rồi xác nhận lại', 3],
          ['Giữ nguyên kết luận', 4],
        ],
        'Đã phân biệt ý kiến và dữ kiện chưa?',
      ),
      node(
        'Hai bên thống nhất việc tiếp theo. Cần kiểm tra lại kết quả sau khi thực hiện.',
        [],
        'Chọn một dấu hiệu có thể kiểm chứng.',
      ),
      node(
        'Băn khoăn vẫn còn. Buổi trao đổi kết thúc mà chưa xác nhận được sự đồng thuận.',
        [],
        'Thử lại tại điểm bỏ qua phản hồi.',
      ),
    ],
  }
}
const samples = [
  [
    'Mâu thuẫn trong sinh hoạt',
    'Hai nhóm đều cho rằng phần việc chung được chia thiếu công bằng.',
    'Nghe riêng từng ví dụ rồi cùng rà tiêu chí',
    'Giữ phân chia cũ để tiết kiệm thời gian',
  ],
  [
    'Điều hành nhiều ý kiến trái chiều',
    'Một người nói quá lâu, ba người khác liên tục ngắt lời.',
    'Thống nhất lượt nói và ghi các điểm chưa rõ',
    'Biểu quyết ngay',
  ],
  [
    'Thay đổi hoạt động văn hóa',
    'Trời mưa, sân giao lưu không thể sử dụng.',
    'Hỏi nhu cầu và thống nhất hình thức thay thế',
    'Tự chọn phương án thay thế',
  ],
  [
    'Thông tin chưa kiểm chứng',
    'Có ảnh chụp một thông báo thiếu nguồn trong nhóm chung.',
    'Tạm dừng chia sẻ và kiểm tra nguồn gốc',
    'Kết luận chỉ dựa trên ảnh chụp',
  ],
  [
    'Rút kinh nghiệm hoạt động tập thể',
    'Báo cáo chỉ nêu ưu điểm, nhóm tổ chức nói còn vướng mắc.',
    'Mời nêu ví dụ và nguyên nhân cụ thể',
    'Chỉ ghi nhận kết quả chung',
  ],
  [
    'Trao đổi với địa phương',
    'Địa phương cho biết giờ mở cửa sân chơi chưa phù hợp.',
    'Lắng nghe và xác nhận lại nhu cầu',
    'Giải thích theo phương án ban đầu',
  ],
].map((x, i) => ({ ...scenario(...x), id: 's' + i, demo: true }))
const examples = types.map((type, i) => ({
  kind: 'map',
  demo: true,
  id: 'm' + i,
  type,
  place: Object.keys(areas)[i % 5],
  date: [
    '2025-02-28',
    '2025-06-10',
    '2024-09-12',
    '2025-10-01',
    '2026-01-19',
    '2026-03-05',
    '2024-05-08',
  ][i],
  title: [
    'Sân chơi bên nhà văn hóa',
    'Sửa lối đi chung',
    'Chỉnh trang góc sinh hoạt',
    'Ngày làm sạch khu dân cư',
    'Giao lưu văn nghệ',
    'Góc đọc sách',
    'Dọn vệ sinh sau mưa lớn',
  ][i],
  body: 'Ví dụ minh họa cách lưu hồ sơ công việc đã hoàn thành.',
  result: 'Đã hoàn thành phần việc trong tình huống giả định.',
  value: 'Không công bố',
  feedback: 'Đề nghị kiểm tra lại sau thời gian sử dụng.',
  lesson: 'Cần thống nhất cách tiếp nhận phản hồi và kiểm tra sau bàn giao.',
  checks:
    i === 0
      ? {
          3: { date: '2025-05-30', status: 'Duy trì tốt', note: 'Hoạt động bình thường' },
          6: { date: '2025-08-30', status: 'Cần hỗ trợ', note: 'Cần bổ sung hướng dẫn sử dụng' },
        }
      : {},
}))
let db, items, admin, mode, selected, auto, timer, run, edit, room, screenKey
const get = (id) => items.find((x) => x.id === id)
const mark = (d) =>
  d?.demo ? '<small class="warn">GIẢ LẬP · KHÔNG PHẢI THÀNH TÍCH ĐƠN VỊ</small>' : ''
const opts = (list, v) =>
  list
    .map(
      (t) => '<option ' + (String(t) === String(v) ? 'selected' : '') + '>' + esc(t) + '</option>',
    )
    .join('')
const btn = (name, fn, cls = '') =>
  '<button class="' + cls + '" onclick="' + esc(fn) + '">' + esc(name) + '</button>'
const full = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : app.requestFullscreen().catch(() => alert('Dùng F11 để trình chiếu.'))
async function api(q = '', data) {
  const r = await fetch(
    '/so283' + q,
    data
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-CT27': '1' },
          body: JSON.stringify(data),
        }
      : { cache: 'no-store' },
  )
  if (!r.ok) throw Error((await r.text()).slice(0, 220))
  return r.json()
}
window.onunhandledrejection = (e) => alert(e.reason.message || 'Kiểm tra kết nối.')
async function load() {
  clearInterval(auto)
  clearInterval(timer)
  auto = timer = null
  const [tab, id] = location.hash.slice(1).split('/')
  mode = tab
  admin = tab === 'admin'
  document.body.className = tab === 'screen' ? 'screen' : window !== top ? 'embed' : ''
  if (tab === 'screen') {
    const update = async () => {
      try {
        const s = await api('?screen=' + encodeURIComponent(id))
        if (mode !== 'screen') return
        view = s
        app.innerHTML = s ? stage(s, false) : 'Phiên không tồn tại.'
        clock()
      } catch {
        app.textContent = 'Mất kết nối. Đang thử lại…'
      }
    }
    await update()
    timer = setInterval(update, 1100)
    return
  }
  db = await api(admin ? '?admin=1' : '')
  items = admin ? db.items.map((r) => r.data) : db.items
  items = [...items, ...samples, ...examples]
  $('adminlink').innerHTML =
    db.staff || admin ? '<a href="/admin/kiem-duyet?ban=283">Điều hành</a>' : ''
  if (admin) return desk()
  if (tab === 'map') return atlas(id)
  if (tab === 'sim' && get(id)?.kind === 'sim') return begin(get(id))
  const sims = items.filter((x) => x.kind === 'sim')
  const category = (d) =>
    /địa phương|dân vận/i.test(d.title)
      ? 'Dân vận'
      : /thông tin|pháp luật/i.test(d.title)
        ? 'Thông tin và pháp luật'
        : /sinh hoạt|hoạt động|văn hóa/i.test(d.title)
          ? 'Sinh hoạt tập thể'
          : 'Giao tiếp'
  const tags = ['', ...new Set(sims.map(category))]
  app.innerHTML =
    '<div class="sim32"><small>THỰC HÀNH NGHIỆP VỤ　/　283</small><aside>Chế độ giả lập · Không ghi nhận thành tích đơn vị</aside><h1>Thao trường số</h1><p>Chọn tình huống để thử cách xử lý. Cán bộ hướng dẫn có thể mở thảo luận tập thể từ bảng điều phối.</p><nav id="tags32"></nav><div id="cards32"></div></div>'
  function filter(t) {
    $('tags32').innerHTML = tags
      .map(
        (v) =>
          '<button aria-pressed="' +
          (v === t) +
          '">' +
          esc(v || 'Tất cả tình huống (' + sims.length + ')') +
          '</button>',
      )
      .join('')
    Array.from($('tags32').children).forEach((b, i) => (b.onclick = () => filter(tags[i])))
    $('cards32').innerHTML = sims
      .filter((d) => !t || category(d) === t)
      .map((d) => {
        const seconds = d.nodes.reduce((a, n) => a + (n.options.length ? n.seconds || 90 : 0), 0)
        return (
          '<article><div><small>Giả lập</small> ' +
          d.nodes.length +
          ' diễn biến</div><h2>' +
          esc(d.title) +
          '</h2><p>' +
          esc(d.nodes[0].body) +
          '</p><span>≈ ' +
          Math.max(1, Math.ceil(seconds / 60)) +
          ' phút lựa chọn · ' +
          (d.nodes.length > 5 ? 'Nâng cao' : 'Cơ bản') +
          ' · ' +
          category(d) +
          '</span><a class="btn" href="#sim/' +
          d.id +
          '">Thực hành →</a></article>'
        )
      })
      .join('')
  }
  filter('')
}
window.onhashchange = load
function due(d, m) {
  const a = new Date(d + 'T00:00Z'),
    day = a.getUTCDate()
  a.setUTCDate(1)
  a.setUTCMonth(a.getUTCMonth() + m)
  a.setUTCDate(
    Math.min(day, new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + 1, 0)).getUTCDate()),
  )
  return a.toISOString().slice(0, 10)
}
function follow(d) {
  return [3, 6, 12].map((m) => {
    const c = d.checks?.[m],
      when = due(d.date, m)
    return {
      m,
      c,
      when,
      label:
        c?.status || (today() > when ? 'Quá hạn' : today() === when ? 'Đến hạn' : 'Chưa đến hạn'),
    }
  })
}
function needs(d) {
  return (
    follow(d).some((x) => ['Đến hạn', 'Quá hạn'].includes(x.label)) ||
    follow(d)
      .filter((x) => x.c)
      .at(-1)?.label === 'Cần hỗ trợ'
  )
}
let zoom = 1,
  group = [],
  focusId
function atlas(id) {
  document.body.classList.add('civic38')
  only38 = false
  province38 = ''
  const copies = new Map()
  const data = items.filter((x) => {
    if (x.kind !== 'map') return false
    if (!x.demo) return true
    const key = JSON.stringify([x.date, x.place, x.title, x.type])
    if (examples.includes(x) && copies.has(key)) {
      if (id === x.id) id = copies.get(key)
      return false
    }
    copies.set(key, x.id)
    return true
  })
  app.innerHTML =
    '<small>HÀNH TRÌNH DÂN VẬN　/　BẢN ĐỒ TÁC NGHIỆP</small><div class="line"><h1>Dấu chân Bộ đội Cụ Hồ <small>Bản đồ tác nghiệp hiện hành</small></h1>' +
    btn('Trình chiếu', 'play()') +
    btn('Toàn màn hình', 'full()') +
    btn('In hồ sơ / PDF', 'print()') +
    '</div><details class="filter41 hideprint"><summary>Bộ lọc</summary><div class="line"><input id="q" placeholder="Tìm địa phương, hoạt động"><select id="yr">' +
    opts([
      'Mọi năm',
      ...new Set(
        data
          .map((d) => d.date.slice(0, 4))
          .sort()
          .reverse(),
      ),
    ]) +
    '</select><select id="kind">' +
    opts(['Mọi loại', ...types]) +
    '</select><select id="region">' +
    opts(['Mọi địa bàn', ...Object.keys(areas)]) +
    '</select><select id="status">' +
    opts(['Tất cả hồ sơ', 'Cần theo dõi', 'Chỉ thực tế', 'Chỉ giả lập']) +
    '</select></div></details><div class="grid geoGrid"><div><div class="map33"><div class="tools33 hideprint"><select aria-label="Lớp bản đồ" id="layer33"><option value="Nội bộ">Nền: Nội bộ</option><option>Bản đồ đường</option><option>Vệ tinh</option><option>Địa hình</option></select><button id="all33">Toàn quốc</button><button id="local33">Khu vực</button><button id="expand33">Phóng rộng</button></div><div id="geo" aria-label="Bản đồ hoạt động dân vận"></div><div class="legend33" id="legend33"></div><small id="coords33"></small></div><div role="status" id="msg33"></div><p class="foot">Ghi chú: Nét đứt nối các địa bàn, không biểu thị lộ trình. Ghim đại diện theo tỉnh. Bản đồ khái quát.</p></div><div id="info"></div></div><section id="timeline" class="hideprint"></section>'
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
  function filter(ev) {
    if (ev?.target === $('region')) province38 = $('region').selectedIndex ? $('region').value : ''
    group = data
      .filter(
        (d) =>
          norm(d.place + ' ' + d.title).includes(norm($('q').value)) &&
          (!$('yr').selectedIndex || d.date.startsWith($('yr').value)) &&
          (!$('kind').selectedIndex || d.type === $('kind').value) &&
          (!only38 || follow(d).some((x) => x.label === 'Quá hạn')) &&
          [true, needs(d), !d.demo, !!d.demo][$('status').selectedIndex],
      )
      .sort((a, b) => b.date.localeCompare(a.date))
    const matches = group.filter((d) => !province38 || d.place === province38)
    const first = matches.find((d) => d.id === (id || focusId)) || matches[0]
    const all = !!ev && !province38
    pick(first?.id, all)
    if (ev && province38) focus38(province38)
    id = ''
  }
  refresh41 = filter
  for (const k of ['q', 'yr', 'kind', 'region', 'status']) $(k).oninput = filter
  filter()
}
function play() {
  if (auto) {
    clearInterval(auto)
    auto = null
    $('app').querySelector('button').textContent = 'Trình chiếu'
    return
  }
  if (!group.length) return
  $('app').querySelector('button').textContent = 'Tạm dừng'
  auto = setInterval(() => {
    if (group.length) {
      const d = group[(group.findIndex((x) => x.id === focusId) + 1) % group.length]
      pick(d.id)
      focus38(d.place)
    }
  }, 9000)
}
function draw() {
  if (window.L && window.draw33) return draw33()
  const point = (p) => [(areas[p][0] - 101) * 30, (24 - areas[p][1]) * 32]
  const [x, y] = point(get(focusId)?.place || 'Hà Tĩnh'),
    v =
      zoom === 0
        ? '0 0 300 515'
        : zoom === 1
          ? '48 115 192 144'
          : [x - 70 / zoom, y - 90 / zoom, 140 / zoom, 180 / zoom].join(' ')
  const size = [8, 5, 3, 2][zoom]
  $('geo').innerHTML =
    '<svg viewBox="' +
    v +
    '"><path fill="#b5cab4" stroke="#73948b" stroke-width=".6" d="' +
    outline +
    '"/>' +
    Object.keys(areas)
      .map((p, i) => {
        const a = group.filter((d) => d.place === p)
        if (!a.length) return ''
        const d = a.find((z) => z.id === focusId) || a[0],
          [u, w] = point(p),
          k = types.indexOf(d.type)
        return (
          '<g transform="translate(' +
          u +
          ' ' +
          w +
          ') scale(' +
          size / 10 +
          ')" onclick="pick(\'' +
          d.id +
          '\')"><title>' +
          esc(p + ' · ' + a.length + ' hồ sơ') +
          '</title><circle r="9" fill="' +
          colors[k] +
          '" stroke="white" stroke-width="' +
          (d.id === focusId ? 3 : 1) +
          '"/><text text-anchor="middle" y="4" fill="white" font-size="11">' +
          ['⚑', '═', '⌂', '♧', '♫', '▤', '✚'][k] +
          '</text><text x="' +
          (i % 2 ? 12 : -12) +
          '" y="4" text-anchor="' +
          (i % 2 ? 'start' : 'end') +
          '" font-size="11" stroke="#fff" stroke-width="3" paint-order="stroke" font-weight="bold" fill="#172e2b">' +
          p +
          ' · ' +
          a.length +
          '</text></g>'
        )
      })
      .join('') +
    '</svg>'
}
function illustration(n) {
  return (
    '<svg viewBox="0 0 500 250"><rect width="500" height="250" fill="#d7e9ed"/><path fill="#91ac8a" d="M0 160L100 65 215 140 340 84 500 150V250H0Z"/><rect y="160" width="500" height="90" fill="' +
    (n ? '#c5c593' : '#ab957d') +
    '"/>' +
    (n
      ? '<path d="M180 205L214 80H320L350 205M214 80L244 205M320 80L285 205" stroke="#923635" fill="none" stroke-width="8"/><path d="M250 80V164H282V80" fill="none" stroke="#313f47" stroke-width="3"/><path d="M243 166H289" stroke="#d7831c" stroke-width="9"/>'
      : '') +
    '<text x="15" y="216" font-size="12">MINH HỌA GIẢ LẬP</text></svg>'
  )
}
let refresh41
function pick(id, all = false) {
  focusId = id
  if (get(id) && !all) province38 = get(id).place
  $('region').selectedIndex = province38 ? Object.keys(areas).indexOf(province38) + 1 : 0
  draw()
  table38()
  const d = get(id)
  if (!d) {
    $('info').innerHTML =
      '<div class="box"><h2>' +
      esc(province38 || 'Hồ sơ dân vận') +
      '</h2><p>' +
      (only38 ? 'Không có hồ sơ quá hạn phù hợp.' : 'Không có hồ sơ phù hợp.') +
      '</p></div>'
    return
  }
  const im = (u, n) => (u ? '<img src="' + esc(u) + '">' : illustration(n))
  const link = location.origin + '/dan-van?id=' + encodeURIComponent(id)
  const qr = qrcode(0, 'M')
  qr.addData(link)
  qr.make()
  $('info').innerHTML =
    '<div class="box"><div class="body41"><div class="line">' +
    (d.demo
      ? '<span class="sample41" title="Giả lập, không phải thành tích đơn vị">MẪU</span>'
      : '') +
    '<small>' +
    esc(d.place + ' · ' + d.type) +
    '</small><time>' +
    date(d.date) +
    '</time>' +
    '</div><h2>' +
    esc(d.title) +
    '</h2>' +
    '<h3>Kiểm chứng sau bàn giao</h3><div class="checks38">' +
    follow(d)
      .map(
        (x) =>
          '<p class="' +
          (['Cần hỗ trợ', 'Quá hạn', 'Đến hạn'].includes(x.label) ? 'warn' : 'ok') +
          '">' +
          x.m +
          ' tháng · ' +
          date(x.when) +
          '　<b>' +
          x.label +
          '</b>' +
          (x.c ? '\n' + date(x.c.date) + ' · ' + esc(x.c.note) : '') +
          '</p>',
      )
      .join('') +
    '</div>' +
    (d.related || [])
      .map(
        (x) =>
          '<p><a href="#sim/' +
          x.id +
          '">Thực hành từ kinh nghiệm này · ' +
          esc(x.title) +
          ' →</a></p>',
      )
      .join('') +
    '<b>Phản hồi địa phương:</b><p>' +
    esc(d.feedback || 'Chưa có') +
    '</p><b>Kinh nghiệm rút ra:</b><p>' +
    esc(d.lesson) +
    '</p><details class="more41"><summary>Nội dung, kết quả và minh chứng</summary>' +
    ((d.before && d.after) || (d.demo && id === 'm0')
      ? '<div class="pair">' +
        im(d.after, 1) +
        '<div id="old" style="position:absolute;inset:0;clip-path:inset(0 50% 0 0)">' +
        im(d.before, 0) +
        '</div><i id="split" style="left:50%"></i><b>Trước</b><b>Sau</b><input type="range" aria-label="So sánh ảnh" oninput="compare(this.value)"></div>'
      : '') +
    [d.before, d.middle, d.after]
      .map((u, i) =>
        u
          ? '<a href="' +
            esc(u) +
            '" target="_blank" rel="noopener">' +
            ['Trước', 'Trong quá trình', 'Sau'][i] +
            ' ↗　</a>'
          : '',
      )
      .join('') +
    [d.before, d.middle, d.after]
      .filter(Boolean)
      .map((u) => '<img style="width:32%;vertical-align:top;margin-right:1%" src="' + esc(u) + '">')
      .join('') +
    '<p>' +
    esc(d.body) +
    '</p><b>Kết quả</b><p>' +
    esc(d.result) +
    '</p><p>Hỗ trợ · ' +
    esc(d.value || 'Không công bố') +
    '</p>' +
    (d.video ? '<video controls src="' + esc(d.video) + '"></video>' : '') +
    (d.voice ? '<audio controls src="' + esc(d.voice) + '"></audio>' : '') +
    '</details></div><footer><a target="_top" href="' +
    esc(link) +
    '">Liên kết hồ sơ ↗</a>' +
    (d.post ? '<a href="' + esc(d.post) + '">Bài liên quan ↗</a>' : '') +
    '<button id="copy38">Sao chép</button><button onclick="print()">In hồ sơ</button><div class="qr">Quét mở<br>mạng nội bộ' +
    qr.createImgTag(3, 12) +
    '</div></footer></div>'
  $('copy38').onclick = async () => {
    try {
      await navigator.clipboard.writeText(link)
      $('copy38').textContent = 'Đã chép'
    } catch {
      prompt('Sao chép liên kết', link)
    }
  }
}
let province38 = '',
  only38 = false
function focus38(name) {
  if (window.L && areas[name] && map33)
    map33.stop().flyTo([...areas[name]].reverse(), 7, { duration: 0.8 })
}
function quick38(d) {
  const doc =
    document.fullscreenElement || !document.body.classList.contains('embed')
      ? document
      : parent.document
  const dialog = doc.createElement('dialog')
  dialog.className = 'drawer38'
  dialog.setAttribute('aria-label', 'Xem nhanh · ' + d.title)
  const page = doc.defaultView,
    pos = page.scrollY
  let move = false
  dialog.style.overscrollBehavior = 'contain'
  dialog.style.animationDuration = '250ms'
  if (auto) play()
  function put(tag, text) {
    const n = doc.createElement(tag)
    n.textContent = text
    dialog.append(n)
    return n
  }
  put('button', 'Đóng ×').onclick = () => dialog.close()
  put('p', (d.demo ? 'MẪU　·　' : '') + d.place + '　/　' + date(d.date))
  put('h2', d.title)
  put('p', d.body)
  put('b', 'Kết quả')
  put('p', d.result)
  put('b', 'Kiểm chứng sau bàn giao')
  for (const x of follow(d))
    put('p', x.m + ' tháng · ' + date(x.when) + ' — ' + x.label + (x.c ? ' · ' + x.c.note : ''))
  put('b', 'Phản hồi địa phương')
  put('p', d.feedback || 'Chưa có')
  put('b', 'Kinh nghiệm')
  put('p', d.lesson)
  put('button', 'Xem hồ sơ trên bản đồ →').onclick = () => {
    move = true
    dialog.close()
    pick(d.id)
    focus38(d.place)
    $('info').scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
  const clean = () => dialog.remove()
  dialog.onclose = () => {
    window.removeEventListener('pagehide', clean)
    clean()
    if (!move) page.scrollTo({ top: pos, behavior: 'instant' })
  }
  dialog.onclick = (e) => {
    if (e.clientX < dialog.getBoundingClientRect().left && e.detail) dialog.close()
  }
  doc.body.append(dialog)
  dialog.showModal()
  window.addEventListener('pagehide', clean, { once: true })
}
function table38() {
  const rows = group.filter(
    (d) =>
      (!province38 || d.place === province38) &&
      (!only38 || follow(d).some((x) => x.label === 'Quá hạn')),
  )
  $('timeline').innerHTML =
    '<div class="line"><h2>Danh sách hồ sơ dân vận <span>(Đang lọc: ' +
    esc(province38 || 'Tất cả') +
    ' · ' +
    rows.length +
    ')</span></h2>' +
    (province38 ? '<button id="reset38">Đang lọc: ' + esc(province38) + ' ×</button>' : '') +
    '<label><input type="checkbox" id="late38" ' +
    (only38 ? 'checked' : '') +
    '> Chỉ hiện quá hạn</label></div><table><thead><tr><th>Ngày hoàn thành</th><th>Địa bàn</th><th>Tên hồ sơ / Công trình</th><th>Chuyên mục</th><th>Tình trạng kiểm chứng</th><th>Thao tác</th></tr></thead><tbody>' +
    rows
      .map((d) => {
        const checks = follow(d),
          n = checks.filter((x) => x.label === 'Quá hạn').length
        const status = n
          ? '⚠ ' + n + ' quá hạn'
          : checks.find((x) => ['Đến hạn', 'Cần hỗ trợ', 'Chưa đến hạn'].includes(x.label))
              ?.label || 'Đã kiểm chứng'
        return (
          '<tr class="' +
          (focusId === d.id ? 'picked38' : '') +
          '"><td>' +
          date(d.date) +
          '</td><td>' +
          esc(d.place) +
          '</td><td>' +
          esc(d.title) +
          (d.demo ? ' · Mẫu' : '') +
          '</td><td>' +
          esc(d.type) +
          '</td><td style="color:' +
          (n ? '#9b2d16' : '#2f5238') +
          '">' +
          (n?'':'✓ ') + status +
          '</td><td><button>Xem chi tiết ↗</button></td></tr>'
        )
      })
      .join('') +
    '</tbody></table>' +
    (rows.length ? '' : '<p>Không có hồ sơ phù hợp bộ lọc.</p>')
  $('late38').onchange = (e) => {
    only38 = e.target.checked
    refresh41(e)
    $('late38').focus({ preventScroll: true })
  }
  if ($('reset38'))
    $('reset38').onclick = () => {
      $('region').selectedIndex = 0
      refresh41({ target: $('region') })
      $('local33').click()
    }
  $('timeline')
    .querySelectorAll('tbody tr')
    .forEach((row, i) => (row.onclick = () => quick38(rows[i])))
}
function compare(v) {
  $('old').style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'
  $('split').style.left = v + '%'
}
function stage(s, interactive) {
  if (s.end) return '<div class="stage"><h2>Phiên đã kết thúc</h2></div>'
  return (
    '<div class="stage"><div class="line"><small>' +
    esc(s.title) +
    (s.demo ? ' · GIẢ LẬP' : '') +
    '</small><time id="clock"></time></div><h2>' +
    esc(s.body) +
    '</h2><p>' +
    esc(s.extra) +
    '</p>' +
    s.options
      .map((o, i) =>
        interactive
          ? btn(String.fromCharCode(65 + i) + '　' + o.text, 'choose(' + i + ')', 'choice')
          : '<div class="choice">' + String.fromCharCode(65 + i) + '　' + esc(o.text) + '</div>',
      )
      .join('') +
    (s.paused ? '<p>Đang tạm dừng</p>' : '') +
    '</div>'
  )
}
let view,
  chain = Promise.resolve()
function clock() {
  if (!$('clock') || !view || view.end) return
  const left = view.paused ? view.left : Math.max(0, Math.ceil((view.until - Date.now()) / 1000))
  $('clock').textContent = view.options.length ? left + ' giây' : 'Kết thúc'
  if (!left && view.options.length) {
    document.querySelectorAll('button.choice').forEach((b) => (b.disabled = true))
    $('clock').textContent = 'Hết giờ'
  }
}
function begin(d, live = false) {
  run = { d, at: 0, events: [], trail: [], past: [], extra: '', live, key: null, rev: 0 }
  enter('Bắt đầu')
  clearInterval(timer)
  timer = setInterval(clock, 300)
}
function enter(event) {
  const n = run.d.nodes[run.at]
  view = {
    title: run.d.title,
    demo: run.d.demo,
    body: n.body,
    options: n.options.map((o) => ({ text: o.text })),
    until: Date.now() + n.seconds * 1000,
    extra: '',
    paused: false,
  }
  record(event)
}
function record(event) {
  const r = run,
    s = structuredClone(view)
  r.events.push({ event, slide: s, time: new Date().toISOString() })
  if (r.live) {
    chain = chain
      .then(async () => {
        const res = await api('', {
          op: 'room',
          id: r.d.id,
          key: r.key,
          rev: r.rev,
          slide: s,
          event,
          closed: s.end,
        })
        r.key = res.key
        r.rev = res.rev
        if ($('project'))
          $('project').innerHTML =
            '<a class="btn" target="_blank" rel="noreferrer" href="/ct27/index.html#screen/' +
            r.key +
            '">Mở máy chiếu ↗</a>'
      })
      .catch(() => {
        alert('Không đồng bộ được phiên. Kiểm tra mạng trước khi tiếp tục.')
        r.live = false
      })
  }
  render()
}
function choose(i) {
  if (view.paused || Date.now() >= view.until) return
  const n = run.d.nodes[run.at],
    o = n.options[i]
  run.trail.push({ at: run.at, action: o.text, hint: n.hint })
  run.at = o.to
  enter('Chọn · ' + o.text)
}
function back(i) {
  run.past.push([...run.trail, { action: view.body }])
  run.at = run.trail[i].at
  run.trail = run.trail.slice(0, i)
  enter('Thử lại từ phần ' + (run.at + 1))
}
function pause() {
  if (view.paused) {
    view.until = Date.now() + view.left * 1000
    view.paused = false
  } else {
    view.left = Math.max(0, Math.ceil((view.until - Date.now()) / 1000))
    view.paused = true
  }
  record(view.paused ? 'Tạm dừng' : 'Tiếp tục')
}
function extend() {
  view.paused = false
  view.until = Date.now() + 30000
  record('Gia hạn 30 giây')
}
function inject() {
  const t = prompt('Tình tiết giả định được phép trình chiếu', run.d.nodes[run.at].inject || '')
  if (t) {
    view.extra = t
    record('Phát sinh · ' + t)
  }
}
function note() {
  let t = prompt('Ý kiến quan sát, không ghi tên cá nhân')
  if (t) record('Quan sát · ' + t)
}
function finish() {
  clearInterval(timer)
  view = { end: true }
  record('Đóng phiên')
  chain.then(() => (admin ? load() : (location.hash = 'sim')))
}
function render() {
  if (view.end) return
  const n = run.d.nodes[run.at]
  app.innerHTML =
    '<div class="line"><h2>' +
    esc(run.d.title) +
    '</h2><span id="project"></span>' +
    btn('Kết thúc phiên', 'finish()') +
    '</div><div class="grid" style="grid-template-columns:1.8fr 1fr"><div>' +
    stage(view, true) +
    '<div class="line">' +
    btn(view.paused ? 'Tiếp tục' : 'Tạm dừng', 'pause()') +
    btn('Thêm tình tiết', 'inject()') +
    btn('Gia hạn 30 giây', 'extend()') +
    btn('Ghi quan sát', 'note()') +
    '</div>' +
    '<article><b>Phân vai</b><p>Chủ trì chọn cách xử lý. Người tham gia nêu ý kiến. Người quan sát ghi điều bỏ sót.</p><b>Gợi ý đối chiếu</b><p>' +
    esc(n.hint) +
    '</p></article></div><div class="box"><h3>Quay lại quyết định</h3><div class="list">' +
    run.trail.map((x, i) => btn(i + 1 + '. ' + x.action, 'back(' + i + ')')).join('') +
    '</div><p>' +
    (!run.live
      ? 'Phiên cá nhân chỉ giữ trong tab đang mở.'
      : 'Chỉ chia sẻ đường dẫn máy chiếu trong LAN.') +
    '</p><div class="log">' +
    historyHTML(run.events) +
    '</div></div></div>' +
    (run.past.length
      ? '<h2>So sánh phương án</h2><div class="row">' +
        [...run.past, [...run.trail, { action: view.body }]]
          .map(
            (p, i) =>
              '<article><small>Nhánh ' +
              (i + 1) +
              '</small>' +
              p
                .map(
                  (x) =>
                    '<p>' + esc(x.action) + '</p>' + (x.hint ? '<b>' + esc(x.hint) + '</b>' : ''),
                )
                .join('') +
              '</article>',
          )
          .join('') +
        '</div>'
      : '')
  clock()
}
function historyHTML(events) {
  return events
    .map(
      (x) =>
        '<p>' +
        esc(x.event) +
        '<br><span class="foot">' +
        esc([x.slide.body, x.slide.extra].filter(Boolean).join(' · ')) +
        '</span></p>',
    )
    .join('')
}
const row = (id) => db.items.find((r) => r.id === id)
const simRows = () => db.items.filter((r) => r.live?.kind === 'sim')
function desk() {
  const dueList = db.items.filter((r) => r.data.kind === 'map' && needs(r.data))
  const rooms = db.rooms
  const gaps = new Map()
  for (const r of db.items) {
    const g = r.data.review?.gap?.trim().toLowerCase()
    if (g) gaps.set(g, (gaps.get(g) || 0) + 1)
  }
  const repeats = [...gaps]
    .filter(([g, n]) => n > 1)
    .map(
      ([g, n]) =>
        '<p class="warn">Cần xác minh tái diễn · ' + esc(g) + ' (' + n + ' hồ sơ cùng mô tả)</p>',
    )
    .join('')
  const roomList = rooms
    .map(
      (r, i) =>
        '<option value="' +
        i +
        '">' +
        esc(date(r.events[0].time) + ' · ' + r.version.title + ' · nhóm ' + (rooms.length - i)) +
        '</option>',
    )
    .join('')
  app.innerHTML =
    '<div class="line"><h1>Điều hành 283</h1>' +
    btn('Tạo tình huống', "openEdit('sim')", 'active') +
    btn('Ghi hoạt động', "openEdit('map')", 'active') +
    btn('Làm mới', 'load()') +
    '</div>' +
    '<p>Chỉ dùng dữ liệu đã loại thông tin nhạy cảm. Không nhập tên cá nhân, vị trí đơn vị, kế hoạch hay thông tin nhiệm vụ.</p>' +
    repeats +
    (dueList.length
      ? '<article class="warn"><b>Cần kiểm tra hoặc hỗ trợ</b>' +
        dueList
          .map(
            (r) =>
              '<p>' +
              esc(r.data.title) +
              ' · ' +
              follow(r.data)
                .map((x) => x.m + ' tháng ' + x.label)
                .join(' / ') +
              '</p>',
          )
          .join('') +
        '</article>'
      : '') +
    '<div class="grid"><div><h2>Thư viện mẫu</h2><p>Chọn để tạo bản nháp giả lập. Lưu, gửi duyệt và công bố để chạy hai màn hình.</p><div class="list">' +
    [...samples, ...examples].map((x) => btn(x.title, "openEdit('" + x.id + "')")).join('') +
    '</div></div><div><h2>Hồ sơ và kịch bản</h2>' +
    (db.items
      .map(
        (r) =>
          '<article>' +
          mark(r.data) +
          '<small> ' +
          (r.data.kind === 'map' ? 'Dân vận' : 'Tình huống') +
          ' · ' +
          { draft: 'Nháp', pending: 'Chờ duyệt', live: 'Đã công bố' }[r.status] +
          ' · v' +
          r.rev +
          '</small><h3>' +
          esc(r.data.title) +
          '</h3>' +
          esc(r.note) +
          '<div class="line">' +
          btn(r.status === 'pending' ? 'Xem duyệt' : 'Mở hồ sơ', "openEdit('" + r.id + "')") +
          (r.status === 'draft' ? btn('Gửi duyệt', "act('" + r.id + "','submit')") : '') +
          (r.live?.kind === 'sim'
            ? btn('Mở phiên tập thể', "begin(row('" + r.id + "').live,true)", 'active')
            : '') +
          (r.live?.kind === 'map' ? btn('Dựng tình huống', "derive('" + r.id + "')") : '') +
          (r.live && db.review ? btn('Gỡ công bố', "act('" + r.id + "','hide')") : '') +
          '</div></article>',
      )
      .join('') || 'Chưa có bản ghi.') +
    '</div></div>' +
    (rooms.length
      ? '<section class="box"><h2>Đối chiếu phiên và rút kinh nghiệm</h2><div class="row"><select id="one">' +
        roomList +
        '</select><select id="two">' +
        roomList +
        '</select></div><div id="diff"></div></section>'
      : '') +
    '<details><summary>Lịch sử biên tập</summary>' +
    db.audit
      .map(
        (a) =>
          '<p>' +
          esc(
            new Date(a.time).toLocaleString('vi-VN') +
              ' · TK ' +
              a.uid +
              ' · ' +
              row(a.id)?.data.title +
              ' · ' +
              a.op +
              ' · ' +
              a.note,
          ) +
          '</p>',
      )
      .join('') +
    '</details>'
  if (rooms.length) {
    $('one').onchange = $('two').onchange = diff
    $('two').selectedIndex = Math.min(1, rooms.length - 1)
    diff()
  }
}
function diff() {
  $('diff').innerHTML =
    '<div class="row">' +
    ['one', 'two']
      .map((k) => {
        const r = db.rooms[+$(k).value]
        return (
          '<article><h3>' +
          esc(r.version.title) +
          '</h3><div class="log">' +
          historyHTML(r.events) +
          '</div>' +
          btn('Rút kinh nghiệm', 'reviewRoom(' + Number($(k).value) + ')') +
          '</article>'
        )
      })
      .join('') +
    '</div>'
}
function reviewRoom(i) {
  const r = db.rooms[i]
  openEdit(r.id)
  if (edit.status === 'pending') return alert('Đang chờ duyệt.')
  edit.data.sessions = edit.data.sessions || {}
  const num = r.number || db.rooms.length - i
  edit.data.sessions[num] = edit.data.sessions[num] || {}
  form()
}
function derive(id) {
  const d = row(id).live
  const t = prompt(
    'Viết lại khó khăn thành tình huống giả định. Bỏ địa danh, tên người và thông tin nhận dạng. Kinh nghiệm đã duyệt được hiển thị bên dưới.\n\n' +
      d.lesson,
  )
  if (!t) return
  edit = {
    data: {
      ...scenario('Trao đổi với địa phương', t, 'Làm rõ nhu cầu', 'Đề nghị thống nhất ngay'),
      demo: d.demo,
      context: 'Tình huống biên tập từ kinh nghiệm đã duyệt',
    },
    rev: 0,
    origin: id,
  }
  form()
}
const fields = {
  title: 'Tên',
  date: 'Ngày hoàn thành',
  type: 'Loại hoạt động',
  place: 'Địa phương',
  body: 'Công việc',
  result: 'Kết quả',
  value: 'Hỗ trợ được phép công khai',
  feedback: 'Phản hồi được phép công khai',
  lesson: 'Kinh nghiệm',
  before: 'Ảnh trước',
  middle: 'Ảnh trong quá trình',
  after: 'Ảnh sau',
  voice: 'Thuyết minh',
  video: 'Video',
  post: 'Bài liên quan',
  gap: 'Hạn chế',
  cause: 'Nguyên nhân',
  plan: 'Biện pháp',
  done: 'Đã thực hiện',
  proof: 'Kết quả kiểm chứng',
  repeat: 'Dấu hiệu tái diễn',
  share: 'Cách làm có thể nhân rộng',
}
function openEdit(id) {
  if (row(id)) edit = structuredClone(row(id))
  else if (id === 'map')
    edit = {
      rev: 0,
      data: {
        kind: 'map',
        title: '',
        place: Object.keys(areas)[0],
        type: types[0],
        date: today(),
        checks: {},
      },
    }
  else if (id === 'sim')
    edit = { rev: 0, data: scenario('Tình huống mới', '', 'Phương án A', 'Phương án B') }
  else {
    edit = { rev: 0, data: structuredClone(get(id)) }
    delete edit.data.id
  }
  form()
}
function input(obj, key, label, type = 'text', list) {
  const v = key === 'to' ? obj[key] + 1 : (obj[key] ?? '')
  const tag = list
    ? '<select>' + opts(list, v) + '</select>'
    : type === 'long'
      ? '<textarea>' + esc(v) + '</textarea>'
      : '<input type="' + type + '" value="' + esc(v) + '">'
  const idx = bindings.push([obj, key, type]) - 1
  return (
    '<label>' +
    esc(label) +
    ' ' +
    tag.replace(/^<(input|textarea|select)/, '<$1 oninput="bind(' + idx + ',this.value)"') +
    '</label>'
  )
}
let bindings = []
function bind(i, v) {
  const [obj, k, t] = bindings[i]
  obj[k] = k === 'to' ? Number(v) - 1 : t === 'number' ? Number(v) : v
  if (edit.data.kind === 'sim') graph()
}
function graph() {
  const ns = edit.data.nodes
  $('graph').innerHTML =
    '<svg viewBox="0 0 650 ' +
    (ns.length * 64 + 15) +
    '">' +
    ns
      .map((n, i) =>
        n.options
          .map(
            (o, k) =>
              '<path d="M395 ' +
              (i * 64 + 30) +
              ' C' +
              (470 + k * 35) +
              ' ' +
              (i * 64 + 30) +
              ' ' +
              (470 + k * 35) +
              ' ' +
              (o.to * 64 + 30) +
              ' 399 ' +
              (o.to * 64 + 30) +
              '" fill="none" stroke="' +
              (k % 2 ? '#19715c' : '#9d4a28') +
              '" stroke-width="2"/><text x="' +
              (445 + k * 35) +
              '" y="' +
              (i * 64 + 23) +
              '" font-size="13">' +
              (k + 1) +
              '→' +
              (o.to + 1) +
              '</text>',
          )
          .join(''),
      )
      .join('') +
    ns
      .map(
        (n, i) =>
          '<g onclick="focusNode(' +
          i +
          ')"><rect x="8" y="' +
          (i * 64 + 7) +
          '" width="387" height="46" rx="4" fill="' +
          (n.options.length ? '#224b47' : '#762334') +
          '"/><text x="18" y="' +
          (i * 64 + 36) +
          '" fill="white" font-size="15">' +
          (i + 1) +
          ' · ' +
          esc(n.body.slice(0, 40)) +
          '</text></g>',
      )
      .join('') +
    '</svg>'
}
function focusNode(i) {
  $('part' + i).open = true
  $('part' + i).scrollIntoView()
}
function form() {
  bindings = []
  const d = edit.data,
    pending = edit.status === 'pending'
  let html = input(d, 'title', fields.title)
  if (d.kind === 'map') {
    html +=
      '<div class="row">' +
      input(d, 'place', fields.place, 'text', Object.keys(areas)) +
      input(d, 'type', fields.type, 'text', types) +
      '</div>' +
      input(d, 'date', fields.date, 'date') +
      ['body', 'result', 'value', 'feedback', 'lesson']
        .map((k) => input(d, k, fields[k], 'long'))
        .join('') +
      '<h3>Media đã được phép chia sẻ</h3><p>Nhập đường dẫn nội bộ từ Payload, ví dụ /api/media/file/anh.jpg hoặc /posts/tin-don-vi. Chỉ dùng tệp công khai được phép.</p><div class="row">' +
      ['before', 'middle', 'after', 'voice', 'video', 'post']
        .map((k) => input(d, k, fields[k]))
        .join('') +
      '</div><h2>Theo dõi sau bàn giao</h2>' +
      follow(d)
        .map(
          ({ m, c, when }) =>
            '<article><h3>' +
            m +
            ' tháng · ' +
            date(when) +
            '</h3>' +
            (c
              ? input(c, 'date', 'Ngày kiểm tra', 'date') +
                input(c, 'status', 'Tình trạng', 'text', [
                  'Duy trì tốt',
                  'Cần hỗ trợ',
                  'Đã khắc phục',
                ]) +
                input(c, 'note', 'Kết quả, phản hồi', 'long') +
                btn('Bỏ ghi nhận', 'delete edit.data.checks[' + m + '];form()')
              : btn(
                  'Ghi nhận',
                  'edit.data.checks[' + m + ']={date:today(),status:"Duy trì tốt",note:""};form()',
                )) +
            '</article>',
        )
        .join('')
  } else {
    html +=
      '<h3>Sơ đồ quyết định</h3><p>Bấm nút trên sơ đồ để sửa. Số đích phải lớn hơn số nút hiện tại. Nút không có lựa chọn là kết thúc.</p><div id="graph" class="flow"></div>' +
      d.nodes
        .map(
          (n, i) =>
            '<details class="box" id="part' +
            i +
            '"><summary>' +
            (i + 1) +
            '. ' +
            esc(n.body || 'Diễn biến mới') +
            '</summary>' +
            input(n, 'body', 'Nội dung', 'long') +
            input(n, 'seconds', 'Thời gian (giây)', 'number') +
            input(n, 'hint', 'Gợi ý quan sát') +
            input(n, 'inject', 'Tình tiết phát sinh') +
            n.options
              .map(
                (o, k) =>
                  '<div class="row">' +
                  input(o, 'text', 'Lựa chọn ' + (k + 1)) +
                  input(
                    o,
                    'to',
                    'Đến nút',
                    'number',
                    Array.from({ length: d.nodes.length - i - 1 }, (_, j) => j + i + 2),
                  ) +
                  '</div>' +
                  btn(
                    'Xóa lựa chọn',
                    'edit.data.nodes[' +
                      i +
                      '].options.splice(' +
                      k +
                      ',1);form();focusNode(' +
                      i +
                      ')',
                  ),
              )
              .join('') +
            (i < d.nodes.length - 1
              ? btn(
                  'Thêm lựa chọn',
                  'edit.data.nodes[' +
                    i +
                    '].options.push({text:"",to:' +
                    (i + 1) +
                    '});form();focusNode(' +
                    i +
                    ')',
                )
              : '') +
            '</details>',
        )
        .join('') +
      btn('Thêm nút', 'edit.data.nodes.push(node(""));form();focusNode(edit.data.nodes.length-1)') +
      btn('Bỏ nút cuối', 'dropNode()')
  }
  d.review = d.review || {}
  for (const [num, obj] of Object.entries(d.sessions || {}))
    html +=
      '<details class="box" open><summary>Nhóm ' +
      esc(num) +
      ' · Rút kinh nghiệm</summary>' +
      ['gap', 'cause', 'plan', 'done', 'proof', 'repeat', 'share']
        .map((k) => input(obj, k, fields[k], 'long'))
        .join('') +
      '</details>'
  html +=
    '<details class="box"><summary>Rút kinh nghiệm và kiểm chứng · 7 bước</summary>' +
    ['gap', 'cause', 'plan', 'done', 'proof', 'repeat', 'share']
      .map((k) => input(d.review, k, fields[k], 'long'))
      .join('') +
    '</details>'
  app.innerHTML =
    '<div class="line"><h2>Biên tập và kiểm duyệt</h2>' +
    btn('Quay lại', 'desk()') +
    '</div>' +
    mark(d) +
    '<fieldset class="box" ' +
    (pending ? 'disabled' : '') +
    '>' +
    html +
    '</fieldset><div class="line">' +
    (pending
      ? db.review
        ? btn('Duyệt công bố', "act(edit.id,'publish')", 'active') +
          btn('Trả lại', "act(edit.id,'reject')")
        : 'Chờ duyệt'
      : btn('Lưu nháp', 'store()', 'active')) +
    '</div>'
  if (d.kind === 'sim') graph()
}
function dropNode() {
  const ns = edit.data.nodes
  if (ns.length < 2 || ns.some((n) => n.options.some((o) => o.to === ns.length - 1)))
    return alert('Gỡ liên kết tới nút cuối trước.')
  ns.pop()
  form()
}
async function store() {
  const d = edit.data
  if (
    d.kind === 'map' &&
    Object.values(d.checks).some(
      (c) => !c.date || c.date < d.date || c.date > today() || !c.note.trim(),
    )
  )
    return alert('Kiểm tra ngày và kết quả theo dõi.')
  await commitChange({ op: 'store', id: edit.id, rev: edit.rev, data: d, origin: edit.origin })
}
async function commitChange(data) {
  if (app.inert) return
  app.inert = true
  try {
    await api('', data)
    await load()
  } finally {
    app.inert = false
  }
}
async function act(id, op) {
  const note = op === 'reject' ? prompt('Lý do trả lại') : ''
  if (op === 'reject' && !note) return
  if (op === 'publish' && !confirm('Đã kiểm tra quyền công bố, ẩn danh, nội dung và tệp?')) return
  await commitChange({ op, id, rev: row(id).rev, note, checked: true })
}
load()

let restoreDetails41 = false
window.addEventListener('beforeprint', () => {
  const more = document.querySelector('.civic38 .more41')
  if (more) {
    restoreDetails41 = !more.open
    more.open = true
  }
})
window.addEventListener('afterprint', () => {
  const more = document.querySelector('.civic38 .more41')
  if (more && restoreDetails41) more.open = false
  restoreDetails41 = false
})
