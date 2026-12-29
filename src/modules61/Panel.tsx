import { Inbox } from '@/mail36/Inbox'
import Import29 from '@/import29/Import29'
import { files } from '@/app/(frontend)/da-phuong-tien/catalog'
import { portalLabel } from '@/ctct/portalLabel'
import { extension } from '@/ctct/docs'
import { isAudio } from '@/ctct/radio/mp3'
import { lessons } from '@/seven/data'
import { refNames } from '@/seven/topic'
import {
  LayoutDashboard,
  ListChecks,
  ChartNoAxesColumn,
  Newspaper,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react'
import './admin7.css'
import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import { demo } from '@/modules61/quiz'
import {
  staff,
  ReviewFailure,
  decide,
  stats,
  choices,
  actions,
  current,
  headings,
} from '@/modules61/desk'
import { canReview, isAdmin } from '@/modules61/schema'
import { redirect } from 'next/navigation'
import { ChartColumn, ClipboardList, History } from 'lucide-react'
import '@/modules61/style.css'
async function sample() {
  'use server'
  const { user } = await staff()
  if (!canReview(user)) redirect('/admin/login')
  await demo()
  redirect('/kiem-tra')
}
async function save(f: FormData) {
  'use server'
  const { user } = await staff()
  if (!user) redirect('/admin/login')
  let ok = false
  let reason =
    f.get('step') === '2'
      ? 'Cần ghi lý do trả bài.'
      : 'Dữ liệu gửi lên không hợp lệ. Tải lại trang và thử lại.'
  try {
    ok = await decide(f, user)
  } catch (e) {
    const err = e as {
      name?: string
      status?: number
      data?: { errors?: { path?: string }[] }
      cause?: { code?: string }
    }
    const paths = Array.isArray(err?.data?.errors)
      ? err.data.errors
          .map((x) => x.path)
          .filter((x) => x && /^[a-zA-Z0-9_.-]+$/.test(x))
          .join(', ')
      : ''
    const labels: Record<string, string> = {
      slug: 'Đường dẫn',
      file: 'Tệp văn bản',
      title: 'Tiêu đề',
      code: 'Số hiệu',
      content: 'Nội dung',
      issued: 'Ngày ban hành',
      agency: 'Cơ quan ban hành',
      subject: 'Chủ đề',
      kind: 'Loại văn bản',
      source: 'Nguồn',
      transition: 'Trạng thái duyệt',
    }
    reason =
      e instanceof ReviewFailure
        ? e.message
        : paths
          ? 'Kiểm tra trường ' +
            paths
              .split(', ')
              .map((x) => labels[x] || x)
              .join(', ') +
            '. Xem giá trị thiếu, sai hoặc trùng.'
          : err?.status === 403
            ? 'Tài khoản không đủ quyền.'
            : err?.status === 423
              ? 'Bản ghi đang bị khóa. Đóng tab chỉnh sửa rồi thử lại.'
              : 'Payload từ chối thao tác. Xem dòng CT61 review trong nhật ký Docker.'
    console.error(
      'CT61 review',
      err?.name,
      err?.status,
      paths,
      err?.cause?.code,
      e instanceof Error ? e.message.slice(0, 250) : 'error',
    )
  }
  redirect('/admin/kiem-duyet?ok=' + Number(ok) + (ok ? '' : '&why=' + encodeURIComponent(reason)))
}
export async function Nav65() {
  const { user } = await staff()
  if (!user) return null
  return (
    <nav className="nav7">{canReview(user)&&<a href="/admin/kiem-duyet?ban=hop-thu">Hòm thư hỏi – đáp</a>}<a href="/admin/kiem-duyet?ban=url">Nhập từ URL</a><a href="/admin/kiem-duyet?ban=283">Thao trường &amp; dân vận</a>
      <a href="/admin">
        <LayoutDashboard /> Tổng quan
      </a>
      <a href="/admin/kiem-duyet">
        <ListChecks /> Kiểm duyệt
      </a>
      {canReview(user) && (
        <a href="/admin/bao-cao">
          <ChartNoAxesColumn /> Báo cáo
        </a>
      )}
      <a href="/" target="_blank" rel="noopener">
        <ArrowUpRight /> Mở website
      </a>
    </nav>
  )
}
type Props65 = { searchParams?: { ok?: string; why?: string; ban?: string; loc?: string } }
function Screen({ props, mode }: { props: AdminViewServerProps; mode: 'review' | 'report' }) {
  const { req, permissions, visibleEntities, locale } = props.initPageResult
  return (
    <DefaultTemplate
      req={req}
      user={req.user || undefined}
      payload={req.payload}
      i18n={req.i18n}
      locale={locale}
      permissions={permissions}
      visibleEntities={{ ...visibleEntities }}
      params={props.params}
      searchParams={props.searchParams}
    >
      <Panel mode={mode} searchParams={props.searchParams as Props65['searchParams']} />
    </DefaultTemplate>
  )
}
export function Review65(props: AdminViewServerProps) {
  return <Screen props={props} mode="review" />
}
export function Report65(props: AdminViewServerProps) {
  return <Screen props={props} mode="report" />
}
export async function Panel({
  searchParams,
  mode,
}: { mode: 'home' | 'review' | 'report' } & Props65) {
  const { user, db } = await staff()
  if (!user) redirect('/admin/login')
  const reviewer = canReview(user),
    p = (await searchParams) || {}
  if(mode==='review'&&p.ban==='hop-thu'){
    if(!reviewer)redirect('/admin')
    return <Inbox/>
  }
  if(mode==='review'&&p.ban==='url') return <Import29/>
  if(mode==='review'&&p.ban==='283') return <iframe style={{width:'100%',height:'90vh',border:0}} title="Điều hành 283" src="/ct27/index.html#admin"/>
  if (mode === 'report' && !reviewer) redirect('/admin')
  const [papers, posts, { docs: log }, s] = await Promise.all([
    db.find({
      collection: 'van-ban',
      draft: true,
      depth: 0,
      pagination: false,
      select: { title: true, updatedAt: true, _status: true },
    }),
    db.find({
      collection: 'posts',
      draft: true,
      depth: 1,
      pagination: false,
      select: { content: true, title: true, updatedAt: true, _status: true },
    }),
    db.find({ collection: 'nhat-ky-duyet', pagination: false, sort: '-id' }),
    reviewer && mode === 'report' ? stats() : null,
  ])
  const empty =
    mode === 'report' && reviewer && !(await db.count({ collection: 'de-thi' })).totalDocs
  const [teaching, published] =
    mode !== 'review' ? [[], []] : await Promise.all([lessons(db, true), lessons(db)])
  const alerts = published.filter((x) => x.links.changed.length)
  const drafts = [
    ...teaching.map((d) => ({ ...d, source: 'chuyen-de' })),
    ...papers.docs.map((d) => ({ ...d, links: null, source: 'van-ban' })),
    ...posts.docs.map((d) => ({ ...d, links: null, source: 'posts' })),
  ].filter((d) => d._status === 'draft' && d.title)
  const waiting = drafts.filter(
    (d) => current(log, d.source + '-' + d.id, d.updatedAt)?.action === 'Gửi duyệt',
  )
  const approved = drafts.filter(
    (d) => current(log, d.source + '-' + d.id, d.updatedAt)?.action === 'Phê duyệt',
  )
  const returned = drafts.filter(
    (d) => current(log, d.source + '-' + d.id, d.updatedAt)?.action === 'Trả bài',
  )
  const fresh = drafts.filter((d) => !current(log, d.source + '-' + d.id, d.updatedAt))
  const records = posts.docs
    .filter((x) => x.title)
    .map((x) => ({
      id: x.id,
      title: x.title,
      key: portalLabel(x.title),
      media: files(x.content?.root),
    }))
  const warnings = new Map<number, string>()
  const targets = new Map<number, string>()
  const index = new Map<string, (typeof records)[number]>()
  for (const x of records) {
    for (const key of [
      ...(x.key ? ['title:' + x.key] : []),
      ...x.media.map((m) => 'file:' + m.id),
    ]) {
      const other = index.get(key)
      if (!other) index.set(key, x)
      else if (other.id !== x.id) {
        const label = key.startsWith('title:')
          ? 'Trùng tiêu đề với bài #'
          : 'Dùng chung tệp với bài #'
        if (!warnings.has(x.id)) warnings.set(x.id, label + other.id + ' · ' + other.title)
        if (!warnings.has(other.id)) warnings.set(other.id, label + x.id + ' · ' + x.title)
      }
    }
    targets.set(
      x.id,
      [
        'Điểm tin tuần',
        x.media.some(isAudio) && 'Truyền thanh',
        x.media.some((m) => extension(m)) && 'Tài liệu',
        x.media.some((m) => m.mimeType?.startsWith('video/')) && 'Video',
      ]
        .filter(Boolean)
        .join(' · '),
    )
  }
  const role = isAdmin(user) ? 'Quản trị viên' : reviewer ? 'Chính trị viên' : 'Biên tập viên'
  return (
    <div className="m61 admin65 manage7">
      <header>
        <div>
          <small>Lữ đoàn PPK 283 / {role}</small>
          <h1>
            {mode === 'home'
              ? 'Bàn làm việc'
              : mode === 'review'
                ? 'Kiểm duyệt nội dung'
                : 'Thống kê và báo cáo'}
          </h1>
        </div>
        <a href={mode === 'home' ? '/admin/kiem-duyet' : '/admin'}>
          {mode === 'home' ? 'Mở kiểm duyệt →' : '← Tổng quan'}
        </a>
      </header>
      {mode === 'home' && (
        <>
          <div className="grid7">
            {[
              ['Chờ duyệt', waiting.length, '/admin/kiem-duyet?loc=2'],
              ['Đợi xuất bản', approved.length, '/admin/kiem-duyet?loc=3'],
              ['Cần chỉnh sửa', returned.length, '/admin/kiem-duyet?loc=4'],
              ['Đang soạn', fresh.length, '/admin/kiem-duyet?loc=1'],
            ].map(([name, value, url]) => (
              <a key={name} href={String(url)}>
                <span>{name}</span>
                <b>{value}</b>
              </a>
            ))}
          </div>
          <div className="create7">
            <a
              style={{ background: '#76192a', color: 'white' }}
              href="/admin/collections/posts/create"
            >
              <Newspaper size={17} /> Viết bài mới
            </a>
            <a href="/admin/collections/posts">Tất cả bài viết</a>
            <a href="/admin/collections/media">Kho tệp dùng chung</a>
            <a href="/diem-tin" target="_blank" rel="noopener">
              Điểm tin tuần ↗
            </a>
          </div>
          <p>
            Chèn tệp bằng khối Media trong bài. Khi xuất bản, PDF và DOCX vào kho tài liệu, âm thanh
            vào phòng nghe, video và bộ ảnh vào thư viện.
          </p>
        </>
      )}
      {mode !== 'report' && alerts.length > 0 && (
        <section id="alerts7">
          <h2>
            <ShieldAlert /> Rà soát nguồn · {alerts.length}
          </h2>
          {alerts.length === 0 ? (
            <p>Không có chuyên đề đã xuất bản cần rà soát.</p>
          ) : (
            <p>
              Đã tạm ẩn các chuyên đề dưới đây. Mở từng chuyên đề, đối chiếu và sửa nội dung, lưu
              nháp rồi gửi duyệt lại.
            </p>
          )}
          {alerts.map((d) => (
            <article key={d.id}>
              <a href={'/admin/collections/chuyen-de/' + d.id}>{d.title} ↗</a>
              <p>
                {d.links.changed
                  .map(
                    (k) =>
                      refNames[k] +
                      (d.links.missing.includes(k) ? ' không còn khả dụng' : ' đã thay đổi'),
                  )
                  .join(' · ')}
              </p>
            </article>
          ))}
        </section>
      )}
      {p.ok && (
        <p role="alert">
          {p.ok === '1'
            ? 'Đã ghi nhận thao tác.'
            : 'Chưa lưu. ' +
              (typeof p.why === 'string' ? p.why.slice(0, 240) : 'Tải lại trang và thử lại.')}
        </p>
      )}
      {mode === 'home' && (
        <div className="columns61">
          <section>
            <h2>Hàng đợi biên tập</h2>
            {[...returned, ...waiting, ...approved, ...fresh].slice(0, 6).map((d) => (
              <article key={d.source + d.id}>
                <a href={'/admin/collections/' + d.source + '/' + d.id}>{d.title}</a>
                <p>
                  {current(log, d.source + '-' + d.id, d.updatedAt)?.action || 'Nháp'} ·{' '}
                  {new Date(d.updatedAt).toLocaleDateString('vi-VN')}
                  {' · '}
                  {current(log, d.source + '-' + d.id, d.updatedAt)?.actor}
                </p>
                <p>
                  {current(log, d.source + '-' + d.id, d.updatedAt)?.note}{' '}
                  {d.source === 'posts' && warnings.get(d.id)}
                </p>
                {fresh.includes(d) && (
                  <form action={save}>
                    <input type="hidden" name="collection" value={d.source} />
                    <input type="hidden" name="id" value={d.id} />
                    <input type="hidden" name="rev" value={d.updatedAt} />
                    <button name="step" value="0">
                      Gửi duyệt
                    </button>
                  </form>
                )}
              </article>
            ))}
            <a href="/admin/kiem-duyet">Xem tất cả ({drafts.length}) →</a>
          </section>
          <section>
            <h2>Hoạt động gần đây</h2>
            {log
              .filter((x) => !x.target?.startsWith('chuyen-de-'))
              .slice(0, 4)
              .map((l) => (
                <article key={l.id}>
                  <small>{l.action}</small>
                  <p>{l.title}</p>
                  {l.actor}
                </article>
              ))}
            <a href="/admin/collections/nhat-ky-duyet">Lịch sử →</a>
          </section>
        </div>
      )}
      {s && mode === 'report' && (
        <>
          <div className="metrics61">
            {s.metrics.map(([title, n]) => (
              <div key={title}>
                <b>{n}</b>
                {title}
              </div>
            ))}
          </div>
          <section>
            <a style={{ float: 'right' }} href="/admin/bao-cao/csv">
              Tải báo cáo CSV ↓
            </a>
            <h2>
              <ChartColumn /> Kết quả kiểm tra
            </h2>
            {s.rows.length ? (
              <table>
                <thead>
                  <tr>
                    {headings.map((x) => (
                      <th key={x}>{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.rows.map((r) => (
                    <tr key={r[0]}>
                      {r.map((x, i) => (
                        <td key={i}>{x}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div>
                <p>Chưa có lượt thi.</p>
                {empty && (
                  <form action={sample}>
                    <button>Tạo và mở đề mẫu 2 câu</button>
                  </form>
                )}
              </div>
            )}
          </section>
        </>
      )}
      {mode === 'review' && (
        <div className="columns61">
          <section>
            <h2>
              <ClipboardList /> Nội dung đang soạn · {drafts.length}
            </h2>
            <p>Mở tiêu đề để xem nội dung. Khi sửa bản nháp, hãy gửi duyệt lại phiên bản mới.</p>
            <nav style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
              {['Tất cả', 'Nháp', 'Chờ duyệt', 'Đã duyệt', 'Trả bài'].map((t, i) => (
                <a
                  style={{ textDecoration: Number(p.loc || 0) === i ? 'underline' : 'none' }}
                  key={t}
                  href={'/admin/kiem-duyet?loc=' + i}
                >
                  {t}
                </a>
              ))}
            </nav>
            {drafts.map((d) => {
              const key = d.source + '-' + d.id,
                last = current(log, key, d.updatedAt)
              if (
                Number(p.loc) &&
                Number(p.loc) !==
                  1 + ['', 'Gửi duyệt', 'Phê duyệt', 'Trả bài'].indexOf(last?.action || '')
              )
                return null
              return (
                <article key={key}>
                  <small>
                    {d.source === 'posts'
                      ? 'Bài viết'
                      : d.source === 'chuyen-de'
                        ? 'Chuyên đề'
                        : 'Văn bản'}{' '}
                    ·{' '}
                    {last?.action === 'Gửi duyệt'
                      ? 'Chờ duyệt'
                      : last?.action === 'Phê duyệt'
                        ? 'Đã duyệt'
                        : last?.action || 'Nháp'}
                  </small>
                  <h3>
                    <a href={'/admin/collections/' + d.source + '/' + d.id}>{d.title} ↗</a>
                  </h3>
                  {d.links && d.links.changed.length > 0 && (
                    <p role="alert">
                      Kiểm tra {d.links.changed.map((k) => refNames[k]).join(', ')} và lưu lại bản
                      nháp.
                    </p>
                  )}
                  {d.source === 'posts' && (
                    <>
                      <p>Phân phối · {targets.get(d.id)}</p>
                      {warnings.has(d.id) && (
                        <p role="alert">{warnings.get(d.id)}. Kiểm tra trước khi đăng.</p>
                      )}
                    </>
                  )}
                  {last && (
                    <p>
                      {last.action} · {last.actor}
                    </p>
                  )}
                  {last?.note && <p>{last.note}</p>}
                  <form action={save}>
                    <input type="hidden" name="collection" value={d.source} />
                    <input type="hidden" name="id" value={d.id} />
                    <input type="hidden" name="rev" value={d.updatedAt} />
                    {choices(last?.action || '', reviewer).includes(2) && (
                      <textarea
                        name="note"
                        placeholder="Ý kiến (bắt buộc khi trả bài)"
                        aria-label="Ý kiến"
                        maxLength={800}
                      />
                    )}
                    {choices(last?.action || '', reviewer).map((i) => (
                      <button type="submit" key={i} name="step" value={i}>
                        {actions[i]}
                      </button>
                    ))}
                  </form>
                </article>
              )
            })}
          </section>
          <section>
            <h2>
              <History /> Lịch sử duyệt
            </h2>
            <a href="/admin/collections/nhat-ky-duyet">Xem toàn bộ →</a>
            {log.slice(0, 15).map((l) => (
              <article key={l.id}>
                <small>
                  {new Date(l.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
                </small>
                <p>
                  {l.actor} · <strong>{l.action}</strong>
                </p>
                <b>{l.title}</b>
                {l.note && <p>{l.note}</p>}
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  )
}
