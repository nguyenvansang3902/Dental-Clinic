# Vươn Tầm Smile · Bản xem thử GĐ2

**Chỉ dùng trên máy phát triển và chỉ nhập dữ liệu giả.** Chưa nhận đặt lịch thật. Không cần tài khoản để thử.

## Mở ngay

[Mở ba màn hình và ảnh đối chiếu](XEM-GD2.html). Ảnh vẫn xem được khi tắt máy chủ. Khi máy chủ đang chạy, có thể bấm trực tiếp các liên kết sau.

1. [Trang chủ](http://127.0.0.1:3105/vi) — chọn quốc kỳ để thử đổi ngôn ngữ, bấm Chat tư vấn hoặc Đặt lịch. Trên điện thoại, thanh Gọi, Chat, Đặt lịch nằm sát đáy. Thử mục câu hỏi thường gặp và bấm Esc để đóng hộp thoại.
2. [Đặt lịch](http://127.0.0.1:3105/vi/dat-lich) — chọn “Tôi chưa rõ, cần khám”, bấm “Chọn giờ”, rồi “Giờ trống sớm nhất”. Bấm “Điền dữ liệu mẫu”, “Xem lại”. Thử gửi khi chưa chọn ô nào để xem báo lỗi. Chỉ chọn ô xử lý dữ liệu rồi bấm “Gửi yêu cầu”. Biên nhận minh họa có mã VTS-M01 và dòng “Phòng khám sẽ xác nhận”. Muốn thử lịch trống, ở bước 2 chọn ngày 23.
3. [Hôm nay](http://127.0.0.1:3105/quan-tri) — bấm “Xác nhận” rồi “Đã báo khách”. Thử đổi trạng thái trực hoặc [xem ngày chưa có lịch](http://127.0.0.1:3105/quan-tri?mau=trong). Dữ liệu bác sĩ và khách là hai ví dụ độc lập. Tải lại trang để trở về mẫu ban đầu.

## Mở lại sau khi khởi động Windows

Mở thư mục có tệp này trong File Explorer, bấm vào thanh địa chỉ, gõ `powershell`, nhấn Enter. Chạy lệnh sau và giữ cửa sổ đó mở.

```powershell
npm.cmd run dev
```

Khi thấy Ready, mở [trang chủ](http://127.0.0.1:3105/vi). Nhấn Ctrl+C trong cửa sổ vừa mở để dừng. Nếu cổng 3105 đã chạy, thử mở trang trước. Không cần chạy hai lần. Ba màn hình minh họa không truy vấn MySQL.

## Cài lần đầu trên máy Windows khác

Sử dụng Node.js 24 LTS, npm và Docker Desktop chạy Linux containers. Mở Docker Desktop và đợi sẵn sàng. Dự án đã thử với Node 24.21.0, npm 11.19.0 và MySQL 8.4.11. Trong PowerShell tại thư mục NhaKhoa, chạy lần lượt.

```powershell
npm.cmd ci
npm.cmd run db:setup
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run db:verify
npm.cmd run dev
```

- Lệnh setup tạo `.env` tại máy nếu chưa có, tạo riêng cơ sở dữ liệu `vts_demo` trên cổng 33169 và cấp quyền chỉ đọc cho tài khoản ứng dụng. Giữ kín tệp này, không đưa vào Git hay gửi cho người khác. Không chép cấu hình từ máy khác. Khóa công khai `mysql-public.pem` được lấy từ container để xác thực cục bộ.
- Lệnh migrate tạo các bảng và sinh mã Prisma. Seed chỉ dùng cho cơ sở dữ liệu mẫu. Tên và ghế là giả, 15 dịch vụ đều ẩn. Nếu máy báo bận cổng hoặc thông tin kết nối không đúng, dừng cài đặt và kiểm tra cấu hình. Không xóa volume hay tự tạo lại khóa khi đã có dữ liệu.
- Để dừng MySQL riêng của dự án, chạy `docker compose stop mysql`. Chạy lại `npm.cmd run db:setup` để mở. Không cần cài MySQL trực tiếp vào Windows.

## Kiểm tra lại

Trong một cửa sổ PowerShell khác tại cùng thư mục, cài Chromium cho máy lần đầu rồi chạy các lệnh sau.

```powershell
npx.cmd playwright install chromium --only-shell
npm.cmd run check
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run test:build
```

`check` gồm quy tắc mã nguồn, TypeScript, kiểm thử đơn vị và kiểm tra thư viện. Playwright dùng máy chủ dev hiện có hoặc tự khởi động để kiểm tra. Muốn làm mới ảnh, đặt `$env:VTS_CAPTURE='yes'` trước khi chạy E2E. Lệnh cuối mở tạm bản build tại 127.0.0.1 trên cổng 3106, kiểm tra trang khách và xác minh trang bác sĩ bị chặn rồi tắt tiến trình đó.

[Đối chiếu giao diện](docs/THIET_KE.md) · [Kết quả chạy thật](docs/KIEM_TRA_GD2.md) · [Giới hạn](docs/HAN_CHE.md) · [Thông tin còn thiếu](docs/CAN_DIEN.md) · [Trạng thái](docs/TRANG_THAI.md)
