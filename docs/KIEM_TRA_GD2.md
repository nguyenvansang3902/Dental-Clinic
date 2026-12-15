# Kết quả thực chạy ngày 15/12/2026

Windows · Node 24.21.0 · npm 11.19.0 · Next.js 16.5.1 · MySQL 8.4.11 · Playwright Chromium. Các lệnh dưới đây đều kết thúc với mã 0. Cảnh báo NO_COLOR của Node liên quan màu đầu ra khi chạy các tiến trình kiểm thử.

## Phạm vi

- Đã chạy setup, áp dụng migration 202612150001_init, nạp mẫu hai lần và kiểm lại bằng tài khoản chỉ đọc. Kiểm tra số hàng mẫu, phân công và hai chỉ mục duy nhất. Chưa thực hiện bài thử đồng thời của GĐ4.
- Bốn bài Vitest kiểm bản dịch, khóa nhãn hệ thống, thông tin mẫu và các cặp màu. Anh và Trung có nhãn hệ thống, nội dung khám đang dùng tiếng Việt. Sáu lượt bàn phím là chạy lặp riêng một bài trong 16 bài trình duyệt.
- Playwright kiểm 9 tổ hợp màn hình và kích thước. Có quét axe ở ba trang vi, hai trang khách en/zh và một số trạng thái đặt lịch, lịch trống. Không phát hiện lỗi serious hoặc critical trên những trạng thái đã quét. Không kết luận đạt mọi tiêu chí WCAG.
- Có thử chữ 125% tại 360 px, chiều rộng 320, 390, 640, 760, 960, 1140, 1440 px, vùng tương tác 44 px, nút radio và checkbox tính cả nhãn. Có kiểm giữ dữ liệu khi quay lại, người giám hộ, ô đồng ý, không gửi yêu cầu nghiệp vụ, menu bằng bàn phím, Esc và chế độ giảm chuyển động.
- Đo trang chủ trong bản build, khung 360 × 800 ở máy này, không mô phỏng mạng chậm. LCP tính theo mili giây, CLS đo dịch chuyển bố cục. KB cộng transferSize tài nguyên phụ, không tính tài liệu HTML. Giá trị này chỉ áp dụng cho lần chạy ghi dưới đây.

## Vấn đề đã xử lý

Đã ghim phụ thuộc effect sau cảnh báo audit, dùng khóa công khai của container khi kết nối MySQL lần đầu, sửa tên truy cập trên nút ngôn ngữ gọn, giữ tiêu điểm khi chuyển ngày và nối báo lỗi với trường. Bài thử bàn phím chờ đúng tiêu điểm sau từng phím và đợi phông chữ, hình ảnh sau mỗi lần đổi trang. Đã chạy lại đầy đủ sau chỉnh sửa.

## Đầu ra cuối

### `npm.cmd run db:verify`

```text
> vuon-tam-smile@0.2.0 db:verify
> tsx prisma/verify.ts

Đạt • 15 dịch vụ ẩn, phân công, ghế, khóa duy nhất cho ghế và người theo ô giờ.
```

### `npm.cmd run check`

```text
> vuon-tam-smile@0.2.0 check
> npm run lint && npm run typecheck && npm test && npm audit --audit-level=high


> vuon-tam-smile@0.2.0 lint
> eslint . --max-warnings 0


> vuon-tam-smile@0.2.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully

> vuon-tam-smile@0.2.0 test
> vitest run


 RUN  v4.1.12 <project-root>


 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  17:47:31
   Duration  308ms (transform 55ms, setup 0ms, import 144ms, tests 7ms, environment 0ms)

found 0 vulnerabilities
```

### `npm.cmd run test:e2e`

```text
> vuon-tam-smile@0.2.0 test:e2e
> playwright test


Running 16 tests using 2 workers

(node:31204) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:14372) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok  2 tests\e2e\demo.spec.ts:71:5 › trang-chu • 768 (1.2s)
  ok  1 tests\e2e\demo.spec.ts:71:5 › trang-chu • 360 (1.3s)
  ok  4 tests\e2e\demo.spec.ts:71:5 › dat-lich • 360 (977ms)
  ok  3 tests\e2e\demo.spec.ts:71:5 › trang-chu • 1280 (1.2s)
  ok  5 tests\e2e\demo.spec.ts:71:5 › dat-lich • 768 (894ms)
  ok  6 tests\e2e\demo.spec.ts:71:5 › dat-lich • 1280 (858ms)
  ok  7 tests\e2e\demo.spec.ts:71:5 › hom-nay • 360 (894ms)
  ok  8 tests\e2e\demo.spec.ts:71:5 › hom-nay • 768 (855ms)
  ok  9 tests\e2e\demo.spec.ts:71:5 › hom-nay • 1280 (955ms)
  ok 10 tests\e2e\demo.spec.ts:102:1 › Co giãn ở các khoảng giữa và phóng chữ (1.3s)
  ok 11 tests\e2e\demo.spec.ts:117:1 › Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết (2.4s)
  ok 12 tests\e2e\demo.spec.ts:165:1 › Điện thoại • đặt mẫu, lỗi cạnh ô, quay lại và đồng ý tự nguyện (3.0s)
  ok 13 tests\e2e\demo.spec.ts:226:1 › Hôm nay • xác nhận và báo khách là hai việc riêng (1.3s)
  ok 14 tests\e2e\demo.spec.ts:243:1 › Trang chủ tiếng Anh và Trung giữ cảnh báo, giao diện và cờ đúng (1.6s)
  ok 15 tests\e2e\demo.spec.ts:259:1 › Bộ chọn quốc kỳ và phần người giám hộ (1.5s)
  ok 16 tests\e2e\demo.spec.ts:279:1 › Menu khách, hộp chat mẫu, FAQ và giảm chuyển động (699ms)

  16 passed (11.8s)
```

### `npm.cmd run test:e2e -- --grep "fallback" --repeat-each=6`

```text
> vuon-tam-smile@0.2.0 test:e2e
> playwright test --grep fallback --repeat-each=6


Running 6 tests using 2 workers

(node:30508) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:14284) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok 1 tests\e2e\demo.spec.ts:117:1 › Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết (3.0s)
  ok 2 tests\e2e\demo.spec.ts:117:1 › Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết (3.0s)
(node:27116) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:17092) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok 4 tests\e2e\demo.spec.ts:117:1 › Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết (2.8s)
  ok 3 tests\e2e\demo.spec.ts:117:1 › Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết (2.8s)
(node:30368) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:8428) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok 6 tests\e2e\demo.spec.ts:117:1 › Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết (3.0s)
  ok 5 tests\e2e\demo.spec.ts:117:1 › Bàn phím, ngôn ngữ, cờ, fallback, phông chữ và liên kết (3.0s)

  6 passed (11.1s)
```

### `npm.cmd run build`

```text
> vuon-tam-smile@0.2.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
- Environments: .env
✓ Running next.config.ts took 47ms
- Experiments (use with caution):
  ⨯ agentUpgrade

  Creating an optimized production build ...
✓ Compiled successfully in 271ms
  Running TypeScript ...
  Finished TypeScript in 1606ms ...
  Collecting page data using 7 workers ...
  Generating static pages using 7 workers (0/4) ...
  Generating static pages using 7 workers (1/4)
  Generating static pages using 7 workers (2/4)
  Generating static pages using 7 workers (3/4)
✓ Generating static pages using 7 workers (4/4) in 88ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/dat-lich
└ ƒ /quan-tri


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand
```

### `npm.cmd run test:build`

```text
> vuon-tam-smile@0.2.0 test:build
> node scripts/production-smoke.mjs

▲ Next.js 16.5.1
- Local:         http://127.0.0.1:3106
- Network:       http://127.0.0.1:3106
✓ Ready in 165ms
✓ Running next.config.ts took 58ms
Trang chủ • 360px • localhost { lcp: 396, cls: 0, KB: 387, external: 0 }
Admin HTTP 404 • chứa lịch mẫu false
Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build
```
