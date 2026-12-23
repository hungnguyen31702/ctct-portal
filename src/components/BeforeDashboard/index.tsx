import React from 'react'
export default function BeforeDashboard() {
  return (
    <section
      style={{
        background: '#661723',
        borderTop: '3px solid #bd9344',
        padding: '22px 30px',
        marginBottom: 24,
        color: 'white',
      }}
    >
      <small style={{ letterSpacing: 2 }}>LỮ ĐOÀN PPK 283</small>
      <h2 style={{ margin: '8px 0 16px' }}>Công tác chính trị</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
        {Object.entries({
          '/nghiep-vu': 'Bàn biên tập và báo cáo',
          '/admin/collections/posts/create': 'Soạn bài',
          '/admin/collections/van-ban/create': 'Nhập văn bản',
          '/admin/collections/cau-hoi': 'Ngân hàng câu hỏi',
          '/admin/collections/de-thi': 'Tạo đề',
          '/': 'Xem website',
        }).map(([href, t]) => (
          <a style={{ color: 'white', textDecoration: 'underline' }} key={href} href={href}>
            {t}
          </a>
        ))}
      </div>
    </section>
  )
}
