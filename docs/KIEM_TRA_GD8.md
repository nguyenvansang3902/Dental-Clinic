# GĐ8 · Kết quả kiểm tra trên máy phát triển

Ngày 20/12/2026 · Chưa nghiệm thu, chưa phát hành. Chỉ dùng dữ liệu giả trong kho kiểm thử. [Phạm vi bảo mật](BAO_MAT_KIEM_TRA.md) · [Giới hạn](HAN_CHE.md) · [Quy trình khi có sự cố](SU_CO.md)

## Kiểm tra trong ba bước

1. Từ [trang chủ](http://127.0.0.1:3105/vi) chọn **English (US)** rồi **简体中文**. Kiểm tra quốc kỳ, tiêu đề, Van Thanh Lam, chat, đặt lịch và tra mã. Chọn lại tiếng Việt để thấy Văn Thành Lâm. [Ảnh và ghi chú GĐ7](THIET_KE.md#đối-chiếu-gđ7). Máy này cho xem trước bộ câu giao diện. Nội dung tự đăng và nội dung biên tập cần duyệt theo từng ngôn ngữ.
2. Mở [sơ đồ trang](http://127.0.0.1:3105/sitemap.xml) và [robots.txt](http://127.0.0.1:3105/robots.txt). Có các đường dẫn vi, en, zh và liên kết ngôn ngữ tương ứng, không liệt kê quản trị, API, đặt hay tra lịch. Kiểm thử BR-10 xác nhận dịch vụ xuất hiện trước khi ẩn, biến mất sau khi ẩn và đường dẫn trực tiếp trả 404. Mã nguồn HTML có URL chuẩn bỏ tham số truy vấn, tiêu đề, mô tả, Open Graph và thông tin Dentist ở trang chủ.
3. Xem ngày, trạng thái sao lưu trong `private/backup-status.txt`. Để kiểm lại kho thử đã có bản sao, chạy `npm run db:restore -- --checks --replica` trong thư mục dự án khi Docker đang chạy. Công cụ khôi phục vào MySQL riêng rồi đóng, không thay thế dữ liệu hiện tại. Không cần tài khoản bệnh nhân hoặc mật khẩu trên dòng lệnh.

## Bằng chứng chạy

Cổng 3105 là máy bấm thử, 3107 là kho dữ liệu giả độc lập cho Playwright và 3106 là bản đóng gói với quản trị cùng các API cục bộ bị khóa. Trích đầu ra cuối cùng của từng lệnh.

```text
npm run check
Test Files  9 passed (9)
Tests  51 passed (51)
found 0 vulnerabilities

node scripts/preview-languages.mjs
en OK
zh OK

npm run test:e2e
Running 48 tests using 2 workers
48 passed (1.7m)

npm run build
✓ Compiled successfully in 755ms
Finished TypeScript in 3.4s
✓ Generating static pages using 15 workers (11/11) in 196ms

npm run test:build
Trang chủ • 360px • localhost { lcp: 1308, cls: 0, KB: 381, external: 0 }
Admin HTTP 404 • chứa lịch mẫu false
API lịch local HTTP 404
GĐ6 • kho nội dung cục bộ bị chặn, không xuất giá thử
Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build
```

Trong quá trình kiểm, thao tác chọn giờ bị chặn ở bản đóng gói do thứ tự chỉ thị CSP. Đã sửa và kiểm lại nonce trong HTML và hành vi bấm nút. Một bài kiểm tra đổi giờ từng đối chiếu định dạng Việt với định dạng Mỹ bằng cùng một chuỗi. Hiện bài thử kiểm độc lập giờ AM/PM và ngày kiểu Mỹ so với lịch gốc tiếng Việt, kể cả tên bác sĩ. Đã chạy lại toàn bộ bộ thử.

Kịch bản xem trước kiểm sáu độ rộng từ 360 đến 1280 px, kiểm Noto Sans SC thực sự tải khi chọn tiếng Trung, kiểm axe ở 360, 768 và 1280 px. Không có lỗi serious/critical trong các cảnh được quét. Có kiểm thao tác bàn phím, lịch, chat và phân quyền trong bộ Playwright. Chưa đánh giá đầy đủ với thiết bị thật và trình đọc màn hình.

## Lighthouse di động

Đo bản đóng gói trên 127.0.0.1 bằng Lighthouse 13.6.0, cấu hình mobile, một lượt mỗi trang sau tối ưu. Chạy `npm run build` rồi `node scripts/measure.mjs <đường-dẫn-đến-lighthouse/cli/index.js>` khi cổng 3106 trống. Công cụ tự mở và đóng máy chủ đo, ghi báo cáo JSON tại `private/metrics`. Kết quả đo có mô phỏng mạng khác với thời gian đo trực tiếp trong test:build.

| Trang | Hiệu năng trước | Hiệu năng sau | Tiếp cận | SEO | LCP sau | CLS sau |
|---|---:|---:|---:|---:|---:|---:|
| /vi | 85 | 91 | 100 | 69 | 3.570 ms | 0,0037 |
| /vi/dat-lich | 85 | 90 | 100 | 69 | 3.615 ms | 0,0007 |
| /vi/bang-gia | 87 | 91 | 100 | 69 | 3.547 ms | 0,0226 |

Tách bảng phông chữ Trung khỏi lần tải trang Việt và Anh, bỏ phần chữ Latin mở rộng trùng với bộ tiếng Việt, ưu tiên tải ảnh chính. Lượng tải trang chủ trong kiểm tra đóng gói giảm từ 454 KB xuống 381 KB. Cần theo dõi lại LCP khi có tên miền, mạng di động thật và nội dung chính thức.

SEO chưa đạt mục tiêu 90. Mục bị trừ điểm duy nhất là [khả năng lập chỉ mục](https://developer.chrome.com/docs/lighthouse/seo/is-crawlable). Bản hiện tại chủ động đặt noindex, nofollow và chặn trình thu thập. Chỉ sau duyệt phát hành mới cấu hình tên miền HTTPS chính thức, mở lập chỉ mục cho các trang công khai đủ điều kiện, kiểm lại sitemap và đo lại. Vẫn giữ trang riêng, quản trị và API ngoài chỉ mục. Chưa thu UTM, chưa gắn pixel hoặc đo lường bên ngoài.

## Khôi phục thật từ bản sao thứ hai

```text
private/backup-status.txt
2026-12-20 OK

npm run db:backup -- --checks
checks-v1-2026-12-20-657b75efe9561fcb verified copies: 2, media: 23

npm run db:restore -- --checks --replica
Recovered synthetic contact, phone HMAC, message and photo
Verified full dump, tables / appointments / messages / attachments: 30 180 170 31 media: 23
```

Đã phục hồi khóa V1 qua DPAPI của người dùng Windows và xác thực danh mục cùng từng tệp mã hóa AES-256-GCM. Đã nạp lại vào MySQL 8.4.11 không nối mạng, dùng tmpfs, xuất lại để so sánh toàn bộ dữ liệu. Khi so sánh chỉ chuẩn hóa khai báo bộ ký tự dư trên cột có collation tương ứng. Đối chiếu SHA-256 của 23 tệp quảng cáo sau khôi phục. Kiểm riêng khả năng giải mã liên hệ, tin, ảnh giả và đối chiếu HMAC số điện thoại. Chạy lại thành công, không còn container phục hồi sau khi kết thúc.

Hai thư mục lưu hiện nằm trên cùng máy. Tự động sao lưu mỗi ngày khi Start.cmd và trang đang chạy. Tự dọn sau 30 ngày có trong mã, đang tắt vì chưa có phê duyệt xóa. Chưa có bản ngoài máy, chưa thử mất tài khoản Windows và chưa có lịch chạy cho máy chủ thật. Xem [các điều kiện còn thiếu](CAN_DIEN.md).

## Gắn Google Business Profile sau khi được phép phát hành

1. Chủ phòng khám xác minh quyền quản lý hồ sơ và đối chiếu tên, địa chỉ, điện thoại, giờ làm việc theo [hướng dẫn của Google](https://support.google.com/business/answer/3038177?hl=vi).
2. Dùng URL HTTPS công khai của trang chủ trong trường trang web. Nếu hồ sơ hỗ trợ liên kết đặt lịch, dùng đường dẫn công khai /vi/dat-lich. Không đưa mã tra cứu, thông tin bệnh nhân hay liên kết riêng lên hồ sơ.
3. Kiểm đường dẫn trên điện thoại khi chưa đăng nhập. Bổ sung địa chỉ đã xác minh vào dữ liệu [doanh nghiệp địa phương](https://developers.google.com/search/docs/appearance/structured-data/local-business) và kiểm bằng Rich Results Test. Hiện Dentist chỉ có thông tin nhận diện, URL và hình minh họa. Chưa đủ địa chỉ để kiểm kết quả nâng cao. Chưa tạo hoặc sửa hồ sơ bên ngoài.
