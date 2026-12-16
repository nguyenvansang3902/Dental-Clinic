# Kiểm tra đặt lịch · GĐ4

16/12/2026 · Dữ liệu giả · [51 ảnh](../XEM-GD4.html) · [Cách bấm thử](../README.md) · [Phạm vi và giới hạn](HAN_CHE.md)

## Tra cứu bằng mã và hết hạn sau khám

Mốc `a168728` và `f5fc239` · 16/12/2026 · BR-07. Bài kiểm tra đầu tiên trên mã nguồn cũ thất bại vì máy chủ chưa nhận thao tác tra cứu. Sau khi triển khai đã chạy lại toàn bộ trên máy thử.

- `npm.cmd run check` đạt 40/40, kiểm kiểu và cú pháp đạt, npm audit không báo lỗ hổng. Mã cũ và mới đều qua chuẩn hóa. Mã không cấp quyền truy cập riêng, xem chi tiết, đổi hay hủy.
- `npm.cmd run test:booking` đạt trên MySQL của kho kiểm thử. Dùng giao dịch hoàn tác để mô phỏng thời điểm hoàn tất độc lập với giờ hẹn và sự kiện nhắc sau đó. Một mili giây trước mốc 14 ngày vẫn có kết quả. Đúng mốc và sau mốc, cả mã mới và mã cũ bị chặn. Liên kết quản lý không thể vượt mốc, lịch nội bộ vẫn còn. Nếu thiếu sự kiện hoàn thành, máy chủ từ chối. Trong 20 yêu cầu cùng giờ, chỉ một yêu cầu giữ được chỗ.
- `npm.cmd run test:e2e` đạt 39/39 trong 54,6 giây. Kiểm giá trị gửi đến bộ nhớ tạm mô phỏng, dán mã, nhập thường, nhập thiếu gạch nối, đổi trình duyệt, trạng thái chờ, xác nhận, đổi giờ, hoàn thành, mở lại từ trang riêng và tự ẩn khi đồng hồ trình duyệt vượt hạn. Kiểm phản hồi chỉ gồm mã, trạng thái, giờ bắt đầu, bác sĩ, hạn tra cứu. Tệp .ics không chứa mã. Giới hạn lượt tra mã trả HTTP 429 ở lần thứ 11 trong một phút với cùng trình duyệt.
- Đã xem bằng Chromium, kiểm axe và kích thước nút, bổ sung chiều rộng 320 px cho hộp tra cứu. Mở được đủ 51 ảnh đúng chiều rộng. Thử ở cổng 3105 với mã giả không tồn tại, kiểm đóng bằng Esc và trả tiêu điểm. Chưa kiểm trên điện thoại vật lý.
- `npm.cmd run build` và `npm.cmd run test:build` đạt. Bản đóng gói vẫn chặn API lịch nội bộ và quản trị. Chưa triển khai công khai.

## Kiểm lại bước nhập thông tin và đồng ý

Mốc `2fc17e6`, ngày 16/12/2026. Đã tái hiện lỗi cũ bằng Playwright. Sau khi sửa, ô trống và khoảng trắng được nhắc nhập số. Kiểm riêng số sai, số quốc tế, ô đồng ý mặc định trống, khóa và mở nút gửi, sửa thông tin, đổi ghi chú từ chat, xem chính sách. Máy chủ từ chối thiếu đồng ý, không đồng ý và gửi kèm đăng ký nhận tin. Lịch mới có một sự kiện PROCESS theo GD4-local-2. Kiểm rút từng lựa chọn cũ bằng dữ liệu giả trong kho kiểm thử.

- `npm.cmd run check` đạt 39/39, không có cảnh báo từ npm audit.
- `npm.cmd run test:booking` đạt, 20 yêu cầu đồng thời cùng giờ chỉ một yêu cầu giữ được chỗ.
- `npm.cmd run test:e2e` đạt 38/38 trong 51,3 giây. Đã xem các bước ở 360, 768 và 1280 px, kiểm chính sách trên ba đường dẫn ngôn ngữ, mở đủ 42 ảnh. Bản dịch chưa duyệt vẫn dùng tiếng Việt kèm thông báo.
- `npm.cmd run build` và `npm.cmd run test:build` đạt. Dữ liệu thử trên máy. Chưa phát hành hay xác nhận tuân thủ pháp lý.

## Kiểm lại cụm tư vấn và đặt lịch

Mốc `66b9eb0` ngày 16/12/2026. Tái hiện trên Chromium ở 1280 và 360 px. Trang cũ hiển thị năm nút đặt lịch, bốn nút chat và một nút hỏi chi phí cũng mở khung chat. Bài kiểm tra mới thất bại trên bản cũ ngay khi đếm nút Chat tư vấn.

- Ba bài mới ở 360, 768 và 1280 px kiểm tra chỉ có một cụm khi cuộn lần lượt qua phần mở đầu, cẩm nang, bác sĩ, bảng giá và liên hệ. Kiểm tra chọn nhu cầu, sửa câu gợi ý, đóng rồi mở lại, bấm đặt lịch riêng không làm ghi chú tự đính kèm. Thử thêm trở về đầu trang hai lần bằng logo.
- Kiểm tra thủ công trên Chromium ở các độ rộng trung gian và phóng chữ 200%. Đã thay phương án nút nổi góc dưới vì có thể che câu hỏi thường gặp. Kiểm tra lại ở 1707 px với chủ đề Răng ê buốt và mở đủ 36 ảnh trong bộ xem. Chưa thử trên điện thoại vật lý.
- `npm.cmd run check` đạt 39 bài. `npm.cmd run test:e2e` đạt 38 bài. `npm.cmd run build` và `npm.cmd run test:build` thành công. Một lần đo trên máy ở 360 px ghi nhận LCP 1000 ms, CLS 0, 406 KB và không gọi tài nguyên ngoài.

## Kiểm lại sau khi nâng cấp lần đầu

Đã chạy trên Windows với Chromium và dữ liệu giả. Hai bài bổ sung kiểm tám chủ đề bằng bàn phím, nội dung hiển thị tại chỗ, mở câu hỏi theo chủ đề, sửa và gắn ghi chú, không ghi vào URL hay bộ nhớ trình duyệt lâu dài, không gửi trước khi xác nhận và không cho chọn bác sĩ. Lịch thử tách khỏi lịch người dùng. Đã kiểm mở đủ 36 ảnh, đồng thời bấm thử trên cổng 3105 tại 360, 768, 1280 px.

```text
npm.cmd run check
Test Files  5 passed (5)
     Tests  39 passed (39)
found 0 vulnerabilities

npm.cmd run test:booking
BR-01 • 20 yêu cầu cùng giờ, 1 giữ chỗ, 19 bị từ chối do trùng
Tư vấn trực tiếp • chỉ bác sĩ chính, từ chối đổi bác sĩ từ máy khách.
BR-02 / 03 • cả hai người và giờ dọn bị giữ, MySQL chặn ghi trùng

npm.cmd run test:e2e
35 passed (49.0s)

npm.cmd run build
✓ Compiled successfully in 945ms
✓ Generating static pages using 14 workers (9/9) in 413ms

npm.cmd run test:build
Trang chủ • 360px • localhost { lcp: 264, cls: 0, KB: 407, external: 0 }
Admin HTTP 404 • chứa lịch mẫu false
API lịch local HTTP 404
Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build
```

Trong lần kiểm đầu đã phát hiện ảnh WebP chưa được phép trong Next, nút giờ sớm nhất có phần ngày giờ chưa được đọc đầy đủ và bảng tuần có thể thay dòng khi đang kéo. Đã sửa cả ba và chạy lại. Chỉ số tốc độ ở trên là một lần đo cục bộ. Chưa kiểm thiết bị thật hoặc trình đọc màn hình thật.

## Nguồn cho bác sĩ đối chiếu

Tài liệu tham khảo cho bản nháp tiếng Việt, chưa phải xác nhận chuyên môn của phòng khám.

- Ê buốt, đau răng và khó chịu chưa rõ nguyên nhân dựa trên [American Dental Association](https://www.mouthhealthy.org/all-topics-a-z/sensitive-teeth) và [NHS về đau răng](https://www.nhs.uk/symptoms/toothache/). Đã kiểm nguồn ADA qua Firecrawl.
- Nướu, răng lệch và đổi màu theo [NHS về bệnh nướu](https://www.nhs.uk/conditions/gum-disease/), [University Hospitals Sussex](https://www.uhsussex.nhs.uk/services/oral-maxillofacial/orthodontics/) và [Cleveland Clinic](https://my.clevelandclinic.org/health/symptoms/10958-tooth-discoloration).
- Răng bị bật, chăm sóc trẻ và sâu răng theo [NHS về chấn thương răng](https://www.nhs.uk/conditions/knocked-out-tooth/), [chăm sóc răng trẻ nhỏ](https://www.nhs.uk/live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/) và [sâu răng](https://www.nhs.uk/conditions/tooth-decay/).
- Đối chiếu dấu hiệu khẩn với [NHS England](https://www.england.nhs.uk/long-read/clinical-guidance-unscheduled-urgent-and-non-urgent-dental-care/) và số cấp cứu y tế Việt Nam với [Công báo Chính phủ](https://congbao.chinhphu.vn/tai-ve-van-ban-so-04-vbhn-btttt-36965-40179#page=31).

## Mốc trước khi nâng cấp

Đã chạy trên máy Windows, MySQL 8.4.11, Chromium qua Playwright. Kiểm thử dùng vts_checks và cổng 3107. Các lệnh dưới đây đều trả mã 0 ở lần chạy cuối. Trích đầu ra thực tế, lược các dòng cảnh báo màu hiển thị và 26 tên bài E2E trước GĐ4. Kết quả đo hiệu năng ở cuối là trang chủ cục bộ. Chưa đo thiết bị thật hay thời gian thao tác của người dùng.

| Nghiệp vụ | Kết quả |
|---|---|
| BR-01 | Chạy 20 yêu cầu độc lập qua dịch vụ nghiệp vụ cùng bác sĩ và giờ, MySQL giữ đúng 1 và trả xung đột cho 19. Thử ghi trùng người hoặc ghế trực tiếp bị từ chối. Đổi sang giờ bận giữ nguyên lịch cũ |
| BR-02, BR-03 | Ca mẫu 45 phút và dọn 15 phút có đủ 8 ô cho hai người. Kiểm ranh giới UTC, nghỉ trưa, khóa giờ và nhả chỗ |
| BR-04 | Kiểm biên 2 giờ, 60 ngày, hai phía của biên và cấu hình khác bằng Vitest. Chủ lưu lại ca và ghế qua trình duyệt |
| BR-05 | Kiểm giờ cảnh báo qua trưa, Chủ nhật và ngày khóa. Mô phỏng thời gian trong giao dịch thử hoàn tác. Sau cảnh báo vẫn giữ 8 ô, qua giờ hẹn nhả hết. Kiểm cả tranh chấp xác nhận và hết hạn |
| BR-06 | Số nội địa và quốc tế được quy về cùng chỉ mục, gửi đồng thời chỉ giữ 2 lịch chờ. Kiểm bẫy bot, CSRF và thời điểm hiện câu hỏi chống gửi dồn dập |
| BR-07 | Mã chỉ xem được tóm tắt đến hạn. Chặn quản lý qua mã, trường ID lạ, khóa sai, hết hạn và liên kết cũ sau khi cấp lại. Kiểm biên hủy trước 3 giờ. Trình duyệt kiểm tệp lịch, hủy, rút lựa chọn và giữ nguyên mã khi đổi |
| BR-08 | Cùng khóa và cùng nội dung chỉ giữ 1 lịch và trả cùng liên kết. Cùng khóa khác nội dung bị từ chối |
| BR-09 | Khóa người phụ làm lịch hiện trong danh sách cần liên hệ. Trạng thái ban đầu không bị tự hủy, xác nhận bị chặn. Bác sĩ phụ không được khóa giờ |
| Hai phía | Khách đặt → bác sĩ phụ xác nhận → khách đổi → báo khách → đến khám → khám xong → lưu ngày nhắc. Kiểm sự kiện, lựa chọn, hàng đợi chuyển thư cục bộ và ngày nhắc bằng MySQL |
| Khả năng sử dụng | Mở chi tiết bằng bàn phím, kéo lịch sang ngày khác, chọn giờ và xác nhận, từ chối có gợi ý. Kiểm tràn ngang và vùng chạm. Không phát hiện lỗi axe mức serious/critical trong các màn đã quét. Kiểm trang tiếng Anh và Trung với nội dung dự phòng |
| Hồi quy | Giữ 26 bài cũ. Ba luồng mẫu tĩnh dùng tham số mau=gd2 riêng. Các bài GĐ4 chạy mặc định qua API và MySQL. Đã mở 24 ảnh ở ba cỡ màn trong XEM-GD4.html và kiểm tra trang không tràn ngang |

## Lỗi đã phát hiện và kiểm lại

- Nhãn ngày khác tên đọc cho công cụ hỗ trợ. Giữ chữ hiển thị và bổ sung tháng cho trình đọc. Mã hẹn bị ngắt dòng trên màn hẹp đã được giảm cỡ chữ linh hoạt.
- Khi bác sĩ thao tác nhanh sau khi báo khách, màn hình có thể mở lại bản cũ. Chờ tải bản mới xong trước khi đóng cửa sổ. Đã chạy lại đường vàng.
- Khi mở lần đầu ở cổng 3105, hai lần khởi tạo đồng thời có thể đặt cookie khác nhau. Tái hiện bằng bài Vitest thất bại rồi sửa để dùng chung yêu cầu đang chạy. Bỏ mã sau khởi tạo. Thử lại 5 phiên trình duyệt mới, 360, 768, 1280, 360 và 360 px. Cả 5 đều hiển thị 14 ngày, nút sớm nhất và chuyển khách sang đăng nhập khi vào quản trị.
- Ảnh chụp được thu ở lần chạy đầy đủ ngay trước sửa khởi tạo. Thay đổi cuối chỉ tác động cách lấy mã bảo vệ phiên. Sau đó đã chạy lại toàn bộ kiểm thử và bản build.


## npm.cmd run db:verify

```text
> vuon-tam-smile@0.4.0 db:verify
> tsx prisma/verify.ts

Đạt • 15 dịch vụ ẩn, phân công, ghế, khóa duy nhất cho ghế và người theo ô giờ.
```

## npm.cmd run db:identity

```text
> vuon-tam-smile@0.4.0 db:identity
> tsx scripts/verify-identity.ts

vts_demo • Quyền chỉ trong 5 bảng xác thực. Nhật ký chỉ SELECT và INSERT.
```

## npm.cmd run check

```text
> vuon-tam-smile@0.4.0 check
> npm run lint && npm run typecheck && npm test && npm audit --audit-level=high


> vuon-tam-smile@0.4.0 lint
> eslint . --ignore-pattern .next-checks --max-warnings 0


> vuon-tam-smile@0.4.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully

> vuon-tam-smile@0.4.0 test
> vitest run


 RUN  v4.1.12 <project-root>


 Test Files  4 passed (4)
      Tests  34 passed (34)
   Start at  08:49:20
   Duration  997ms (transform 288ms, setup 0ms, import 903ms, tests 973ms, environment 0ms)

found 0 vulnerabilities
```

## npm.cmd run test:booking

```text
> vuon-tam-smile@0.4.0 test:booking
> tsx scripts/verify-booking.ts

Quyền lịch tách riêng. Chỉ được nhả ô trên appointment_slots.
BR-01 • 20 yêu cầu cùng giờ, 1 giữ chỗ, 19 bị từ chối do trùng
BR-02 / 03 • cả hai người và giờ dọn bị giữ, MySQL chặn ghi trùng
BR-05 • quá cảnh báo vẫn giữ chỗ, quá giờ hẹn mới hết hạn và nhả ô
BR-06 / 07 / 08 • 2 lịch chờ, liên kết sai hoặc hết hạn bị chặn, gửi lại chỉ một mã, đổi trùng giữ nguyên, hủy nhả ô
```

## npm.cmd run test:e2e

```text
> vuon-tam-smile@0.4.0 test:e2e
> playwright test
Running 33 tests using 2 workers
  ok  1 tests\e2e\booking.spec.ts:216:1 › BR-05, BR-07, BR-09 • kiểm quyền, ca phụ bị khóa, cấp lại, tranh chấp xử lý (3.0s)
  ok  3 tests\e2e\booking.spec.ts:315:1 › Chủ phòng khám • chỉnh ca mẫu, quyền thông báo và thêm lịch qua điện thoại (4.4s)
  ok  4 tests\e2e\booking.spec.ts:352:1 › BR-06 • chỉ yêu cầu phép tính khi có dấu hiệu spam, CSRF và bẫy bot (336ms)
  ok  5 tests\e2e\booking.spec.ts:386:3 › Lịch và liên kết không hợp lệ • en (1.8s)
  ok  2 tests\e2e\booking.spec.ts:86:1 › GĐ4 • điện thoại • khách đặt, bác sĩ phụ xác nhận, khách đổi, tiếp nhận, hoàn tất và nhắc tái khám (11.0s)
  ok  6 tests\e2e\booking.spec.ts:386:3 › Lịch và liên kết không hợp lệ • zh (1.8s)
  ok  7 tests\e2e\booking.spec.ts:399:1 › GĐ4 • kéo sang ngày khác, chờ xác nhận, từ chối kèm giờ khác và nhả chỗ (3.7s)
  33 passed (43.0s)
```

## npm.cmd run build

```text
> vuon-tam-smile@0.4.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
- Environments: .env
✓ Running next.config.ts took 40ms
- Experiments (use with caution):
  ⨯ agentUpgrade

  Creating an optimized production build ...
✓ Compiled successfully in 547ms
  Running TypeScript ...
  Finished TypeScript in 3.9s ...
  Collecting page data using 14 workers ...
  Generating static pages using 14 workers (0/9) ...
  Generating static pages using 14 workers (2/9)
  Generating static pages using 14 workers (4/9)
  Generating static pages using 14 workers (6/9)
✓ Generating static pages using 14 workers (9/9) in 175ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/dat-lich
├ ƒ /[locale]/lich-hen
├ ƒ /api/lich
├ ƒ /api/quan-tri
├ ƒ /quan-tri
├ ƒ /quan-tri/bao-mat
├ ƒ /quan-tri/dang-nhap
├ ƒ /quan-tri/nhat-ky
└ ƒ /quan-tri/tai-khoan


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand
```

## npm.cmd run test:build

```text
> vuon-tam-smile@0.4.0 test:build
> node scripts/production-smoke.mjs

▲ Next.js 16.5.1
- Local:         http://127.0.0.1:3106
- Network:       http://127.0.0.1:3106
✓ Ready in 167ms
✓ Running next.config.ts took 50ms
Trang chủ • 360px • localhost { lcp: 712, cls: 0, KB: 385, external: 0 }
Admin HTTP 404 • chứa lịch mẫu false
API lịch local HTTP 404
Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build
```
