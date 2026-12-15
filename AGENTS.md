# AGENTS.md: Website phòng khám nha khoa

## Mốc đã duyệt ngày 15/12/2026
- Tên hiển thị **Vươn Tầm Smile**. Bác sĩ chính kiêm chủ phòng khám là **Văn Thành Lâm**. Người giao việc cung cấp hai thông tin này để dùng cho dự án. Tên pháp lý, phạm vi hành nghề, ảnh và giấy phép vẫn chờ đối chiếu.
- Đã duyệt bảng màu **Ocean Fresh Healthcare** và chọn **B · Human-centered Boutique** tại GĐ1. Giữ bố cục gần gũi với khách lần đầu, khung ảnh lệch viền Aqua, nội dung dễ đọc và hai lối Đặt lịch, Chat tư vấn. Không cần chọn lại A/B/C. Thiết kế hoàn chỉnh và nghiệm thu GĐ1 là hai mốc còn chờ.

- Bộ chọn ngôn ngữ luôn ghép quốc kỳ với nhãn chữ. Dùng cờ Việt Nam cho Tiếng Việt, cờ Vương quốc Anh cho English, cờ Trung Quốc cho 简体中文. Nút gọn vẫn có VI, EN hoặc 中文. Giữ tên đầy đủ trong danh sách, hỗ trợ bàn phím, tên truy cập và trạng thái đang chọn. Cờ là hình trang trí, không quyết định ngôn ngữ, quốc tịch hay cách tính giá.
- Có thể dùng Docker trên máy phát triển từ GĐ2 nếu hữu ích, chẳng hạn cho MySQL 8 và hộp thư giả. Không bắt buộc Docker, không đổi công nghệ hay tự phát hành dịch vụ ra Internet.

## Mục tiêu
Website cho một phòng khám nha khoa nhỏ (bác sĩ chủ và một bác sĩ phụ kiêm trực chat): giới thiệu, bảng giá, **đặt lịch** và **chat tư vấn** (quan trọng nhất), trang quản trị, 3 ngôn ngữ vi / en / zh-CN.

Người giao việc **không rành code**. Trả lời bằng tiếng Việt, lời thường. Bạn chịu trách nhiệm kỹ thuật, họ quyết định và nghiệm thu bằng cách bấm thử.

## Đầu mỗi phiên
1. Đọc `docs/TRANG_THAI.md` (chưa có thì tạo).
2. Đọc `PROMPT_CODEX_NHA_KHOA.md` (đặc tả, nguồn chuẩn): lần đầu đọc hết; về sau đọc mục 0, mục 15 và các mục liên quan giai đoạn đang làm.
3. Đọc `docs/THIET_KE.md` nếu đã có: kiểm tra liên kết Figma, concept và phiên bản đã duyệt.
4. Nói kế hoạch tối đa 10 dòng, rồi làm.

## Lệnh của người giao việc
- `BẮT ĐẦU GĐn`: làm đúng giai đoạn n (mục 15 của đặc tả) sau khi giai đoạn trước được nghiệm thu; báo cáo, dừng.
- `CHỌN CONCEPT A/B/C`: tiếp tục GĐ1 theo concept được chọn (A = Editorial Healthcare, B = Human-centered Boutique, C = Swiss Clinical; nếu có phương án kết hợp, mô tả rõ). Chưa được coi là nghiệm thu GĐ1.
- `NGHIỆM THU GĐn`: liệt kê các bước tự kiểm tra và kết quả; khi người giao việc xác nhận và tiêu chí đã đạt thì ghi nhận vào `docs/TRANG_THAI.md` và gắn tag `gdn-xong` (n là số giai đoạn). Không tự nghiệm thu thay người giao việc.
- `SỬA LỖI: ...`: tái hiện, viết test cho lỗi, sửa nhỏ nhất, chạy lại toàn bộ.
- `THAY ĐỔI: ...`: nhắc lại yêu cầu, nêu ảnh hưởng, cập nhật đặc tả rồi mới sửa code.
- `HOÀN TÁC GĐn`: dùng `git revert`.
- `TRẠNG THÁI`: tóm tắt đã xong, đang dở, việc tiếp theo.

## Công nghệ (đã chốt, không tự đổi)
TypeScript strict, Next.js App Router, React, Tailwind CSS, Radix/shadcn, MySQL 8 + Prisma, next-intl, Zod, argon2id + TOTP, Server-Sent Events, Vitest, Playwright, axe. Không dùng MongoDB.

Lệnh: `dev`, `build`, `check`, `test:e2e`, `db:migrate`, `db:seed`, `db:backup`, `db:restore`, `create-owner`.

## Quy tắc cứng
**Phạm vi và trung thực**
- Chỉ làm giai đoạn hiện tại; không thêm tính năng ngoài đặc tả.
- Chưa chạy thì ghi "chưa kiểm". Không sửa hay bỏ qua test để cho xanh.
- Không bịa thông tin phòng khám, giá, bằng cấp, đánh giá, ảnh: ghi `[CẦN ĐIỀN]` và thêm vào `docs/CAN_DIEN.md`.

**Phải hỏi trước**
- Chi tiền, đưa lên mạng công khai, dùng dữ liệu thật, xóa dữ liệu hoặc database, force push, đổi công nghệ, migration làm mất dữ liệu.

**Code**
- Kiểm quyền và kiểm dữ liệu ở máy chủ, mọi API; mặc định từ chối.
- Không trùng lịch: database phải tự chặn, có test đồng thời.
- Mục bị ẩn phải bị loại ở máy chủ, không chỉ ẩn trên giao diện.
- Trang khách chỉ hiện bản dịch đã duyệt; nếu chưa có thì dùng cơ chế fallback về tiếng Việt theo mục 8. Không viết cứng chữ hay màu trong component.
- Không commit `.env`, khóa, mật khẩu; không ghi số điện thoại, mô tả triệu chứng, nội dung chat vào log.
- Không tick sẵn ô đồng ý; không để máy tự trả lời câu hỏi y khoa.

## Quy tắc thiết kế và sử dụng Figma (bắt buộc)
- Theo mục 10 đã cập nhật. Aqua Blue #20B8D0 chủ đạo, Ocean Blue #009FC4 bổ trợ, nền trắng #FFFFFF và xanh băng #EAF8FC. Đặt lịch nền Deep Cyan #00758B chữ trắng. Chat tư vấn nền trắng, chữ và viền Deep Cyan. Không dùng đỏ đất hay mảng navy đậm. Giữ chữ trung tính và màu trạng thái theo mục 10. Dùng chữ tối trên Aqua.
- GĐ1 áp dụng **Design-first Development**: sử dụng Plugin Figma tạo 3 concept thực sự khác nhau, rồi hoàn thiện concept người giao việc chọn theo mục 10.1. GĐ1 chỉ làm thiết kế và tài liệu, chưa lập trình ứng dụng.
- File đặc tả là nguồn chuẩn về nghiệp vụ, bảo mật và phạm vi; bản Figma đã duyệt là nguồn chuẩn về giao diện. Nếu có mâu thuẫn, báo rõ và xin duyệt cách xử lý; không tự bỏ yêu cầu nghiệp vụ để khớp thiết kế.
- Không dùng nguyên giao diện mặc định Radix/shadcn; dùng thư viện làm nền tảng chức năng và accessibility, tùy biến bằng Design System đã duyệt. Không tự đổi công nghệ, bảng màu, font chữ đã chốt.
- Không sao chép Medpro, không dùng template AI đại trà. Ưu tiên bản sắc phòng khám, khả năng đọc, thao tác đặt lịch/chat và hiệu quả vận hành, không trang trí vì hình thức.
- Ghi `docs/THIET_KE.md`: liên kết Figma, frame/node ID nếu có, concept, phiên bản/mốc duyệt, token, component, quy tắc responsive, các thay đổi đã duyệt. Cập nhật trạng thái thiết kế vào `docs/TRANG_THAI.md`.
- Nếu thiếu quyền hoặc công cụ Figma không thực hiện được yêu cầu, báo rõ, làm tiếp phần tài liệu/ERD/phác thảo trong GĐ1 và ghi phần Figma chưa đạt. Không giả lập liên kết, không tự coi phác thảo thay thế là bản Figma. Không chuyển GĐ2 khi chưa có thiết kế được duyệt, trừ khi người giao việc đồng ý rõ ràng với phương án thay thế.
- Từ GĐ2, đọc frame đã duyệt bằng công cụ Figma khi có quyền; đối chiếu ảnh chụp website thực tế với bản thiết kế ở các kích thước quy định; ghi sai lệch, sửa hoặc xin duyệt ngoại lệ. Các màn hình bổ sung ở giai đoạn sau phải theo cùng Design System.
- Không đưa dữ liệu bệnh nhân thật, thông tin bí mật, ảnh bệnh nhân chưa được phép lên Figma/Firecrawl hoặc công cụ ngoài. Chỉ sử dụng dữ liệu mẫu giả và tài nguyên có quyền sử dụng. Không tự công khai hoặc thay đổi quyền chia sẻ file Figma; hỏi trước nếu phải trả phí.

## Trước khi báo xong
1. Chạy `check` (từ GĐ2) và xem kết quả thật.
2. Commit nhỏ, mỗi commit một việc, có mã yêu cầu nếu có (ví dụ `feat: chặn trùng lịch (BR-01)`).
3. Cập nhật `docs/TRANG_THAI.md`: giai đoạn, đã xong, đang dở, việc tiếp theo, giả định chưa xác nhận, trạng thái nghiệm thu và liên kết thiết kế nếu có.
4. Báo cáo: đã làm gì; cách kiểm tra (mở gì, bấm gì, thấy gì); kết quả chạy thật; điều chưa làm; tối đa 3 việc người giao việc cần tự làm.

Sắp hết hạn mức hoặc ngữ cảnh: dừng việc mới, commit phần dở, cập nhật `docs/TRANG_THAI.md`.
