# Vươn Tầm Smile · Quản trị GĐ3

**Chỉ dùng trên máy phát triển, không nhập dữ liệu bệnh nhân thật.** Trang khách và đặt lịch vẫn là bản mẫu. Phần quản trị đã có đăng nhập và xác thực hai bước.

## Mở trang quản trị

[Ảnh chụp và hướng dẫn GĐ3](XEM-GD3.html) · [Đăng nhập](http://127.0.0.1:3105/quan-tri/dang-nhap) · [Bảo mật](http://127.0.0.1:3105/quan-tri/bao-mat)

1. Chủ phòng khám mở `TAO-CHU-PHONG-KHAM.cmd` bằng cách nhấp đúp trong thư mục NhaKhoa. Có thể dùng `npm.cmd run create-owner` từ PowerShell tại thư mục đó. Thư mục này cần được bảo vệ bằng quyền truy cập Windows. Lệnh chỉ cấp tài khoản chủ đầu tiên. Tên và mật khẩu tạm xuất hiện trong cửa sổ riêng. Đóng cửa sổ sau khi dùng. Nếu mật khẩu tạm đã hết 15 phút và chủ chưa kích hoạt, mở lại tệp để cấp mã mới.
2. Dùng [trang đăng nhập](http://127.0.0.1:3105/quan-tri/dang-nhap) trên chính máy này. Mở ứng dụng xác thực trên điện thoại, thêm tài khoản bằng QR hoặc khóa thủ công. Chọn mật khẩu riêng từ 12 ký tự, nhập lại và điền mã 6 số. Cất 8 mã khôi phục tách khỏi điện thoại. Không gửi các thông tin này qua chat. Không cần tài khoản chủ để xem bộ ảnh.
3. Sau khi đăng nhập, bấm **Tài khoản của tôi**. Trong **Tài khoản**, bác sĩ chủ có thể thêm bác sĩ phụ và chuyển riêng mật khẩu tạm cho đúng người. Khi xác nhận lại, dùng mật khẩu của người đang thao tác và mã 6 số mới. Bác sĩ phụ tự kết nối ứng dụng trên máy của mình. Chỉ chủ được quản lý tài khoản và đọc **Nhật ký**.

Nếu cần thu hồi phiên, mở **Bảo mật** và chọn **Kết thúc phiên** cạnh thiết bị khác. Nếu mất điện thoại, nhập mật khẩu rồi chọn **Tôi không dùng được ứng dụng xác thực**. Dùng một mã khôi phục chưa sử dụng, kết nối lại ứng dụng, lưu bộ mã mới. Khi nghi ngờ truy cập trái phép, làm theo [hướng dẫn sự cố](docs/SU_CO.md).

## Xem lại bản mẫu đã nghiệm thu GĐ2

[Mở ba màn hình và ảnh đối chiếu](XEM-GD2.html). Ảnh vẫn xem được khi tắt máy chủ. Khi máy chủ đang chạy, có thể bấm trực tiếp các liên kết sau.

1. [Trang chủ](http://127.0.0.1:3105/vi) — chọn quốc kỳ để thử đổi ngôn ngữ, bấm Chat tư vấn hoặc Đặt lịch. Trên điện thoại, thanh Gọi, Chat, Đặt lịch nằm sát đáy. Thử mục câu hỏi thường gặp và bấm Esc để đóng hộp thoại.
2. [Đặt lịch](http://127.0.0.1:3105/vi/dat-lich) — chọn “Tôi chưa rõ, cần khám”, bấm “Chọn giờ”, rồi “Giờ trống sớm nhất”. Bấm “Điền dữ liệu mẫu”, “Xem lại”. Thử gửi khi chưa chọn ô nào để xem báo lỗi. Chỉ chọn ô xử lý dữ liệu rồi bấm “Gửi yêu cầu”. Biên nhận minh họa có mã VTS-M01 và dòng “Phòng khám sẽ xác nhận”. Muốn thử lịch trống, ở bước 2 chọn ngày 23.
3. [Hôm nay](http://127.0.0.1:3105/quan-tri) — đăng nhập rồi bấm “Xác nhận” rồi “Đã báo khách”. Thử đổi trạng thái trực hoặc [xem ngày chưa có lịch](http://127.0.0.1:3105/quan-tri?mau=trong). Dữ liệu bác sĩ và khách là hai ví dụ độc lập. Tải lại trang để trở về mẫu ban đầu.

## Mở lại sau khi khởi động Windows

Để đăng nhập, khởi động Docker Desktop trước. Mở thư mục có tệp này trong File Explorer, bấm vào thanh địa chỉ, gõ `powershell`, nhấn Enter. Chạy lệnh sau và giữ cửa sổ đó mở.

```powershell
npm.cmd run db:setup
npm.cmd run dev
```

Khi thấy Ready, mở [trang chủ](http://127.0.0.1:3105/vi). Nhấn Ctrl+C trong cửa sổ vừa mở để dừng. Nếu cổng 3105 đã chạy, thử mở trang trước. Không cần chạy hai lần. Hai trang khách dùng dữ liệu minh họa. Trang quản trị cần MySQL đang hoạt động. Nếu nâng cấp từ bản GĐ2 cũ, chạy thêm `npm.cmd ci` và `npm.cmd run db:migrate` sau `db:setup` trước lần chạy đầu tiên.

## Cài lần đầu trên máy Windows khác

Sử dụng Node.js 24 LTS, npm và Docker Desktop chạy Linux containers. Mở Docker Desktop và đợi sẵn sàng. Dự án đã thử với Node 24.21.0, npm 11.19.0 và MySQL 8.4.11. Trong PowerShell tại thư mục NhaKhoa, chạy lần lượt.

```powershell
npm.cmd ci
npm.cmd run db:setup
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run db:verify
npm.cmd run db:identity
npm.cmd run dev
```

- Lệnh setup tạo `.env` tại máy nếu chưa có, tạo riêng cơ sở dữ liệu `vts_demo` trên cổng 33169 và cấp quyền chỉ đọc cho tài khoản ứng dụng. GĐ3 bổ sung các khóa riêng cho đăng nhập và kiểm thử nếu còn thiếu, giữ nguyên giá trị đã có. Giữ kín tệp này, không đưa vào Git hay gửi cho người khác. Không chép cấu hình từ máy khác. Khóa công khai `mysql-public.pem` được lấy từ container để xác thực cục bộ.
- Lệnh migrate tạo các bảng, sinh mã Prisma và cấp quyền hạn chế trong 5 bảng xác thực. Dữ liệu thử tự động dùng riêng `vts_checks`. Seed chỉ dùng cho cơ sở dữ liệu mẫu. Tên và ghế là giả, 15 dịch vụ đều ẩn. Nếu máy báo bận cổng hoặc thông tin kết nối không đúng, dừng cài đặt và kiểm tra cấu hình. Không xóa volume hay tự tạo lại khóa khi đã có dữ liệu.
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

`check` gồm quy tắc mã nguồn, TypeScript, kiểm thử đơn vị và kiểm tra thư viện. Playwright khởi động máy chủ thử riêng tại cổng 3107 và tạo tài khoản giả ngẫu nhiên trong `vts_checks`. Để trống cổng này trước khi chạy. Muốn làm mới ảnh, đặt `$env:VTS_CAPTURE='yes'` trước khi chạy E2E. Lệnh cuối mở tạm bản build tại 127.0.0.1 trên cổng 3106, kiểm tra trang khách và xác minh trang bác sĩ bị chặn rồi tắt tiến trình đó.

[Đối chiếu giao diện](docs/THIET_KE.md) · [Kết quả chạy thật](docs/KIEM_TRA_GD3.md) · [Giới hạn](docs/HAN_CHE.md) · [Thông tin còn thiếu](docs/CAN_DIEN.md) · [Trạng thái](docs/TRANG_THAI.md)
