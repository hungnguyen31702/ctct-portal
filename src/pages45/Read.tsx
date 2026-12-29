'use client'
import { useState, useEffect, type ReactNode } from 'react'
import { Headphones, Focus, Bookmark, Printer, Share2, Play, Pause } from 'lucide-react'
import Link from 'next/link'
import { Scale45 } from './Radio'
import { useRadio, Wave, fmt, type Track } from '@/radio33/Player'
import './press.css'
export function Read45({
  children,
  title,
  slug,
  text,
  href,
  name,
  preview,
  file,
  track,
  related,
}: {
  children: ReactNode
  title: string
  slug: string
  text: string
  href: string
  name: string
  preview: boolean
  file?: { title: string; ext: string; url: string }
  track?: Track
  related: boolean
}) {
  const [size, font] = useState(16),
    [focus, solo] = useState(false),
    [saved, save] = useState(false),
    [talk, read] = useState(false),
    [msg, say] = useState(''),
    [quiz, open] = useState(false),
    [answers, answer] = useState<string[]>([])
  const key = 'saved45:' + slug,
    p = useRadio(),
    active = p.track?.id === track?.id
  const lines = text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 10)
    .slice(0, 3)
  if (!lines.length) lines.push(title)
  const quizLines = lines.filter((l) => l.split(' ').length > 7).slice(0, 2)
  const questions = quizLines.map((l) => {
    const t = l.split(' '),
      n = Math.min(6, Math.floor(t.length / 2))
    return [
      'Điền phần còn thiếu: ' + t.slice(0, n).join(' ') + ' … ' + t.slice(n + 3, n + 10).join(' '),
      t.slice(n, n + 3).join(' '),
      t.slice(0, 3).join(' '),
    ]
  })
  if (questions.length < 2)
    questions.push(['Bài thuộc chuyên mục nào?', name, 'Thông báo kỹ thuật'])
  if (questions.length < 2)
    questions.push(['Tiêu đề của bài là gì?', title, 'Hướng dẫn cài đặt hệ thống'])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') solo(false)
    }
    window.addEventListener('keydown', esc)
    try {
      if (!preview) {
        save(!!localStorage.getItem(key))
        const stats = JSON.parse(localStorage.getItem('reads45') || '{}'),
          path = '/posts/' + slug
        stats[path] = [
          ...(stats[path] || []).filter((v: number) => v > Date.now() - 604800000),
          Date.now(),
        ].slice(-100)
        localStorage.setItem('reads45', JSON.stringify(stats))
      }
    } catch {}
    return () => {
      window.removeEventListener('keydown', esc)
      window.speechSynthesis?.cancel()
    }
  }, [key, preview, slug])
  function speak() {
    if (!window.speechSynthesis) return say('Trình duyệt chưa hỗ trợ đọc tiếng Việt.')
    speechSynthesis.cancel()
    if (talk) return read(false)
    if (p.playing) p.toggle()
    const voice = new SpeechSynthesisUtterance(title + '. ' + text)
    voice.lang = 'vi-VN'
    voice.onend = () => read(false)
    voice.onerror = () => {
      read(false)
      say('Chưa đọc được bài. Kiểm tra giọng tiếng Việt trên máy.')
    }
    read(true)
    speechSynthesis.speak(voice)
  }
  return (
    <div className="press45 reader45" data-focus={focus}>
      <Scale45 />
      <section>
        <div>
          <button disabled={size <= 12} onClick={() => font(size - 2)}>
            A−
          </button>{' '}
          /{' '}
          <button disabled={size >= 30} onClick={() => font(size + 2)}>
            A+
          </button>
        </div>
        <button onClick={speak}>
          <Headphones />
          {talk ? 'Dừng đọc' : 'Nghe bài'}
        </button>
        <button onClick={() => solo(!focus)}>
          <Focus />
          {focus ? 'Thoát' : 'Đọc tập trung'}
        </button>
        {!preview && (
          <button
            aria-pressed={saved}
            onClick={() => {
              try {
                if (saved) localStorage.removeItem(key)
                else localStorage.setItem(key, JSON.stringify({ title, href: location.pathname }))
                save(!saved)
              } catch {
                say('Không thể lưu trên máy này.')
              }
            }}
          >
            <Bookmark />
            {saved ? 'Đã lưu' : 'Lưu bài'}
          </button>
        )}
        <button onClick={() => window.print()}>
          <Printer /> In A4
        </button>
        {!preview && (
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href)
                say('Đã sao chép liên kết')
              } catch {
                prompt('Sao chép liên kết', location.href)
              }
            }}
          >
            <Share2 /> Chia sẻ
          </button>
        )}
        <small role="status">{msg}</small>
      </section>
      <main style={{ fontSize: size + 'px' }}>
        <Link href={href}>Tin đơn vị　/　{name}</Link>
        {children}
        {lines.length > 0 && (
          <section>
            <b>★　TÓM TẮT 30 GIÂY</b>
            <ul>
              {lines.map((s, i) => (
                <li key={i}>
                  {s.slice(0, 215)}
                  {s.length > 215 ? '…' : ''}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <aside>
        <b>LIÊN KẾT TRONG HỆ THỐNG</b>
        <section>
          <b>{file ? 'Tài liệu đính kèm' : 'Tra cứu văn bản'}</b>
          <p>{file?.title || 'Tìm tài liệu theo chủ đề bài viết trong kho văn bản.'}</p>
          <Link className="red45" href={file?.url || '/tai-lieu'}>
            {file ? 'Mở ' + file.ext : 'Kho tài liệu'} ↗
          </Link>
        </section>
        {track && (
          <section>
            <b>{related ? 'Bản thu liên quan' : 'Bản thu mới nhất'}</b>
            <p>{track.title}</p>
            <button
              onClick={() => {
                if (talk) speak()
                if (active) p.toggle()
                else p.start(track, [track])
              }}
            >
              {active && p.playing ? <Pause /> : <Play />}
              <Wave active={active} />
              {active ? fmt(p.time) + ' / ' + fmt(p.duration) : 'Nghe'}
            </button>
          </section>
        )}
        <section>
          <b>Kiểm tra nhanh kiến thức</b>
          <p>Ôn lại nội dung vừa đọc.</p>
          <button className="red45" onClick={() => open(!quiz)}>
            {quiz ? 'Đóng' : 'Làm 2 câu ôn tập →'}
          </button>
          {quiz &&
            questions.map(([q, a, b], i) => (
              <div key={q}>
                <p>{q}</p>
                {(i ? [b, a] : [a, b]).map((x) => (
                  <button
                    key={x}
                    onClick={() => answer((old) => Object.assign([...old], { [i]: x }))}
                  >
                    {x}
                  </button>
                ))}
                {answers[i] && (answers[i] === a ? 'Đúng' : 'Thử lại')}
              </div>
            ))}
        </section>
      </aside>
    </div>
  )
}
