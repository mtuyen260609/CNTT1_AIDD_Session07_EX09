# Nhật ký giao việc

## 1. Lời giao đã dùng

Các dòng 1a–1d trích nguyên văn từng phần của cùng một yêu cầu. Các thao tác giao diện được thực hiện tự động trên Chrome và đối chiếu với API, SQLite.

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1a | Thử đủ ba tiêu chí của spec cũ, ghi tiêu chí không đạt. | [Biên bản bản gốc](evidence/baseline.md) và 6 ảnh. Tiêu chí 1, 2 đạt. Tiêu chí 3 không đạt. | Thử đặt 120, 121, 15 và 14 phút vào các ngày khác nhau. Đổi lịch Sen 09:00–10:00 thành 08:00–12:00 rồi tải lại. API trả 200 và thay lịch mã 1 bằng mã 6. |
| 1b | Cùng agent sửa spec theo tin nhắn mới. Chốt thêm ít nhất một trường hợp tin nhắn chưa nói (ví dụ chuyện gì xảy ra với lịch dài đã có). | [Spec mới](app/docs/specs/duration-limit.md) gồm 5 tiêu chí và cách xử lý lịch dài khi người dùng đổi giờ. | Đọc [tin nhắn](app/docs/change-request.md), so sánh với [spec cũ](evidence/spec-before.md). Kiểm tra mức tối thiểu 15 phút và giới hạn từng phòng cho cả hai thao tác. |
| 1c | Lập lại plan, có cả việc sửa chỗ không đạt ở bước 1. | [Plan mới](app/docs/plans/duration-limit.md), bước 3 sửa lỗi đổi giờ. | Đối chiếu với tiêu chí 3 cũ. Kiểm tra thời lượng phải diễn ra trước khi đánh dấu hủy lịch gốc. |
| 1d | Cho agent làm, rồi tự thử: | Một hàm kiểm thời lượng dùng chung, kiểm thử API và [bảng thực tế](README.md#kiem-thu). | Xem [Mai 4 giờ](evidence/08-new-mai-240.png), [Sen 121 phút](evidence/10-new-sen-121.png) và [lịch sau khi tải lại](evidence/11-new-sen-reloaded.png). Đối chiếu [dữ liệu trước và sau khi đổi](evidence/after.json). |
| 2 | phải đủ các mục đc yêu cầu trong yêu cầu bài toàn mới được nộp kiểm tra kĩ để không bị thiếu mất yêu cầu nào | Danh sách đối chiếu yêu cầu, ảnh và báo cáo trong [README](README.md). | Đối chiếu ba phần nhật ký với mẫu, mở ảnh, kiểm tra liên kết, chạy lại bộ kiểm thử và build từ bản đóng gói. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Đặt mới hoặc đổi giờ | Mai nhận 15–240 phút. Sen và Trúc nhận 15–120 phút. Nhận cả hai mốc. | Chị Linh thay đổi mức tối đa của Mai. Quy định về thời lượng tối thiểu vẫn còn hiệu lực. |
| Lịch dài đã có | Giữ lịch và chỗ đã đặt. Khi người dùng đổi giờ, kiểm tra khoảng mới theo phòng gốc. | Tôn trọng lịch đã đặt, đồng thời áp dụng quy tắc mới cho lần thay đổi tiếp theo. |
| Đổi giờ bị từ chối | Không hủy dòng cũ hoặc tạo dòng mới. | Người dùng phải còn lịch hợp lệ sau khi thử giờ khác. |
| Kiểm tra thời lượng và trùng giờ | Dùng các ngày riêng cho từng mốc đặt mới, kiểm tra cả mã phản hồi và dữ liệu. | Tránh nhầm lỗi trùng phòng (409) với lỗi thời lượng (400). |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- **Lệch gì** — Bộ kiểm thử đầu tiên lặp lại ca 121 phút của Sen và Trúc, thiếu một số mốc so sánh giữa các phòng.
- **Phát hiện bằng cách nào** — Khi đọc tên từng ca trong lần chạy đầu, cùng thao tác 09:00–11:01 xuất hiện hai lần cho mỗi phòng này.
- **Đã xử lý và kiểm lại ra sao** — Thay ca lặp bằng các mốc còn thiếu. Cả đặt mới và đổi giờ đều thử 14, 15, 120, 121, 240, 241 phút cho từng phòng. [Kết quả kiểm thử](evidence/tests.txt) ghi 39 ca đạt, gồm 36 ca thời lượng và 3 ca kiểm tra lỗi cũ, lịch dài và dữ liệu không hợp lệ hoặc trùng giờ.
