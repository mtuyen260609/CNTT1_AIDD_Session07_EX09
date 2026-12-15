# Giới hạn thời lượng theo phòng

## Mục tiêu và phạm vi

Theo [tin nhắn của chị Linh](../change-request.md), Phòng Mai cần đủ thời gian cho buổi đào tạo. Giới hạn dưới vẫn là 15 phút. Áp dụng cùng quy tắc khi **đặt mới** và **đổi giờ**. Không đặt hạn mức theo người.

| Phòng | Tối thiểu | Tối đa |
|---|---:|---:|
| Sen | 15 phút | 2 giờ (120 phút) |
| Trúc | 15 phút | 2 giờ (120 phút) |
| Mai | 15 phút | 4 giờ (240 phút) |

## Hành vi

- Tính theo phút trong cùng ngày, nhận cả hai đầu mút. Giờ kết thúc phải sau giờ bắt đầu. Lịch hợp lệ vẫn phải qua kiểm tra trùng giờ.
- Khi đặt mới, dùng phòng được chọn. Khi đổi giờ, dùng phòng của lịch đang lưu. Chỉ thay đổi giờ, giữ nguyên phòng, ngày, người đặt và nội dung.
- Quá ngắn hoặc quá dài thì trả HTTP 400 và hiện thông báo tiếng Việt nêu rõ mức tối thiểu hoặc tối đa tương ứng. Không thêm lịch, không đánh dấu hủy lịch gốc. Khi đổi thành công, đánh dấu hủy dòng cũ và tạo lịch mới trong cùng giao dịch.
- Giữ nguyên mọi lịch đã đặt khi cập nhật ứng dụng. Lịch chưa hủy vẫn hiển thị và giữ chỗ kể cả khi dài hơn mức mới. Lịch đã hủy vẫn ẩn và không giữ chỗ.
- **Quyết định bổ sung** — Nếu người dùng chủ động đổi giờ một lịch dài có sẵn, kiểm tra khung giờ đề xuất theo giới hạn hiện hành của phòng. Ví dụ, một lịch Sen 4 giờ được giữ nguyên khi xem. Đổi sang 3 giờ bị từ chối và giữ nguyên lịch 4 giờ. Đổi sang 2 giờ được phép nếu phòng trống.

## Tiêu chí nghiệm thu

Mỗi lần thử dùng khung giờ trống, trừ ca kiểm tra trùng. Với mọi ca bị từ chối, kiểm tra cả dữ liệu sau khi tải lại.

| Mã | Thao tác | Kết quả cần thấy |
|---|---|---|
| AC1 | Đặt mới và đổi giờ tại Mai | 08:00–12:00 thành công. 08:00–12:01 bị từ chối, báo tối đa 4 giờ. |
| AC2 | Đặt mới và đổi giờ tại Sen và Trúc | 09:00–11:00 thành công. 09:00–11:01 bị từ chối, báo tối đa 2 giờ. Khi đổi thất bại, lịch cũ còn nguyên. |
| AC3 | Đặt mới và đổi giờ tại cả ba phòng | 09:00–09:15 thành công. 09:00–09:14 bị từ chối, báo ít nhất 15 phút. |
| AC4 | Thử lại tiêu chí 3 từng lỗi tại Sen | Đổi lịch 09:00–10:00 sang 08:00–12:00 bị từ chối, lịch gốc vẫn hoạt động, không tạo dòng thay thế. |
| AC5 | Mở lại dữ liệu có lịch Sen 4 giờ, đặt trùng, rồi thử đổi | Lịch giữ nguyên và chặn đặt trùng. Đổi còn 3 giờ thất bại, đổi còn 2 giờ thành công nếu không trùng. |
