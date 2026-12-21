# Dental Clinic

Dental Clinic là ứng dụng web cho phòng khám nha khoa. Khách hàng có thể trò chuyện với phòng khám, gửi ảnh, đặt lịch và tra cứu trạng thái bằng mã hẹn. Bác sĩ có thể trả lời tin nhắn, xác nhận hoặc đổi lịch và quản lý nội dung website.

Giao diện hỗ trợ tiếng Việt, tiếng Anh Mỹ và tiếng Trung giản thể. Dự án sử dụng Next.js, TypeScript, Prisma và MySQL.

## Cài lần đầu trên Windows

Cần có Git, Node.js 24 và Docker Desktop đang chạy ở chế độ Linux containers. Mở PowerShell và chạy các lệnh sau.

```powershell
git clone https://github.com/nguyenvansang3902/Dental-Clinic.git
cd Dental-Clinic
.\CAI-DAT.cmd
```

Trình cài tự tải thư viện, khởi tạo cơ sở dữ liệu với dữ liệu mẫu và khởi động website. Khi thấy **ĐÃ SẴN SÀNG**, mở [trang chủ](http://127.0.0.1:3105/vi).

## Chạy lại

```powershell
.\Start.cmd
```

## Dừng dự án

```powershell
.\Start.cmd --stop
```
