const cases = [
  [
    'Tư tưởng',
    'Sinh hoạt',
    'Xử lý vướng mắc trong sinh hoạt tiểu đội',
    'Trong buổi sinh hoạt tổ, chiến sĩ A có biểu hiện uể oải, phát biểu có tính chất né tránh nhiệm vụ được giao, cho rằng tiểu đội phân công không công bằng. Các chiến sĩ khác bắt đầu bàn tán. Với vai trò Tiểu đội trưởng, đồng chí xử lý thế nào?',
    'Phê bình ngay trước tiểu đội và yêu cầu viết bản tự kiểm điểm.',
    'Lắng nghe ý kiến, ổn định trật tự. Sau buổi sinh hoạt, gặp riêng chiến sĩ A để tìm hiểu nguyên nhân, đối chiếu bảng phân công và giải thích thấu đáo.',
    'Chuyển nhiệm vụ cho người khác để giữ yên trật tự rồi chờ cấp trên giải quyết.',
    'Đối chiếu lịch phân công trước khi kết luận. Tách việc góp ý chung khỏi trao đổi cá nhân.',
  ],
  [
    'Điều lệnh',
    'Quân chính',
    'Giải quyết quân nhân vi phạm giờ giấc tác phong',
    'Một quân nhân đến tập trung muộn nhiều lần. Lần này đồng chí báo vừa hoàn thành việc đột xuất. Bạn xử lý ra sao?',
    'Xác minh nhiệm vụ, nghe giải trình và báo cáo người có thẩm quyền theo quy định của đơn vị.',
    'Bỏ qua tất cả các lần đi muộn.',
    'Tự đặt hình thức xử phạt ngay tại chỗ.',
    'Kiểm tra giờ tập trung, nhiệm vụ được giao và thẩm quyền xử lý.',
  ],
  [
    'Tư tưởng',
    'Đời sống',
    'Chiến sĩ mới gặp khó khăn tâm lý khi huấn luyện dã ngoại',
    'Một chiến sĩ mới thường xuyên mất ngủ, ít trò chuyện và khó tập trung. Đồng chí sẽ làm gì?',
    'Yêu cầu kể chuyện riêng trước tập thể.',
    'Để đồng chí tự giải quyết.',
    'Trao đổi riêng, lắng nghe và kết nối với cán bộ phụ trách, quân y để được hỗ trợ.',
    'Tôn trọng đời tư và chủ động tìm hỗ trợ khi sức khỏe bị ảnh hưởng.',
  ],
  [
    'Kỷ luật',
    'Quản lý',
    'Chấn chỉnh sử dụng thiết bị liên lạc ngoài giờ quy định',
    'Một chiến sĩ sử dụng điện thoại ngoài giờ cho phép và nói gia đình có việc gấp. Đồng chí xử lý thế nào?',
    'Tự kiểm tra mọi tin nhắn riêng tư.',
    'Nhắc quy định, xác minh nhu cầu khẩn cấp và hỗ trợ liên lạc qua kênh được phép.',
    'Cho phép tùy ý sử dụng từ nay.',
    'Xem nội quy quản lý thiết bị và quy trình liên hệ khẩn cấp.',
  ],
  [
    'Dân vận',
    'Địa phương',
    'Phối hợp giải quyết va chạm giữa chiến sĩ và thanh niên địa phương',
    'Hai bên tranh cãi sau một hoạt động giao lưu. Người xung quanh bắt đầu tụ tập. Đồng chí chọn cách nào?',
    'Giữ an toàn, giảm căng thẳng, báo cáo chỉ huy và phối hợp với địa phương làm rõ sự việc.',
    'Kết luận lỗi của một bên trước khi xác minh.',
    'Đưa video lên mạng để lấy ý kiến.',
    'Ưu tiên an toàn, phối hợp đúng thẩm quyền và tôn trọng quyền riêng tư.',
  ],
  [
    'An toàn',
    'Thao trường',
    'Đảm bảo an toàn khi xử lý tình huống bắn đạn thật',
    'Trong buổi huấn luyện, một học viên báo phát hiện dấu hiệu mất an toàn. Đồng chí cần làm gì?',
    'Đợi hết buổi mới báo cáo.',
    'Yêu cầu học viên tự xử lý sự cố.',
    'Dừng hoạt động có nguy cơ, báo ngay người phụ trách và tuân thủ quy trình an toàn đã được phê duyệt.',
    'Ưu tiên phòng ngừa tai nạn, tuân thủ chỉ huy và quy định an toàn tại chỗ.',
  ],
]
export const groups = cases.map((c) => c.slice(0, 2))
export const exercises = cases.map(([category, sub, title, body, a, b, c, hint], i) => ({
  id: 'case48-' + i,
  kind: 'sim',
  title,
  demo: true,
  context: '',
  nodes: [
    {
      body,
      seconds: 300,
      options: [a, b, c].map((text, k) => ({ text, to: k + 1 })),
      hint,
      inject: '',
    },
    ...[a, b, c].map((text, k) => ({
      body:
        (k === [1, 0, 2, 1, 0, 2][i] ? 'Phương án phù hợp. ' : 'Cần cân nhắc lại. ') +
        hint +
        ' Phương án gợi ý: ' +
        [a, b, c][[1, 0, 2, 1, 0, 2][i]],
      seconds: 0,
      options: [],
      hint: '',
      inject: '',
    })),
  ],
}))
