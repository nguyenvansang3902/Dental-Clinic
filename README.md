# Dental Clinic

**Website tư vấn, đặt lịch và quản lý phòng khám nha khoa**

Dental Clinic kết nối khách hàng và đội ngũ phòng khám trong cùng một quy trình. Khách có thể bắt đầu bằng một câu hỏi, đặt giờ khám khi đã sẵn sàng và dùng mã hẹn để theo dõi kết quả. Phía phòng khám tiếp nhận hội thoại, sắp xếp lịch theo bác sĩ và ghế khám, rồi cập nhật trạng thái sau mỗi lần tiếp đón.

Giao diện được thiết kế cho **Vươn Tầm Smile**, hỗ trợ tiếng Việt, tiếng Anh Mỹ và tiếng Trung giản thể.

![Trang chủ Vươn Tầm Smile với hai lối vào tư vấn và đặt lịch](docs/preview/home.webp)

[Chức năng](#chức-năng) · [Cài đặt](#cài-đặt) · [Chạy lại](#chạy-lại) · [Kiểm thử](#kiểm-thử)

## Chức năng

| Chat tư vấn | Đặt lịch khám |
| :--- | :--- |
| [![Khung chat và yêu cầu gọi lại](docs/preview/chat.webp)](docs/preview/chat.webp) | [![Chọn nhu cầu khám và xem tiến trình đặt lịch](docs/preview/booking.webp)](docs/preview/booking.webp) |
| Khách có thể hỏi ẩn danh, gửi ảnh, để lại lời nhắn ngoài giờ hoặc yêu cầu gọi lại. Hai bác sĩ cùng tiếp nhận hội thoại. | Khách chọn nhu cầu, ngày giờ, thông tin liên hệ rồi xác nhận. Hệ thống kiểm tra lại chỗ trống khi gửi để tránh trùng lịch. |

### Dành cho khách hàng

- **Tra cứu lịch hẹn** bằng mã ngắn ngay sau khi đặt. Khách có thể xem lịch đang chờ xác nhận, đã xác nhận hay đã hoàn thành. Mã ngừng tra cứu sau 14 ngày kể từ khi hoàn thành buổi khám.
- **Tìm hiểu trước khi đến khám** qua cẩm nang theo tình trạng răng miệng, danh mục dịch vụ, bảng giá, tin tức và ưu đãi.
- **Chuyển ngôn ngữ** trên máy tính hoặc điện thoại. Giờ hẹn luôn tính theo múi giờ Việt Nam.

### Dành cho phòng khám

- **Điều phối lịch** theo ngày, ca trực và ghế khám. Nhân viên có thể tạo lịch tại quầy, xác nhận, đổi giờ, hủy, tiếp nhận và hoàn tất buổi khám.
- **Quản lý hội thoại** trong hộp thư chung, theo dõi yêu cầu gọi lại và lưu ghi chú nội bộ tách khỏi nội dung khách nhìn thấy.
- **Quản lý nội dung** gồm dịch vụ, giá, bài viết, bản dịch và ảnh hoặc video quảng bá trên trang bảng giá.
- **Quản lý truy cập** theo vai trò chủ phòng khám và bác sĩ phụ, với xác thực hai bước, thu hồi phiên, nhật ký và cảnh báo đăng nhập.

## Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Giao diện và API | Next.js App Router, React, TypeScript |
| Đa ngôn ngữ | next-intl, nội dung theo ngôn ngữ và quy trình duyệt bản dịch |
| Dữ liệu | MySQL 8.4, Prisma ORM, Zod |
| Môi trường cục bộ | Node.js 24, Docker Compose, Mailpit |
| Kiểm thử | Vitest, Playwright, axe-core |

## Cài đặt

Hướng dẫn sử dụng **Windows và PowerShell**. Cài [Git](https://git-scm.com/downloads/win), [Node.js 24.x](https://nodejs.org/en/download) kèm npm và [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/). Mở Docker Desktop ở chế độ Linux containers và chờ Docker sẵn sàng.

> Bản phát triển chạy trên máy cá nhân. Chỉ sử dụng dữ liệu giả. Mailpit giữ thư thử trên máy. Không dùng bản này để tiếp nhận hồ sơ bệnh nhân thật.

### 1. Tải mã nguồn và cài thư viện

```powershell
git clone https://github.com/nguyenvansang3902/Dental-Clinic.git
cd Dental-Clinic
node scripts/first-install.mjs
npm install
```

Lệnh kiểm tra trước khi cài chỉ chạy trên bản mới, trước khi có `node_modules`. Nếu phát hiện môi trường cũ hoặc cổng đang bận, hãy kiểm tra trước khi tiếp tục. Dự án sử dụng các cổng `3105`, `3108`, `3109` và `33169`.

### 2. Khởi tạo dữ liệu lần đầu

```powershell
npm run db:setup
npm run db:migrate
npm run db:seed
npm run db:verify
npm run db:identity
node scripts/first-install.mjs --preview
```

Các lệnh trên tạo cấu hình và khóa riêng cho máy, khởi động MySQL và Mailpit, áp dụng migration, nạp dữ liệu mẫu và kiểm tra quyền truy cập. Lệnh cuối bật xem trước giao diện tiếng Anh và tiếng Trung trên máy phát triển. Chỉ chạy bước này một lần cho mỗi bản cài mới.

### 3. Khởi động website

```powershell
npm run dev
```

Giữ cửa sổ lệnh mở trong khi sử dụng.

| Khu vực | Địa chỉ trên máy |
| --- | --- |
| Trang chủ | [Tiếng Việt](http://127.0.0.1:3105/vi) · [English (US)](http://127.0.0.1:3105/en) · [简体中文](http://127.0.0.1:3105/zh) |
| Đặt lịch | [Chọn nhu cầu khám](http://127.0.0.1:3105/vi/dat-lich) |
| Quản trị | [Đăng nhập](http://127.0.0.1:3105/quan-tri/dang-nhap) |
| Thư thử | [Mailpit](http://127.0.0.1:3108) |

### 4. Tạo tài khoản quản trị đầu tiên

Mở cửa sổ PowerShell thứ hai trong thư mục dự án và chạy lệnh sau.

```powershell
npm run create-owner
```

Dùng tên đăng nhập và mật khẩu tạm hiển thị trong cửa sổ lệnh để đăng nhập trong vòng 15 phút. Đặt mật khẩu riêng, thiết lập ứng dụng xác thực và lưu mã khôi phục ở nơi an toàn. Mỗi bản cài tạo thông tin đăng nhập riêng.

## Chạy lại

Sau lần cài đầu tiên, mở Docker Desktop và chạy hai lệnh sau trong thư mục dự án.

```powershell
docker compose up -d --wait
npm run dev
```

Để dừng website, nhấn **Ctrl+C** trong cửa sổ đang chạy Next.js. Sau đó dừng MySQL và Mailpit mà vẫn giữ dữ liệu.

```powershell
docker compose stop
```

## Kiểm thử

Giữ Docker hoạt động. Dùng cửa sổ PowerShell riêng để chạy các lệnh kiểm tra. Bộ kiểm thử lịch và trình duyệt sử dụng cơ sở dữ liệu riêng.

| Lệnh | Mục đích |
| --- | --- |
| `npm run check` | Kiểm tra quy tắc mã, kiểu dữ liệu, kiểm thử đơn vị và thư viện phụ thuộc |
| `npm run test:booking` | Kiểm tra tranh chấp khung giờ, chuyển trạng thái và hạn tra cứu |
| `npx playwright install chromium --only-shell` | Cài trình duyệt trước lần kiểm thử giao diện đầu tiên |
| `npm run test:e2e` | Kiểm tra hành trình khách hàng và thao tác quản trị trên trình duyệt |
| `npm run build` | Đóng gói ứng dụng |
| `npm run test:build` | Kiểm tra bản đóng gói sau khi build thành công |

## Tài liệu

- [Hướng dẫn vận hành và quản trị](VAN-HANH.md)
- [Thiết kế giao diện](docs/THIET_KE.md)
- [Phạm vi kiểm tra bảo mật](docs/KIEM_TRA_GD10A.md)
- [Những việc cần hoàn thiện trước khi triển khai thực tế](docs/TRIEN_KHAI.md)
