'use client'
import { Trash2 } from 'lucide-react'
export function ClearHistory({ action }: { action: () => Promise<void> }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (
          !confirm(
            'Bỏ liên kết với toàn bộ lịch sử trên trình duyệt này? Không thể khôi phục trên máy này. Báo cáo quản trị vẫn giữ kết quả.',
          )
        )
          e.preventDefault()
      }}
    >
      <button>
        <Trash2 /> Xóa lịch sử trên máy này
      </button>
    </form>
  )
}
