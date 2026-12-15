# Kết quả chạy GĐ3 · 15/12/2026

Tất cả lệnh dưới đây trả mã 0 tại lần chạy cuối. Đã bỏ dòng cảnh báo lặp về màu hiển thị của Node khỏi phần Playwright. Kiểm tra trên Windows, Chromium với tài khoản giả trong vts_checks riêng. Nội dung mẫu đặt lịch và chat chưa nối dữ liệu thật. Chỉ chụp giao diện dùng dữ liệu giả, không lưu ảnh mã QR, mật khẩu hoặc mã dự phòng.

- **Đơn vị** kiểm ma trận quyền theo từng thao tác, chuẩn hóa dữ liệu, sinh và khóa tài khoản chủ, băm mật khẩu, mã hóa có xác thực, CSRF và khôi phục. Ba bài tạo chủ dùng mô phỏng lớp cơ sở dữ liệu. Chưa tạo chủ thật trong vts_demo.
- **Trình duyệt** giữ 16 bài GĐ2, bổ sung đăng nhập trước khi kiểm trang bác sĩ. 10 bài mới kiểm khách, bác sĩ phụ và chủ, kích hoạt lần đầu, khóa tạm, xác thực lại, phiên hết hạn, thu hồi trên thiết bị khác, chống dùng lại mã, khôi phục và giao diện quản trị. Các phép thử TOTP dùng ứng dụng mô phỏng trong tiến trình kiểm thử. Chưa kiểm bằng điện thoại thật.
- **Khắc phục** lần chạy đầu phát hiện trường mã khôi phục gửi sai tên. Đã sửa giao diện theo hợp đồng kiểm tra máy chủ và chạy lại cả bài riêng cùng toàn bộ bộ kiểm thử. Kiểm tách quyền MySQL cũng đã chạy trên vts_checks, cho cùng kết quả chỉ đọc và thêm nhật ký.
- **Bản build** dùng môi trường local phải trả 404 ở trang quản trị. Đăng nhập GĐ3 chạy trên máy chủ phát triển. Đo LCP, CLS và dung lượng tài nguyên phụ của trang chủ trên máy cục bộ, không đánh giá hiệu năng mạng thực.

[Ảnh và hướng dẫn](../XEM-GD3.html) · [Bằng chứng bảo mật](BAO_MAT_KIEM_TRA.md) · [Giới hạn](HAN_CHE.md)

## `npm.cmd run db:verify`

```text
> vuon-tam-smile@0.3.0 db:verify
> tsx prisma/verify.ts

Đạt • 15 dịch vụ ẩn, phân công, ghế, khóa duy nhất cho ghế và người theo ô giờ.
```

## `npm.cmd run db:identity`

```text
> vuon-tam-smile@0.3.0 db:identity
> tsx scripts/verify-identity.ts

vts_demo • Quyền chỉ trong 5 bảng xác thực. Nhật ký chỉ SELECT và INSERT.
```

## `npm.cmd run check`

```text
> vuon-tam-smile@0.3.0 check
> npm run lint && npm run typecheck && npm test && npm audit --audit-level=high


> vuon-tam-smile@0.3.0 lint
> eslint . --ignore-pattern .next-checks --max-warnings 0


> vuon-tam-smile@0.3.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully

> vuon-tam-smile@0.3.0 test
> vitest run


 RUN  v4.1.12 <project-root>


 Test Files  3 passed (3)
      Tests  29 passed (29)
   Start at  18:13:11
   Duration  962ms (transform 203ms, setup 0ms, import 637ms, tests 985ms, environment 0ms)

found 0 vulnerabilities
```

## `npm.cmd run test:e2e`

```text
> vuon-tam-smile@0.3.0 test:e2e
> playwright test


Running 26 tests using 2 workers

  ok  2 tests\e2e\demo.spec.ts:72:5 › trang-chu • 360 (2.0s)
  ok  1 tests\e2e\demo.spec.ts:72:5 › trang-chu • 768 (2.0s)
  ok  3 tests\e2e\demo.spec.ts:72:5 › trang-chu • 1280 (1.1s)
  ok  5 tests\e2e\demo.spec.ts:72:5 › dat-lich • 768 (927ms)
  ok  4 tests\e2e\demo.spec.ts:72:5 › dat-lich • 360 (2.0s)
  ok  6 tests\e2e\demo.spec.ts:72:5 › dat-lich • 1280 (853ms)
  ok  8 tests\e2e\demo.spec.ts:72:5 › hom-nay • 768 (1.8s)
  ok  7 tests\e2e\demo.spec.ts:72:5 › hom-nay • 360 (2.7s)
  ok  9 tests\e2e\demo.spec.ts:72:5 › hom-nay • 1280 (1.4s)
  ok 10 tests\e2e\demo.spec.ts:104:1 › Co giãn ở các khoảng giữa và phóng chữ (1.9s)
  ok 11 tests\e2e\demo.spec.ts:120:1 › Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết (2.5s)
  ok 12 tests\e2e\demo.spec.ts:168:1 › Điện thoại • đặt mẫu, lỗi cạnh ô, quay lại và đồng ý tự nguyện (2.9s)
  ok 13 tests\e2e\demo.spec.ts:229:1 › Hôm nay • xác nhận và báo khách là hai việc riêng (1.8s)
  ok 14 tests\e2e\demo.spec.ts:247:1 › Trang chủ tiếng Anh và Trung giữ cảnh báo, giao diện và cờ đúng (1.7s)
  ok 16 tests\e2e\demo.spec.ts:283:1 › Menu khách, hộp chat mẫu, FAQ và giảm chuyển động (718ms)
  ok 15 tests\e2e\demo.spec.ts:263:1 › Bộ chọn quốc kỳ và phần người giám hộ (1.5s)
  ok 17 tests\e2e\identity.spec.ts:34:1 › Khách không có phiên, sai nguồn, thiếu CSRF, trường thừa và kích thước (1.4s)
  ok 18 tests\e2e\identity.spec.ts:75:1 › Bác sĩ phụ dùng Hôm nay, không xem nhật ký, quản lý tài khoản hay thu hồi phiên người khác (2.1s)
  ok 20 tests\e2e\identity.spec.ts:188:1 › Khóa sau năm lần sai, cảnh báo và phiên nhàn rỗi (1.6s)
  ok 19 tests\e2e\identity.spec.ts:126:1 › Khởi tạo, xác thực hai bước và khôi phục trên điện thoại (3.1s)
  ok 21 tests\e2e\identity.spec.ts:226:1 › Chủ phòng khám xác nhận lại khi tạo và khóa bác sĩ phụ (2.0s)
  ok 22 tests\e2e\identity.spec.ts:277:1 › Một mã chỉ dùng được một lần, cập nhật mật khẩu thu hồi toàn bộ phiên (1.7s)
  ok 23 tests\e2e\identity.spec.ts:317:3 › Giao diện nhân viên • 360 (3.8s)
  ok 24 tests\e2e\identity.spec.ts:317:3 › Giao diện nhân viên • 768 (3.8s)
  ok 26 tests\e2e\sessions.spec.ts:3:1 › Đăng nhập bằng mã mới trên thiết bị thứ hai và thu hồi phiên từ giao diện (2.0s)
  ok 25 tests\e2e\identity.spec.ts:317:3 › Giao diện nhân viên • 1280 (3.8s)

  26 passed (32.7s)
```

## `npm.cmd run build`

```text
> vuon-tam-smile@0.3.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
- Environments: .env
✓ Running next.config.ts took 42ms
- Experiments (use with caution):
  ⨯ agentUpgrade

  Creating an optimized production build ...
✓ Compiled successfully in 581ms
  Running TypeScript ...
  Finished TypeScript in 2.3s ...
  Collecting page data using 12 workers ...
  Generating static pages using 12 workers (0/8) ...
  Generating static pages using 12 workers (2/8)
  Generating static pages using 12 workers (4/8)
  Generating static pages using 12 workers (6/8)
✓ Generating static pages using 12 workers (8/8) in 99ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/dat-lich
├ ƒ /api/quan-tri
├ ƒ /quan-tri
├ ƒ /quan-tri/bao-mat
├ ƒ /quan-tri/dang-nhap
├ ƒ /quan-tri/nhat-ky
└ ƒ /quan-tri/tai-khoan


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand
```

## `npm.cmd run test:build`

```text
> vuon-tam-smile@0.3.0 test:build
> node scripts/production-smoke.mjs

▲ Next.js 16.5.1
- Local:         http://127.0.0.1:3106
- Network:       http://127.0.0.1:3106
✓ Ready in 162ms
✓ Running next.config.ts took 50ms
Trang chủ • 360px • localhost { lcp: 744, cls: 0, KB: 388, external: 0 }
Admin HTTP 404 • chứa lịch mẫu false
Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build
```
