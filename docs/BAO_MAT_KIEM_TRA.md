# Kiểm tra bảo mật · GĐ8

20/12/2026 · [Bằng chứng kiểm thử](KIEM_TRA_GD8.md) · [Khôi phục và giữ khóa](SU_CO.md)

Đối chiếu một số nhóm kiểm soát áp dụng theo mục tiêu OWASP ASVS mức 2. Phạm vi là mã nguồn và môi trường cục bộ. Chưa có đánh giá độc lập hay chứng nhận.

| Phạm vi | Bằng chứng | Giới hạn |
|---|---|---|
| Phiên và yêu cầu | Kiểm nguồn Host, chặn yêu cầu ghi chéo trang, cookie quản trị có tiền tố __Host-, HttpOnly, Secure và SameSite Strict. Kiểm lại đăng nhập, quyền, CSRF và hết phiên qua bộ thử. | Cần kiểm lại sau proxy HTTPS thật. |
| Trình duyệt | Nonce riêng từng phản hồi, chặn nhúng khung, script nội tuyến theo thuộc tính và đọc sai kiểu nội dung. Bản đóng gói không cho unsafe-eval. Kiểm nonce trên script, tương tác đặt lịch và Console. | CSS còn cho phép kiểu nội tuyến. Máy phát triển dùng unsafe-eval cho Next. [HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security) chỉ đặt trên HTTPS ngoài môi trường phát triển, chưa kiểm TLS, CDN hay WAF. |
| Quyền riêng tư | Kiểm no-store ở lịch và API, no-referrer, URL chuẩn bỏ tham số, trang riêng vắng trong sitemap. BR-10 so sánh dịch vụ trước và sau khi ẩn. | Chưa gửi dữ liệu đến công cụ đo lường. Quyền máy chủ vẫn là kiểm soát chính, độc lập với robots. |
| Phục hồi | Hai bản mã hóa với khóa sao lưu riêng, xác thực từng tệp, thử phục hồi SQL và tệp đa phương tiện, đọc lại dữ liệu giả cùng khóa. | Cùng máy, còn phụ thuộc tài khoản Windows. Chưa kiểm thảm họa mất máy hoặc luân chuyển khóa. |

Khi thử bản đóng gói phát hiện thứ tự chỉ thị CSP khiến Next không gắn nonce cho mã tương tác. Đã đặt `script-src` trước `script-src-attr`, giữ lệnh cấm trình xử lý sự kiện trong thuộc tính HTML. Có kiểm thử hồi quy ở [production-smoke.mjs](../scripts/production-smoke.mjs) và [hardening.spec.ts](../tests/e2e/hardening.spec.ts).

# Kiểm tra bảo mật · GĐ4

16/12/2026 · [Bằng chứng thực chạy](KIEM_TRA_GD4.md) · [Giới hạn](HAN_CHE.md)

| Nội dung | Kiểm tra | Kết quả |
|---|---|---|
| Kiểm quyền | Khách không đọc được chi tiết nội bộ, bác sĩ phụ không khóa lịch, chủ được khóa và đổi ca. Phiên tự tải danh sách không gia hạn đăng nhập. | Đạt các bài HTTP, phần gia hạn kiểm bằng mã |
| Liên kết riêng | Kiểm mã, token giả, hết hạn, vừa cấp lại và trường ID lạ. URL dùng phần sau dấu #, thân POST kiểm bằng Zod. Máy chủ dùng HMAC tách mục đích để tạo liên kết từ định danh ngẫu nhiên, lưu băm để tra cứu. | Đạt trường hợp đã thử |
| Gửi yêu cầu | Thiếu CSRF bị chặn, bẫy bot và câu hỏi sau lượt thứ 4 trong một phút. Tối đa hai lịch chờ cho cùng số chuẩn hóa. Khóa chống gửi lặp gắn nội dung. | Đạt ở dev |
| Dữ liệu | Dữ liệu liên hệ, giám hộ, mô tả và chi tiết sự kiện dùng AES-256-GCM với mục đích riêng. Điện thoại tra bằng HMAC. Ghi sự kiện truy cập và thay đổi, không ghi nội dung khách vào nhật ký. | Kiểm mã và đường đọc ghi dữ liệu mẫu, chưa đánh giá độc lập |
| MySQL | Tách người dùng đặt lịch, quyền tài khoản xác thực giữ riêng. Giới hạn tài khoản đọc cũ vào các bảng phục vụ kiểm mẫu. Quyền DELETE của tài khoản lịch chỉ cho ô giữ chỗ. | Đạt các phép kiểm quyền và ghi đồng thời |
| Phát hành | Máy chủ local chỉ nghe trên loopback. API lịch và quản trị bị chặn ở bản build local. Hộp thư thử chỉ dùng trên máy tin cậy. | Đã thử chặn, chưa kiểm triển khai thật |

# Kiểm tra bảo mật · GĐ3

Ngày 15/12/2026 · [Kết quả chạy](KIEM_TRA_GD3.md) · [Sự cố](SU_CO.md) · [Giới hạn](HAN_CHE.md)

| Hạng mục | Cách kiểm và bằng chứng | Kết quả |
|---|---|---|
| Tài khoản chủ | [Kiểm thử tạo chủ](../tests/owner.test.ts) mô phỏng ba trường hợp cấp lần đầu, chặn cấp trùng và cấp mới khi hết hạn trước kích hoạt | Đạt ở mức mô phỏng. Chưa khởi tạo chủ thật |
| Quản trị cần đăng nhập | Khi chưa có phiên, máy chủ chuyển bốn màn hình quản trị về đăng nhập. Bản build với cấu hình local trả 404 khi mở quản trị, không lộ mẫu | Đạt |
| Phân quyền | [Ma trận](../tests/identity.test.ts) bao phủ 17 thao tác, chủ, phụ, khách và vai trò lạ. [Bài thử HTTP](../tests/e2e/identity.spec.ts) xác minh bác sĩ phụ không đọc được tài khoản và nhật ký hoặc thu hồi phiên người khác | Đạt trong phạm vi GĐ3 |
| Mật khẩu | Zod từ 12 đến 128 ký tự, Argon2id 64 MiB, 3 vòng, một luồng. Kiểm chuỗi băm, đúng và sai | Đạt |
| TOTP và khôi phục | Thực hiện trên 2 vai trò, nhận mã 6 số, kiểm mã hóa AES-256-GCM, từ chối dùng lại, 8 mã khôi phục băm HMAC, khôi phục yêu cầu xác thực lại ứng dụng. Không chụp QR, mật khẩu hay mã dự phòng | Đạt bằng mã do bộ thử sinh. Chưa thử điện thoại thật |
| Chống giả mạo yêu cầu | [Route quản trị](../src/app/api/quan-tri/route.ts) kiểm Origin chính xác, CSRF ràng buộc với cookie phiên và bước xác thực. Thử thiếu token, sai nguồn, trường thừa và yêu cầu vượt 8 KiB | Đạt |
| Phiên | Cookie __Host- với Secure, HttpOnly, SameSite Strict. Mã phiên ngẫu nhiên, lưu HMAC ở MySQL. Thử hết hạn khi nhàn rỗi, đăng xuất, khóa người dùng, đổi mật khẩu và [thu hồi từ trình duyệt khác](../tests/e2e/sessions.spec.ts) | Đạt |
| Cảnh báo | Kiểm sự kiện NEW_DEVICE và LOCKED. 5 lần sai thì khóa 15 phút. Thông báo gần đây tại mục Bảo mật và dấu báo trên Hôm nay. Mỗi tiến trình giới hạn thêm 120 yêu cầu thay đổi mỗi phút, trừ đăng xuất | Đạt tại ứng dụng. Không có kênh gửi ngoài |
| Nhật ký | [Kiểm SHOW GRANTS](../scripts/verify-identity.ts) với hai tài khoản MySQL xác thực độc lập. Chỉ cấp SELECT, INSERT cho audit_logs. Kiểm sự kiện từ chối, đăng nhập, khóa và thu hồi. Kiểm mẫu log không có mật khẩu, TOTP secret và mã dự phòng | Đạt ở quyền tài khoản ứng dụng |
| Ngoài phạm vi | HTTPS tại môi trường triển khai, kiểm quyền cho lịch, chat, giá, xuất dữ liệu, nhật ký tương ứng, kiểm ASVS độc lập, sao lưu và khôi phục dữ liệu, quản lý khóa thật | Chưa kiểm được ở GĐ3 |

## Cơ sở triển khai

- Đối chiếu [hướng dẫn lưu mật khẩu OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) và [khóa tạm tài khoản](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html). Mức thời gian và ngưỡng cụ thể do dự án chọn.
- Mã TOTP đổi sau 30 giây, cho phép chênh một bước, khóa hàng khi kiểm tra và chỉ nhận bước mới hơn sau lần đã dùng. Xem [RFC 6238, mục 5.2](https://www.rfc-editor.org/rfc/rfc6238.html#section-5.2).
- Tham chiếu [quản lý phiên của OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [chống CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) và [thuộc tính cookie trên MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie). Cổng 3105 dành cho máy cục bộ. Chưa nghiệm thu vận hành mạng thật.

---

## Kiểm tra bảo mật · GĐ2

## Đã thực hiện trong phạm vi mẫu

- Cổng dev, bản build thử và cổng MySQL của dự án chỉ lắng nghe trên 127.0.0.1. Không phát hành. Không có tuyến API nghiệp vụ hoặc tài khoản giả đăng nhập. Màn hình bác sĩ kiểm môi trường ở máy chủ trước khi nhập phần giao diện và dữ liệu mẫu.
- Middleware đặt chính sách nội dung theo từng yêu cầu với nonce cho script, chặn nhúng trong frame, tắt gửi biểu mẫu, chặn dò loại nội dung và giới hạn quyền thiết bị. Chỉ dev cho phép đánh giá mã động phục vụ công cụ phát triển. Kiểu nội tuyến vẫn được phép để hỗ trợ Next và Radix. Rà lại chính sách trước khi tích hợp dịch vụ thật.
- MySQL có tài khoản ứng dụng chỉ đọc tách khỏi tài khoản migration. Tệp cấu hình không ghi đè khi đã tồn tại. Chìa khóa dữ liệu, HMAC và sao lưu được sinh riêng ở máy, chưa dùng để xử lý dữ liệu thật. Không đưa vào Git. Seed và kiểm tra chỉ trỏ vào vts_demo, không chạy khi NODE_ENV là production.
- Hai ràng buộc duy nhất chặn trùng ô 15 phút theo nhân sự và theo ghế. CHECK giới hạn vai trò chính có ghế, vai trò phụ không giữ thêm ghế và ô giờ thẳng mốc. Chưa xác minh giao dịch đặt lịch hoàn chỉnh.
- `npm audit` từng cảnh báo phụ thuộc gián tiếp effect của Prisma. Đã cố định phiên bản 3.22.6 bằng overrides, giữ dòng 3.x và kiểm lại. Cần rà soát khi nâng phiên bản.

## Việc còn lại

[Giới hạn GĐ2](HAN_CHE.md) và mục 11 của đặc tả vẫn áp dụng. Chưa kiểm ASVS, quyền với dữ liệu thật, chống gửi lặp, đồng thời, sao lưu hoặc phục hồi. Mỗi giai đoạn cần thực hiện kiểm soát đi cùng tính năng, kiểm thử và cập nhật hồ sơ. Không dùng thiết lập dev để phát hành.
