# GĐ5 · Chat tư vấn Vươn Tầm Smile

Ngày 16/12/2026. Mốc giao diện `96c8e36`. Đã chạy với dữ liệu giả. Chờ nghiệm thu, chưa phát hành.

| Lệnh | Kết quả |
| --- | --- |
| `npm run check` | ESLint và TypeScript đạt. Vitest đạt 40/40 trong 5 tệp. npm audit báo 0 lỗ hổng tại lần chạy. |
| `npm run test:booking` | 20 yêu cầu cùng giờ, 1 giữ được chỗ. Đạt kiểm tra chống trùng, phân công bác sĩ chính, hạn tra cứu và gửi lặp. |
| `npm run test:e2e` | 42/42 bài qua trên Chromium, 2 worker, 2,3 phút. Dùng máy chủ riêng 3107 và kho vts_checks. |
| `npm run build` và `npm run test:build` | Đạt. Trang chủ 360 px trên localhost ghi LCP 996 ms, CLS 0, 449 KB, không có yêu cầu bên ngoài. Trang quản trị và API lịch trả 404 trong bản đóng gói. Đây là lần đo cục bộ, chưa đánh giá mạng thật. |

## Những tình huống đã thử

- Khách chọn Chi phí, gửi thẳng tin đầu bằng nút Gửi. Một trường hợp khác dùng phím Enter. Không có ô tick trong chat. Ô xác nhận đặt lịch vẫn bắt buộc cả ở trình duyệt và máy chủ. Dùng dữ liệu do bài kiểm nhập vào ô thực. Bản đặt lịch GĐ2 tách riêng không gửi yêu cầu chat.
- Bác sĩ thấy trạng thái chưa đọc, gắn nhãn, ghi chú nội bộ và trả lời kèm liên kết bảng giá. Kiểm tra ngắt mạng khi gửi, kết nối lại, chỉ thấy một tin, tải lại còn lịch sử. Khách gửi ảnh, bác sĩ mở ảnh lớn và nhận hẹn gọi. Tạo lịch từ hội thoại giữ số gọi lại khi mở biểu mẫu, dùng lịch bác sĩ chính. Kiểm tra nguồn CHAT trong kho và mã cùng trạng thái chờ xác nhận ở cửa sổ khách. Đã thử đóng và mở lại cuộc trò chuyện.
- Chủ phòng khám duyệt riêng ba ngôn ngữ trong kho kiểm thử. Đã thử nội dung Trung văn, quốc kỳ, chọn câu mẫu và mời khách hẹn gọi. Gỡ nguồn tiếng Việt thì bản dịch cũ ngừng dùng. Không gửi nội dung hội thoại đến dịch vụ dịch máy. Không áp dụng duyệt thử cho kho của phòng khám.
- Kiểm tra CSRF, quyền khách và bác sĩ phụ, thu hồi phiên, hai lần gửi đồng thời cùng khóa, ảnh không hợp lệ, chuyển ảnh sang WebP và loại EXIF. Kiểm tra phiên khách khác không đọc được ảnh. Nội dung và ảnh được mã hóa trong MySQL. Phiên không mang dữ liệu trong URL.
- axe không ghi nhận lỗi nghiêm trọng hoặc tới hạn trong các màn hình đã thử, gồm chat trên cả ba đường dẫn ngôn ngữ và hộp thư. Kiểm tra trực tiếp cửa sổ chat ở 320, 360, 390, 570, 767, 768, 800, 960 và 1280 px. Không tràn ngang. [13 ảnh đối chiếu](THIET_KE.md#đối-chiếu-gđ5).

## Phạm vi

Chưa thử trên điện thoại vật lý hoặc mạng công cộng, chưa gửi SMS, gọi điện hay bật thông báo đẩy ra ngoài. Nội dung chính chưa có bản dịch được duyệt dùng tiếng Việt kèm thông báo. Thời hạn truy cập phiên 7 ngày không đồng nghĩa với xóa tin sau 7 ngày. Cần chốt thời gian lưu và quy trình dữ liệu trước khi dùng thật. Xem [giới hạn](HAN_CHE.md), [các mục cần điền](CAN_DIEN.md) và [hướng dẫn thử](../README.md).
