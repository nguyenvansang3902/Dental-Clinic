# Kiểm tra bảo mật · GĐ2

## Đã thực hiện trong phạm vi mẫu

- Cổng dev, bản build thử và cổng MySQL của dự án chỉ lắng nghe trên 127.0.0.1. Không phát hành. Không có tuyến API nghiệp vụ hoặc tài khoản giả đăng nhập. Màn hình bác sĩ kiểm môi trường ở máy chủ trước khi nhập phần giao diện và dữ liệu mẫu.
- Middleware đặt chính sách nội dung theo từng yêu cầu với nonce cho script, chặn nhúng trong frame, tắt gửi biểu mẫu, chặn dò loại nội dung và giới hạn quyền thiết bị. Chỉ dev cho phép đánh giá mã động phục vụ công cụ phát triển. Kiểu nội tuyến vẫn được phép để hỗ trợ Next và Radix. Rà lại chính sách trước khi tích hợp dịch vụ thật.
- MySQL có tài khoản ứng dụng chỉ đọc tách khỏi tài khoản migration. Tệp cấu hình không ghi đè khi đã tồn tại. Chìa khóa dữ liệu, HMAC và sao lưu được sinh riêng ở máy, chưa dùng để xử lý dữ liệu thật. Không đưa vào Git. Seed và kiểm tra chỉ trỏ vào vts_demo, không chạy khi NODE_ENV là production.
- Hai ràng buộc duy nhất chặn trùng ô 15 phút theo nhân sự và theo ghế. CHECK giới hạn vai trò chính có ghế, vai trò phụ không giữ thêm ghế và ô giờ thẳng mốc. Chưa xác minh giao dịch đặt lịch hoàn chỉnh.
- `npm audit` từng cảnh báo phụ thuộc gián tiếp effect của Prisma. Đã cố định phiên bản 3.22.6 bằng overrides, giữ dòng 3.x và kiểm lại. Cần rà soát khi nâng phiên bản.

## Việc còn lại

[Giới hạn GĐ2](HAN_CHE.md) và mục 11 của đặc tả vẫn áp dụng. Chưa kiểm ASVS, quyền với dữ liệu thật, chống gửi lặp, đồng thời, sao lưu hoặc phục hồi. Mỗi giai đoạn cần thực hiện kiểm soát đi cùng tính năng, kiểm thử và cập nhật hồ sơ. Không dùng thiết lập dev để phát hành.
