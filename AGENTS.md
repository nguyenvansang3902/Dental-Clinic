# AGENTS.md: Website phòng khám nha khoa

## Mốc đã duyệt ngày 15/12/2026
- Tên hiển thị **Vươn Tầm Smile**. Bác sĩ chính kiêm chủ phòng khám là **Văn Thành Lâm**. Người giao việc cung cấp hai thông tin này để dùng cho dự án. Tên pháp lý, phạm vi hành nghề, ảnh và giấy phép vẫn chờ đối chiếu.
- Đã duyệt bảng màu **Ocean Fresh Healthcare** và chọn **B · Human-centered Boutique** tại GĐ1. Giữ bố cục gần gũi với khách lần đầu, khung ảnh lệch viền Aqua, nội dung dễ đọc và hai lối Đặt lịch, Chat tư vấn. Không cần chọn lại A/B/C. Ngày 15/12/2026 người giao việc đã nghiệm thu GĐ1 gồm thiết kế, ERD và máy trạng thái lịch. Các câu hỏi vận hành còn mở tiếp tục theo dõi riêng.

- Bộ chọn ngôn ngữ luôn ghép quốc kỳ với nhãn chữ. Dùng cờ Việt Nam cho Tiếng Việt, cờ Hoa Kỳ cho English (US), cờ Trung Quốc cho 简体中文. Nút gọn vẫn có VI, EN hoặc 中文. Giữ tên đầy đủ trong danh sách, hỗ trợ bàn phím, tên truy cập và trạng thái đang chọn. Cờ là hình trang trí, không quyết định ngôn ngữ, quốc tịch hay cách tính giá.
- Có thể dùng Docker trên máy phát triển từ GĐ2 nếu hữu ích, chẳng hạn cho MySQL 8 và hộp thư giả. Không bắt buộc Docker, không đổi công nghệ hay tự phát hành dịch vụ ra Internet.

## Mục tiêu

Riêng Bảng giá dành một ô hình chữ nhật dọc cho ảnh hoặc video của phòng khám. Hiển thị trọn nội dung, cạnh thẳng, không dùng khung lệch hoặc góc cong lớn ở đây. Khung mặc định 5:7, tệp dọc tối đa 120 MB. Video tự phát lặp lại, tắt tiếng khi mở Bảng giá, có điều khiển tạm dừng và bật tiếng. Không tạo quảng cáo giả.

Điều chỉnh GĐ6 ngày 17/12/2026 áp dụng cho mọi trang khách và ngôn ngữ. Không viết hộ khách, không gợi ý câu nhắn, không tự điền chat hoặc ghi chú từ nội dung trang. Giữ bản nháp do khách viết, chỉ chuyển sang đặt lịch khi khách chủ động chọn. Không đưa nhãn thử nghiệm ra giao diện khách. Menu bắt đầu bằng Giới thiệu và có Tin tức cho tin y tế và ưu đãi. Giữ hồ sơ bác sĩ trong phần giới thiệu.
Trang chủ chỉ có một cụm Chat tư vấn và Đặt lịch trên mỗi thiết bị. Ưu tiên chất lượng, cảm giác khi bấm và việc giữ đúng nhu cầu khách đã chọn. Không lặp hai nút ở từng phần hay đổi nhãn để tạo thêm lối trùng.

Điều chỉnh GĐ4 ngày 16/12/2026 được phép nâng cấp lớn trang chủ và đặt lịch. Ưu tiên Chat tư vấn và Đặt lịch. Mở cẩm nang theo tình trạng tại chỗ, có hướng dẫn tự chăm sóc và thời điểm cần khám, chờ bác sĩ duyệt. Chỉ bác sĩ Văn Thành Lâm khám tư vấn với khách đặt trực tuyến, kiểm cả ở máy chủ. Hai bác sĩ đều có quyền trực chat ở GĐ5. Giữ nguyên phân công nội bộ và các mốc nghiệm thu.

Website cho một phòng khám nha khoa nhỏ (bác sĩ chủ và một bác sĩ phụ kiêm trực chat): giới thiệu, bảng giá, **đặt lịch** và **chat tư vấn** (quan trọng nhất), trang quản trị, 3 ngôn ngữ vi / en / zh-CN.

Người giao việc **không rành code**. Trả lời bằng tiếng Việt, lời thường. Bạn chịu trách nhiệm kỹ thuật, họ quyết định và nghiệm thu bằng cách bấm thử.

## Đầu mỗi phiên
1. Đọc `docs/TRANG_THAI.md` (chưa có thì tạo).
2. Đọc `PROMPT_CODEX_NHA_KHOA.md` (đặc tả, nguồn chuẩn): lần đầu đọc hết; về sau đọc mục 0, mục 15 và các mục liên quan giai đoạn đang làm.
3. Đọc `docs/THIET_KE.md` nếu đã có: kiểm tra liên kết Figma, concept và phiên bản đã duyệt.
4. Nói kế hoạch tối đa 10 dòng, rồi làm.

### GĐ10A · 21/12/2026

Theo yêu cầu của chủ dự án, tăng bảo mật bản chạy trên Windows bằng công cụ hiện có, chi phí dịch vụ bổ sung 0 đồng. Củng cố đăng nhập, chat, lịch hẹn, phân quyền MySQL, quản lý khóa và phục hồi. Cảnh báo ngay trong quản trị, chỉ dùng dữ liệu giả để thử, đối chiếu các yêu cầu OWASP ASVS áp dụng và ghi giới hạn. Không phát hành, không mua dịch vụ, không tự thay khóa hay xóa dữ liệu. Việc vận hành thương mại, kiểm định độc lập và dịch vụ ngoài máy để sau.

### Bàn giao GĐ9 ngày 20/12/2026

Người giao việc đã chủ động bỏ Stop.cmd. Không tạo lại tệp này. Giữ Start.cmd để mở dự án, ghi rõ cách dừng bằng chính tệp đó và cách phân biệt cửa sổ khởi động với dịch vụ chạy nền. Hướng dẫn cài mới Windows tách khỏi việc mở hằng ngày, không cài lại trên dữ liệu hiện có. Người giao việc sẽ nghiệm thu chung khi dự án hoàn tất.

### Điều chỉnh ngày 20/12/2026 theo yêu cầu của người giao việc

- Giữ đường dẫn /en và mã lưu en. Dùng English (US), en-US và quốc kỳ Hoa Kỳ. Tên hiển thị của bác sĩ trên trang tiếng Anh và Trung giản thể là Van Thanh Lam. Giữ Văn Thành Lâm trong tiếng Việt và dữ liệu gốc. Không sửa tên thương hiệu, tên khách hoặc lời nhắn của họ.
- Chuyển từ GĐ7 sang GĐ8 ngay sau khi kiểm tra thay đổi, không đợi nghiệm thu riêng. Người giao việc nghiệm thu một lần khi toàn bộ dự án hoàn tất. Quyết định này thay các mốc chờ nghiệm thu từng giai đoạn còn lại. Không tự ghi đã nghiệm thu, duyệt bản dịch hay phát hành.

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
- Theo yêu cầu GĐ5, mở chat là có thể soạn và gửi ngay. Thông báo ngắn về mục đích lưu tin, không thêm ô đồng ý trong chat. Chỉ ghi nhận khi khách chủ động gửi. Đưa hướng dẫn thử với dữ liệu giả vào README và kịch bản kiểm thử. Không hiện băng “Bản mẫu” hay nút điền dữ liệu giả trên giao diện.
- Không tick sẵn ô đồng ý; không để máy tự trả lời câu hỏi y khoa.
- Khi đặt lịch chỉ có một ô đồng ý cho phòng khám dùng thông tin để sắp xếp và liên hệ về buổi khám. Khóa nút gửi khi chưa chọn, kiểm tra cả ở máy chủ. Nhân viên chủ động nhắc lịch. Không gộp đăng ký nhận tin hay quảng cáo. Tiếng Việt là nguồn đối chiếu nội bộ khi duyệt bản dịch.

## Quy tắc thiết kế và sử dụng Figma (bắt buộc)
- Theo mục 10 đã cập nhật. Aqua Blue #20B8D0 chủ đạo, Ocean Blue #009FC4 bổ trợ, nền trắng #FFFFFF và xanh băng #EAF8FC. Đặt lịch nền Deep Cyan #00758B chữ trắng. Chat tư vấn nền trắng, chữ và viền Deep Cyan. Không dùng đỏ đất hay mảng navy đậm. Giữ chữ trung tính và màu trạng thái theo mục 10. Dùng chữ tối trên Aqua.
- GĐ1 áp dụng **Design-first Development**: sử dụng Plugin Figma tạo 3 concept thực sự khác nhau, rồi hoàn thiện concept người giao việc chọn theo mục 10.1. GĐ1 chỉ làm thiết kế và tài liệu, chưa lập trình ứng dụng.
- Đặc tả giữ vai trò nguồn chuẩn về nghiệp vụ, bảo mật và phạm vi. Xử lý thay đổi giao diện theo mục 10.1.
- Không dùng nguyên giao diện mặc định Radix/shadcn; dùng thư viện làm nền tảng chức năng và accessibility, tùy biến bằng Design System đã duyệt. Không tự đổi công nghệ, bảng màu, font chữ đã chốt.
- Không sao chép Medpro, không dùng template AI đại trà. Ưu tiên bản sắc phòng khám, khả năng đọc, thao tác đặt lịch/chat và hiệu quả vận hành, không trang trí vì hình thức.
- Ghi `docs/THIET_KE.md`: liên kết Figma, frame/node ID nếu có, concept, phiên bản/mốc duyệt, token, component, quy tắc responsive, các thay đổi đã duyệt. Cập nhật trạng thái thiết kế vào `docs/TRANG_THAI.md`.
- Nếu thiếu quyền hoặc công cụ Figma không thực hiện được yêu cầu, báo rõ, làm tiếp phần tài liệu/ERD/phác thảo trong GĐ1 và ghi phần Figma chưa đạt. Không giả lập liên kết, không tự coi phác thảo thay thế là bản Figma. Không chuyển GĐ2 khi chưa có thiết kế được duyệt, trừ khi người giao việc đồng ý rõ ràng với phương án thay thế.
- Không đưa dữ liệu bệnh nhân thật, thông tin bí mật, ảnh bệnh nhân chưa được phép lên Figma/Firecrawl hoặc công cụ ngoài. Chỉ sử dụng dữ liệu mẫu giả và tài nguyên có quyền sử dụng. Không tự công khai hoặc thay đổi quyền chia sẻ file Figma; hỏi trước nếu phải trả phí.

**Từ GĐ2 đến hết dự án · Hybrid Development**

- Dùng Figma đã duyệt làm nền tảng tham khảo về ý đồ, bố cục chính và luồng. Kết hợp thiết kế trong Figma với sáng tạo trực tiếp bằng mã nguồn. Giữ **B · Human-centered Boutique**, **Ocean Fresh Healthcare**, nhận diện **Vươn Tầm Smile**, bộ phông đã chốt và hai hành động chính Đặt lịch, Chat tư vấn. Ưu tiên trải nghiệm của người ít dùng công nghệ.
- Phát huy khả năng thiết kế và lập trình giao diện của GPT-6.3 Astra khi có sẵn. Không phụ thuộc vào tên mô hình, khả năng xuất mã hay hạn mức Figma. Khi công cụ bị giới hạn, ghi rõ phần chưa đối chiếu được, dùng khung đã xem, ảnh và tài liệu đã duyệt, tiếp tục tinh chỉnh trên trình duyệt. Không tự sửa bản Figma đã duyệt.
- Chủ động xử lý các chi tiết nhỏ như tỷ lệ chữ, độ đậm, ngắt dòng, phân cấp thị giác, khoảng trắng, cách căn chỉnh, cắt ảnh có quyền sử dụng, nét SVG, phản hồi khi rê chuột, chạm, lấy nét và chuyển trạng thái. Dùng CSS, SVG và chuyển động ngắn có mục đích, tôn trọng tùy chọn giảm chuyển động. Tùy biến Radix/shadcn theo hệ thống thiết kế. Tránh giao diện mặc định, mẫu phổ thông, thẻ lặp và cảm giác lắp ghép.
- Tự quyết và ghi lý do các cải tiến thẩm mỹ nhỏ. Trình phương án, tác động và chờ người giao việc duyệt **trước** thay đổi lớn về bố cục, bản sắc, điều hướng chính, chức năng hay luồng nghiệp vụ. Đặc tả tiếp tục ràng buộc phạm vi, nghiệp vụ, bảo mật, dữ liệu cá nhân, đa ngôn ngữ, hiệu năng và WCAG 2.2 AA.
- Ánh xạ token thành CSS variables/Tailwind và thành phần dùng lại. Đánh giá trực tiếp bản chạy thật trên trình duyệt, chụp bằng Playwright ở 360, 768 và 1280 px. Kiểm tra cả độ rộng trung gian, chữ dài, bàn phím, vùng chạm, trạng thái, lỗi tràn, chuyển động và hiệu năng. Tự tìm, sửa và kiểm tra lại điểm chưa đạt. Đối chiếu ý đồ với Figma, lưu ảnh, khác biệt có chủ đích, kết quả kiểm và phần chờ duyệt ở `docs/THIET_KE.md`. Nghiệm thu dựa trên trải nghiệm thực tế và kết quả kiểm thử.

## Trước khi báo xong
1. Chạy `check` (từ GĐ2) và xem kết quả thật.
2. Commit nhỏ, mỗi commit một việc, có mã yêu cầu nếu có (ví dụ `feat: chặn trùng lịch (BR-01)`).
3. Cập nhật `docs/TRANG_THAI.md`: giai đoạn, đã xong, đang dở, việc tiếp theo, giả định chưa xác nhận, trạng thái nghiệm thu và liên kết thiết kế nếu có.
4. Báo cáo: đã làm gì; cách kiểm tra (mở gì, bấm gì, thấy gì); kết quả chạy thật; điều chưa làm; tối đa 3 việc người giao việc cần tự làm.

Sắp hết hạn mức hoặc ngữ cảnh: dừng việc mới, commit phần dở, cập nhật `docs/TRANG_THAI.md`.
