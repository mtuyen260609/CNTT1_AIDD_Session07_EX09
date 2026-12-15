# Kế hoạch cập nhật giới hạn theo phòng

Căn cứ vào [spec đã sửa](../specs/duration-limit.md) và [kết quả kiểm bản cũ](../../../evidence/baseline.md). Tiêu chí cũ số 3 thất bại vì nhánh đổi giờ bỏ qua kiểm tra thời lượng. Chỉ tăng mức trần khi đặt mới sẽ để sót lỗi này.

| Bước | Tệp dự kiến | Việc cần làm | Cách kiểm |
|---|---|---|---|
| 1 | `server/duration.js` | Dùng chung một hàm cho hai thao tác. Nhận mã phòng, tính chênh lệch phút. Mức sàn là 15, trần của Mai (mã 3) là 240, Sen và Trúc là 120. Thông báo nêu đúng giới hạn. | AC1–AC3 với 14, 15, 120, 121, 240, 241 phút. Kiểm cả mã phòng dạng chuỗi từ biểu mẫu và số từ SQLite. |
| 2 | `server/index.js`, nhánh đặt mới | Truyền phòng được chọn vào hàm trước khi kiểm trùng và thêm lịch. | Đặt Mai 4 giờ thành công, thêm 1 phút bị từ chối. Thử tương tự với mốc 2 giờ tại Sen, Trúc. |
| 3 | `server/index.js`, nhánh đổi giờ | Sửa lỗi tiêu chí cũ số 3. Đọc lịch đang hoạt động, dùng phòng của lịch đó để kiểm trước khi hủy và tạo dòng thay thế. Giữ giao dịch hiện có và không cập nhật hàng loạt lịch cũ. | AC2–AC5. Đổi Sen sang 121 phút và 4 giờ đều phải báo lỗi. So sánh toàn bộ dữ liệu trước và sau khi từ chối. Kiểm cả đổi hợp lệ và trường hợp lịch cũ quá dài. |
| 4 | `server/db.js`, `server/index.js`, `test/duration.test.js`, `package.json` | Tạo kiểm thử API dùng SQLite trong bộ nhớ và cổng riêng. Kiểm cả hai thao tác, hai đầu mút, trùng giờ và lịch cũ. | Chạy `npm test` và `npm run build`. Không ghi vào cơ sở dữ liệu sử dụng hằng ngày. |
| 5 | `evidence/`, `ai-log.md`, `README.md` | Thử qua giao diện, tải lại danh sách, chụp ảnh. Đối chiếu kết quả với dữ liệu đã lưu. | Ghi đủ hai dòng trong bảng của đề, liên kết ảnh, soát ba phần nhật ký và các tệp nộp trước khi commit. |
