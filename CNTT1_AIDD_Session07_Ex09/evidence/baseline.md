# Kiểm tra bản gốc trước khi đổi quy tắc

Ngày 15/12/2026, chạy giao diện gốc bằng Chrome với API sao chép nguyên trạng từ `server/`, dùng SQLite riêng. Bốn lần đặt mới dùng bốn ngày khác nhau để tránh trùng lịch. Đối chiếu [spec cũ](spec-before.md), [plan cũ](plan-before.md) và [phản hồi API cùng các dòng SQLite](before.json).

| Tiêu chí cũ | Phải thấy | Thực tế tại Phòng Sen | Kết quả |
|---|---|---|---|
| 1. Giới hạn trên | Chấp nhận 120 phút, từ chối 121 phút | [16/12, 09:00–11:00](01-old-120.png) báo “Đã đặt phòng” (201). [17/12, 09:00–11:01](02-old-121.png) báo tối đa 2 giờ (400), không thêm lịch. | Đạt |
| 2. Giới hạn dưới | Chấp nhận 15 phút, từ chối 14 phút | [18/12, 09:00–09:15](03-old-15.png) báo “Đã đặt phòng” (201). [19/12, 09:00–09:14](04-old-14.png) báo ít nhất 15 phút (400), không thêm lịch. | Đạt |
| 3. Đổi giờ | Từ chối 08:00–12:00, giữ lịch 09:00–10:00 | [Trước khi lưu](05-old-before-edit.png), “Họp nhóm tuần” ngày 14/12 có mã 1. API trả 200, đánh dấu hủy mã 1 và tạo mã 6. [Sau khi tải lại](06-old-after-edit.png), lịch hiển thị 08:00–12:00. | **Không đạt** |

**Kết luận** — Đạt 2/3 tiêu chí. Nhánh đặt mới gọi `checkDuration`. Nhánh đổi giờ chỉ kiểm tra thứ tự giờ và trùng lịch trước khi ghi. Cần kiểm tra cả giới hạn dưới và giới hạn trên khi đổi giờ, trước khi hủy lịch gốc.
