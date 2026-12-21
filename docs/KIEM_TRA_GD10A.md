# GĐ10A · Bảo mật trên Windows · 21/12/2026

**Chi phí dịch vụ bổ sung 0 đồng.** Dùng máy, Docker, MySQL, trình duyệt và công cụ có sẵn. Không mở dịch vụ ra Internet, không gửi cảnh báo ra ngoài, không mua gói hay thay khóa. Chỉ thử với dữ liệu giả. Đây là kết quả kiểm tra nội bộ, chưa có kiểm định độc lập.

## Chủ phòng khám kiểm tra bằng cách nào?

Chạy `npm run dev`, đăng nhập và chọn **Tài khoản của tôi → [Bảo mật](http://127.0.0.1:3105/quan-tri/bao-mat)**. Xem lần kiểm tra sao lưu gần nhất và các sự kiện tài khoản. Trang đang hiển thị tự cập nhật sau mỗi 45 giây, không kéo dài thời gian đăng nhập. Bác sĩ phụ chỉ thấy sự kiện của mình và không nhận thông tin sao lưu. [Sổ tay trang 19](../output/pdf/Chu-phong-kham.pdf#page=19) · [Xử lý sự cố](SU_CO.md) · [Ảnh đối chiếu](THIET_KE.md).

- Cảnh báo khi có ít nhất 5 lần xác thực sai hoặc khóa trong 10 phút, tính trên phạm vi được xem. Riêng từng tài khoản vẫn bị khóa 15 phút khi đạt 5 lần sai theo bộ đếm đăng nhập. Hai cơ chế này độc lập.
- Mỗi tiến trình giới hạn yêu cầu xác thực ở 120 lần/phút, 30 lần/trình duyệt, tối đa 4 lượt xử lý đồng thời và 2 lượt/trình duyệt. Bắt đầu đăng nhập tối đa 12 lần/phút/trình duyệt. Đăng xuất và thu hồi phiên không dùng chung hạn mức đăng nhập.
- Chat giới hạn 64 kết nối nhận sự kiện đồng thời và 5 kết nối/phiên. Khai báo có ảnh phải khớp với tệp gửi. API lịch giới hạn tổng 900 lượt/phút, trong đó tra mã tối đa 10 lượt/trình duyệt và 120 lượt tổng, đọc riêng tối đa 30 lượt/trình duyệt và 240 lượt tổng. Bộ đếm theo tiến trình, chưa chia sẻ qua nhiều máy.
- Đã bỏ quyền đọc nhật ký của tài khoản lịch trên máy này. Trên máy nâng cấp từ GĐ9, chạy `node scripts/booking-grants.mjs` một lần sau khi khởi động MySQL. Bản cài mới áp dụng lúc tạo quyền. Trình kiểm so sánh quyền thật theo kho, bảng và cột cho từng tài khoản.
- Khóa mã hóa dữ liệu, tra cứu và sao lưu của hai kho phải khác nhau. Kiểm bản phục hồi khóa Windows khi mở dự án. Tác vụ kiểm tra sao lưu đọc hai bản cùng ngày khi khởi chạy và mỗi giờ, xác thực danh mục và từng tệp, đối chiếu nội dung sau giải mã. Không ghi đè khóa. Báo cũ nếu thiếu kết quả hôm nay hoặc đã quá 90 phút.

## Bằng chứng kiểm tra

| Lệnh trên Windows | Kết quả quan sát được |
| --- | --- |
| `npm.cmd run check` | ESLint, TypeScript đạt. Vitest `10 passed (10)`, `57 passed (57)`. npm audit trả `found 0 vulnerabilities` cho các gói tại thời điểm kiểm. |
| `npm.cmd run db:identity` và chạy lại với `VTS_TEST=1` trong tiến trình riêng | Cả `vts_demo` và `vts_checks` báo đúng quyền 4 tài khoản. Với bảng nhật ký, cả 4 chỉ được ghi thêm, riêng tài khoản xác thực được đọc. |
| `npm.cmd run test:booking` | BR-01, 20 yêu cầu cùng giờ cho 1 lượt giữ chỗ, 19 lượt bị từ chối do trùng. BR-07, 1 ms trước mốc 14 ngày còn xem được, đúng mốc ngừng tra cứu và vẫn giữ lịch nội bộ. |
| `npm.cmd run test:e2e` | `49 passed (2.1m)`. Kiểm tra khách chưa đăng nhập, phân quyền cảnh báo, không gia hạn phiên, đăng xuất, sai khai báo ảnh và giao diện. Lần đầu đạt 48/49 do dòng kéo thả nằm sát mép vùng cuộn khi có nhiều lịch thử. Đã căn giữa dòng trước khi kéo và chạy lại toàn bộ, giữ nguyên điều kiện kiểm kết quả. |
| `npm.cmd run build`, `npm.cmd run test:build` | Tạo 12/12 trang tĩnh. Khi chưa cấu hình máy chủ, Admin, API lịch cục bộ và API cảnh báo đều trả 404. Trang chủ 360 px trên máy này có LCP 1.372 giây, CLS 0, 381 KB và 0 yêu cầu bên ngoài. |
| `node scripts/preview-languages.mjs` | `en OK`, `zh OK`. |
| `node scripts/handbook.mjs` | Đối chiếu mục lục, ảnh, đúng vai trò và tràn trang ở 360, 768, 940, 1280 px. Sổ tay chủ 20 trang, bác sĩ phụ 9 trang. |
| `npm.cmd run db:verify-backup` | `verified pair and Windows keyring`. Máy hiện tại có một tiến trình theo dõi. |

### Diễn tập phục hồi

Dùng kho kiểm thử sau khi đã chạy bộ kiểm thử trình duyệt để có đủ dữ liệu giả. Không trỏ website vào kho phục hồi.

```powershell
npm.cmd run db:backup -- --checks
npm.cmd run db:restore -- --checks --replica
npm.cmd run db:restore -- --checks
```

Đã phục hồi độc lập từng bản vào MySQL tạm, cách ly mạng. Mỗi lần đều đọc lại được liên hệ giả, đối chiếu mã tra số điện thoại, nội dung tin và ảnh. Kết quả khớp 30 bảng, 205 lịch, 205 tin nhắn, 37 tệp đính kèm và 32 tệp media. Số lượng có thể khác ở lần chạy tiếp theo. Container phục hồi đã dừng. Không ghi đè dữ liệu đang chạy.

## Đối chiếu một phần tiêu chuẩn

Tham chiếu [OWASP ASVS 5.0.0](https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release). Bảng chỉ nêu các yêu cầu đã xem trong phạm vi này. Không suy ra đạt toàn bộ cấp độ ASVS từ các kiểm thử này.

| Mã yêu cầu | Bằng chứng trong dự án | Giới hạn còn lại |
| --- | --- | --- |
| V2.4.1, V6.1.1 | `src/auth/limits.ts`, các API xác thực, lịch, chat và `tests/security10.test.ts` kiểm tra hạn mức, thời hạn, giải phóng kết nối | Chưa thử tải ngoài máy hoặc nhiều tiến trình. |
| V3.3.1–4, V3.5.1 | `src/auth/http.ts` và API quản trị dùng cookie phiên __Host-, Secure, HttpOnly, SameSite Strict, kiểm nguồn và mã chống giả mạo cho thao tác ghi | Chưa kiểm proxy và HTTPS tại nơi triển khai. |
| V5.2.1–2 | API chat kiểm kích thước, kiểu ảnh, tính nhất quán của yêu cầu trong `tests/e2e/chat-api.spec.ts` | Phạm vi kiểm lần này là ảnh chat. Còn cần kiểm hạ tầng tải tệp và video. |
| V6.3.3, V6.5.1, V6.5.5 | `src/auth/service.ts` kiểm hai bước, ngăn dùng lại bước TOTP và mã khôi phục trong giao dịch | TOTP có sai lệch cho phép một bước hai phía. Chưa kết luận đạt giới hạn hiệu lực nghiêm ngặt của V6.5.5. |
| V7.1.1, V7.3.1–2, V7.4.1–3 | Phiên quản trị hết hạn sau 30 phút không thao tác hoặc tối đa 12 giờ. Thu hồi khi đăng xuất, khóa hoặc đổi thông tin bảo mật. `tests/e2e/alerts.spec.ts` kiểm tác vụ đọc nền | Cần thử trên thiết bị và ca trực thực tế. |
| V8.2.1–3, V14.3.2 | Lọc theo quyền tại máy chủ và chỉ chọn trường cần thiết. API cảnh báo dùng `private, no-store`, kiểm phiên và không trả nhật ký thô | Cần kiểm lại quy tắc lưu đệm tại proxy. |
| V11.1.1, V13.3.1–2 | `scripts/archive.mjs`, `scripts/grants.ts`, `scripts/verify-identity.ts` và [quy trình giữ khóa](SU_CO.md) | Tệp .env phát triển còn chứa khóa. DPAPI phụ thuộc tài khoản Windows. Chưa có kho khóa ngoài máy hay diễn tập thay khóa. |
| V16.3.1–3, V16.4.2–3 | Nhật ký đăng nhập, thay đổi tài khoản và một số lần từ chối quyền. Các tài khoản ứng dụng không được sửa hoặc xóa nhật ký | Quản trị viên cơ sở dữ liệu vẫn có đặc quyền. Chưa chuyển nhật ký đến hệ thống độc lập, chưa đáp ứng V16.4.3. |

## Trước khi dùng dữ liệu thật

Hai bản trên cùng máy vẫn có thể mất cùng lúc. Cần thống nhất với doanh nghiệp về lưu giữ dữ liệu, nơi bảo quản khóa, sao lưu ngoài máy, diễn tập mất cả máy, giám sát độc lập, kiểm thử trên hạ tầng thật và người chịu trách nhiệm xử lý cảnh báo. Xem [kế hoạch triển khai](TRIEN_KHAI.md) và [giới hạn](HAN_CHE.md). Chưa đặt mua hoặc kích hoạt hạng mục nào trong số này.
