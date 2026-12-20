# Phong Kham Nha Khoa · Kế hoạch đưa website lên máy chủ

**Trạng thái ngày 20/12/2026** · Kho GitHub riêng tư lưu mã nguồn. Website được kiểm tra trên Windows với dữ liệu giả. Chưa có máy chủ, tên miền hay phê duyệt phát hành. Để mở trên máy, dùng [README](../README.md).

## 1. Chốt điều kiện trước khi nhận dữ liệu

- Chủ phòng khám xác nhận danh tính, phạm vi, địa chỉ, giờ, giá, số gọi, cách trực, nội dung chuyên môn, quảng cáo và quyền sử dụng hình ảnh. Người phụ trách ngôn ngữ soát từng bản dịch. Đối chiếu [các mục còn thiếu](CAN_DIEN.md) và [câu hỏi pháp lý](PHAP_LY_CAN_HOI.md).
- Thống nhất quyền xử lý dữ liệu, đối tác, nơi lưu, thời hạn giữ, đầu mối sự cố, thời gian gián đoạn tối đa và mức mất dữ liệu chấp nhận được. Ghi tên người phụ trách cùng kết quả diễn tập. Kiểm tra [giới hạn](HAN_CHE.md) và [ngân sách](CHI_PHI.md).
- Kỹ thuật chuẩn bị môi trường thử nghiệm tách biệt, chặn lập chỉ mục, dùng dữ liệu giả và tài khoản riêng. Cấm sao chép cơ sở dữ liệu, khóa Windows hay tài khoản thử lên máy chủ.

## 2. Phần kỹ thuật còn phải hoàn thiện

Bản đóng gói chưa cấu hình chặn Admin và API thử. Không trỏ tên miền vào cổng 3105, tắt kiểm tra môi trường, mang cấu hình local lên máy chủ hay dùng `Start.cmd` làm dịch vụ công khai.

| Thành phần | Việc cần làm trên môi trường thử trước khi phát hành |
| --- | --- |
| Ứng dụng | Chạy Node 24 dưới tài khoản dịch vụ riêng. Khởi đầu với một tiến trình Next.js có cơ chế khởi động lại. Kiểm đồng bộ sự kiện chat và giới hạn tần suất trước khi mở rộng nhiều tiến trình. |
| Truy cập | DNS và CDN/WAF đến proxy HTTPS, chỉ mở 80 để chuyển sang 443 và 443 cho web, quản trị máy qua mạng riêng. Chặn truy cập trực tiếp vào Node và MySQL. Xác minh HSTS, CSP, cookie, nguồn yêu cầu và địa chỉ IP do proxy tin cậy cung cấp. |
| Cấu hình | Tách bí mật từng môi trường. Kiểm `NODE_ENV=production`, `VTS_ENV=production`, `AUTH_ORIGIN`, `VTS_PUBLIC_ORIGIN` và URL HTTPS thống nhất. Tắt xem trước, tài khoản thử và tính năng test. Cấu hình riêng các khóa mã hóa, tra cứu và xác thực, có phiên bản và quy trình thay khóa. |
| MySQL 8.4 | Dùng mạng riêng, TLS và cơ sở trống. Cấp tài khoản migration tách khỏi ứng dụng. GĐ10A đã tách lựa chọn tài khoản trong `src/auth/db.ts`. Cấu hình `AUTH_DATABASE_URL`, `BOOKING_DATABASE_URL`, `CHAT_DATABASE_URL`, `CONTENT_DATABASE_URL` với bốn tên người dùng riêng, không dùng root. Chat và nội dung vẫn còn giới hạn cục bộ. Kiểm quyền thực tế với từng tài khoản. Chưa được dùng chung tài khoản xác thực cho chat và nội dung. |
| Chat, lịch và thư | Hoàn thiện luồng ngoài local ở `src/chat/http.ts`, kiểm các API lịch và thay phần gửi thư Mailpit trong `src/booking/delivery.ts` bằng kênh được duyệt. Kiểm gửi lại không trùng, thư lỗi, hẹn gọi và báo khách thủ công. Tạo chủ phòng khám qua phiên quản trị bảo mật và kích hoạt xác thực hai bước. |
| Tệp và nhật ký | Tách vùng ảnh riêng tư với quảng cáo công khai. Kiểm loại, kích thước, quyền đọc và xóa. Không lưu mã hẹn, liên kết riêng, liên hệ, nội dung chat hoặc thân yêu cầu trong log tại ứng dụng, proxy, CDN và giám sát. |

Theo [hướng dẫn tự vận hành Next.js](https://nextjs.org/docs/app/guides/self-hosting), dùng reverse proxy trước ứng dụng. Đối với luồng sự kiện chat SSE, tắt đệm phản hồi tại proxy theo [tài liệu NGINX](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffering), thử mất mạng và kết nối lại. Không cache trang cá nhân, API, chat hay Admin. Chỉ nâng giới hạn tải lên cho đường dẫn quảng cáo đã xác thực, đủ cho tệp 120 MB và phần bao của biểu mẫu. Kiểm cả CDN, thời gian chờ, phát video từng phần và giới hạn của ứng dụng.

## 3. Đóng gói và diễn tập

1. Chốt mã commit. Dùng môi trường kiểm thử sạch để chạy các lệnh ở cuối [README](../README.md). Tạo bản dựng từ đúng commit bằng `npm ci`, `npx prisma generate` và `npm run build` trên máy dựng tách biệt. Lưu mã bản dựng và bản ổn định trước đó.
2. Kiểm tra bản sao khôi phục được trước thay đổi. Soát từng tệp migration, chạy thử `npx prisma migrate deploy` bằng tài khoản triển khai trên kho thử, cấp và kiểm quyền riêng. Không chạy các lệnh khởi tạo, cấp quyền và nạp mẫu dành cho Windows vào cơ sở thật.
3. Sau khi hoàn thiện mục 2, thử bản dựng bằng tiến trình dịch vụ `next start -H 127.0.0.1` sau proxy cùng máy. Xác minh HTTPS và ba ngôn ngữ chỉ dùng nội dung đã duyệt. Thử trên iOS, Android, bàn phím, trình đọc màn hình và mạng yếu.
4. Dùng hai tài khoản kiểm tra phân quyền, đăng nhập, thu hồi phiên, chat và ảnh riêng tư. Tạo lịch cùng giờ, tra mã, đổi, hủy, xác nhận, hoàn tất và kiểm hạn 14 ngày. Kiểm ẩn nội dung, giá, upload, thư, chống gửi trùng và nhật ký.
5. Lập lịch sao lưu mã hóa độc lập với tiến trình web. Lưu bản ngoài máy với quyền riêng, tách nơi giữ khóa. Diễn tập mất cả máy và khôi phục vào máy sạch, đối chiếu bảng, ảnh, giải mã thử và đo thời gian. Mốc dọn sau 30 ngày đang tắt, chỉ bật theo quyết định lưu giữ đã duyệt. Xem [kết quả local](KIEM_TRA_GD8.md).
6. Ghi kết quả, lỗi còn mở, trách nhiệm trực và quyết định phát hành. Chỉ khi được phê duyệt mới chuyển lưu lượng, kiểm hành trình khách lần nữa, sau đó mở lập chỉ mục cho nội dung công khai.

## 4. Theo dõi và quay lui

Cảnh báo người trực khi tăng lỗi 5xx, chậm phản hồi, mất SSE, thư tồn, thiếu dung lượng, chứng chỉ gần hết hạn hoặc thiếu bản sao trong ngày. Kiểm tra lịch và tin chờ xử lý sau mỗi thay đổi.

Nếu mất khả năng nhận lịch, truy cập sai quyền hoặc sai lệch dữ liệu, ngừng nhận yêu cầu mới và giữ bằng chứng tối thiểu theo [quy trình sự cố](SU_CO.md). Chuyển về bản ổn định nếu tương thích với schema. Nếu dữ liệu đã thay đổi, cô lập, phục hồi thử ở kho riêng và đối soát các lịch, tin mới trước khi chuyển lại. Không ghi đè kho đang dùng. Xác minh với hai vai trò và ghi lại mốc phục hồi.
