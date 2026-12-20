# Phong Kham Nha Khoa · Kiểm tra bàn giao GĐ9

Ngày 20/12/2026 · Windows · Node 24.21.0 · npm 11.19.0 · MySQL 8.4.11. Kiểm trên dữ liệu giả. [Mở và cài mới](../README.md) · [Hướng dẫn có ảnh](../HUONG-DAN.html)

## Cài từ đầu

Dùng thư mục mới từ mã nguồn không có cấu hình, thư viện, khóa hoặc dữ liệu cũ. Để tránh ảnh hưởng máy đang chạy, dùng tên Compose riêng, MySQL tạm trong bộ nhớ, thư mục dữ liệu người dùng riêng và cổng 23105, 23108, 23109, 43169 thay cho 3105, 3108, 3109, 33169. Đây là lần cài sạch trên cùng máy đã có Node và Docker Desktop, chưa thử trên máy vật lý thứ hai.

Lượt đầu gặp lỗi sao chép khóa công khai từ MySQL ở vùng lưu tạm. Đã sửa bước setup để đọc trực tiếp khóa công khai trong container và kiểm tra trước khi ghi. Bất đồng khóa thì dừng. Lượt mới chạy đủ 7 bước bằng CAI-DAT.cmd. Trích đầu ra thực tế từ các bước cài và kiểm tra.

```text
added 651 packages, and audited 658 packages in 28s
found 0 vulnerabilities
5 migrations found in prisma/migrations
All migrations have been successfully applied.
Đã chuẩn bị 15 dịch vụ mẫu, 2 nhân sự mẫu, 2 ghế mẫu. Không tạo tài khoản đăng nhập.
Đạt • 15 dịch vụ ẩn, phân công, ghế, khóa duy nhất cho ghế và người theo ô giờ.
vts_demo • Quyền chỉ trong 5 bảng xác thực. Nhật ký chỉ SELECT và INSERT.
ĐÃ SẴN SÀNG
```

Sau khi cửa sổ đóng, năm đường dẫn /vi, /en, /zh, /vi/dat-lich và /quan-tri/dang-nhap trả HTTP 200. Tác vụ sao lưu ghi OK. Chạy Playwright với kho kiểm thử riêng trên bản cài mới. Sau đó chạy Start.cmd --stop, nhận ĐÃ DỪNG DỰ ÁN và xác nhận cả hai container thử đã dừng. Kiểm tra cài mới tại thư mục đã có cấu hình dừng ở bước bảo vệ.

```text
48 passed (1.8m)
```

## Kiểm lại bản làm việc

Trích kết quả từ npm run check, test:e2e, test:booking, build, test:build và node scripts/preview-languages.mjs. Lint và TypeScript kết thúc thành công. Cổng 3105 dùng cấu hình xem trước bản dịch. Bản đóng gói không cấu hình sản xuất phải từ chối đường dẫn quản trị và API thử.

```text
Test Files  9 passed (9)
Tests  51 passed (51)
found 0 vulnerabilities
48 passed (1.5m)
BR-01 • 20 yêu cầu cùng giờ, 1 giữ chỗ, 19 bị từ chối do trùng
Generating static pages using 15 workers (11/11) in 246ms
Trang chủ • 360px • localhost { lcp: 772, cls: 0, KB: 381, external: 0 }
Admin HTTP 404 • chứa lịch mẫu false
API lịch local HTTP 404
Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build
en OK
zh OK
```

[Đối chiếu đa ngôn ngữ](KIEM_TRA_GD7.md) · [Kiểm tra sao lưu và khôi phục](KIEM_TRA_GD8.md) · [Điều kiện còn thiếu](CAN_DIEN.md)

## Sổ tay

Ảnh chụp giao diện bằng Chromium trong môi trường kiểm thử với tài khoản giả. Không chụp mật khẩu, QR hoặc mã khôi phục. [Chủ phòng khám](../output/pdf/Chu-phong-kham.pdf) có 19 trang, [bác sĩ phụ](../output/pdf/Bac-si-phu.pdf) có 9 trang. Từ thư mục gốc đã cài Playwright và Chromium, chạy `node scripts/handbook.mjs` để kiểm và xuất lại. Đã kiểm 360, 768, 940, 1280 px, đủ ảnh, mục lục đúng vai trò, không tràn ngang, mỗi bài vừa một trang A4. Đã kết xuất 28 trang thành ảnh để soát bố cục.

## Thử trong ba bước trên máy đã cài

1. Mở Start.cmd, vào [trang khách](http://127.0.0.1:3105/vi), đổi ngôn ngữ và gửi một tin thử.
2. Mở [quản trị](http://127.0.0.1:3105/quan-tri/dang-nhap), vào Hộp chat. Thử ghi chú nội bộ và trả lời. Cửa sổ khách chỉ thấy câu trả lời.
3. Tạo lịch bằng dữ liệu giả, lưu mã và tra trong Lịch hẹn của tôi. Xác nhận trong Hôm nay, cập nhật trạng thái phía khách, đối chiếu mã và giờ.

Chưa thử trên thiết bị di động thật, chưa diễn tập máy chủ công khai hay mất toàn bộ máy Windows. [Giới hạn](HAN_CHE.md) · [Kế hoạch triển khai](TRIEN_KHAI.md).
