# CNTT1 · Session 07 · Bài 09 — Yêu cầu đổi giữa chừng

Phòng Mai cho phép đặt tối đa **4 giờ**. Phòng Sen và Phòng Trúc giữ mức **2 giờ**. Mỗi lịch dài ít nhất **15 phút**. Cả đặt mới và đổi giờ đều dùng các giới hạn này.

## Thứ tự thực hiện

Các mốc dưới đây là giờ Việt Nam ngày 15/12/2026, lấy từ tệp kết quả và thời điểm lưu tài liệu, mã nguồn.

| Giờ | Bước | Kết quả và tài liệu |
|---|---|---|
| 10:25 | Kiểm bản cũ | [Ba tiêu chí và 6 ảnh](evidence/baseline.md). Đạt 2/3. Tiêu chí 3 không đạt vì đổi lịch Sen thành 4 giờ vẫn thành công và lịch cũ bị hủy. |
| 10:33 | Sửa spec | Từ [tin nhắn của chị Linh](app/docs/change-request.md) và [spec cũ](evidence/spec-before.md), chốt [5 tiêu chí mới](app/docs/specs/duration-limit.md). |
| 10:34 | Lập lại plan | [Kế hoạch mới](app/docs/plans/duration-limit.md) bổ sung cách sửa lỗi đổi giờ và cách kiểm lại so với [kế hoạch cũ](evidence/plan-before.md). |
| 10:35–10:36 | Sửa code | [Hàm kiểm thời lượng](app/server/duration.js) và [hai nhánh API](app/server/index.js) kiểm tra trước khi ghi. [Bộ kiểm thử](app/test/duration.test.js) dùng SQLite trong bộ nhớ. |
| 10:37 | Kiểm bản mới | Chạy trên Chrome, tải lại danh sách và [đối chiếu dữ liệu](evidence/after.json). Bộ kiểm thử API đạt [39/39](evidence/tests.txt). [Build thành công](evidence/build.txt). |

[Nhật ký giao việc theo mẫu](ai-log.md) ghi lại lời giao, các quyết định và phần kiểm thử đã điều chỉnh.

<a id="kiem-thu"></a>
## Bảng kiểm thử theo đề

| Phòng | Thao tác | Thời lượng | Phải thấy | Thấy |
|---|---|---|---|---|
| Phòng Mai | Đặt mới ngày 16/12, 08:00–12:00 | 4 giờ | Thành công | **Đạt.** [Đã đặt phòng](evidence/08-new-mai-240.png) (201). Sau khi tải lại, [Đào tạo nhân viên](evidence/09-new-mai-saved.png) hiển thị đúng 08:00–12:00, mã 7. |
| Phòng Sen | Đổi “Họp kế hoạch” ngày 16/12 từ 09:00–11:00 sang 09:00–11:01 | 2 giờ 1 phút | Từ chối, lịch cũ còn | **Đạt.** [Mỗi lịch dài tối đa 2 giờ](evidence/10-new-sen-121.png) (400). [Sau khi tải lại](evidence/11-new-sen-reloaded.png), mã 4 vẫn là 09:00–11:00. Dữ liệu vẫn có 7 dòng, lịch gốc chưa bị hủy. |

## Kiểm tra bổ sung

- **AC1–AC3** — Thử đặt mới và đổi giờ ở cả ba phòng tại 14, 15, 120, 121, 240 và 241 phút. Ví dụ, [Mai 4 giờ 1 phút](evidence/13-new-mai-241.png) bị từ chối và báo giới hạn 4 giờ.
- **AC4** — Thử lại lỗi số 3. [Lịch Sen 09:00–10:00](evidence/14-new-sen-240.png) không đổi khi đề nghị 08:00–12:00. Mã 8 vẫn hoạt động.
- **AC5** — Giữ lại lịch Sen 4 giờ mã 6 do [bản cũ tạo sai](evidence/06-old-after-edit.png). [Khi mở bản mới](evidence/07-new-old-bookings.png), lịch vẫn giữ chỗ. [Đổi sang 3 giờ](evidence/12-new-legacy-180.png) bị từ chối. Trong bộ kiểm thử độc lập, đặt trùng trả 409 và đổi còn 2 giờ thành công. Đây là cách xử lý đã chốt cho trường hợp người dùng chủ động sửa lịch dài.

## Chạy và kiểm tra lại

Dùng Node.js từ 22.13. Trong thư mục bài nộp, mở terminal thứ nhất và chạy

~~~sh
cd app
npm ci
npm test
npm run build
npm run server
~~~

Mở terminal thứ hai tại cùng thư mục bài nộp và chạy

~~~sh
cd app
npm run dev
~~~

Mở `http://localhost:5190`. Chọn Phòng Mai và đặt 08:00–12:00 ngày còn trống. Vào **Lịch của tôi**, chọn một lịch Sen, nhấn **Đổi giờ**, nhập 09:00–11:01 rồi **Lưu giờ**. Tải lại và mở **Lịch của tôi** để so sánh với lịch ban đầu. Dùng `npm run show:bookings` trong `app/` để xem cả dòng đã hủy.

Ảnh được chụp trên cơ sở dữ liệu thử riêng, dùng tiếp dữ liệu từ lần kiểm bản cũ. Bản nộp khởi tạo dữ liệu mẫu khi chạy lần đầu nên mã lịch có thể khác trong ảnh.
