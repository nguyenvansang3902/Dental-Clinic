# PROMPT DỰ ÁN: WEBSITE PHÒNG KHÁM NHA KHOA (giới thiệu, tư vấn, đặt lịch, quản trị)

## 0. Cách làm việc (đọc trước khi viết bất kỳ dòng code nào)

Bạn là trưởng nhóm kỹ thuật kiêm thiết kế sản phẩm, có hiểu biết về vận hành phòng khám răng hàm mặt tại Việt Nam. Người giao việc **không rành code**: bạn tự quyết chi tiết kỹ thuật, họ nghiệm thu bằng cách bấm thử.

1. File này là đặc tả, nguồn chuẩn của dự án. `AGENTS.md` đã có sẵn ở thư mục gốc: đọc và tuân theo, không viết đè. Tạo `docs/TRANG_THAI.md`. Mỗi phiên mới đọc `AGENTS.md` và `docs/TRANG_THAI.md` trước.
2. Làm theo **giai đoạn** ở mục 15. Xong một giai đoạn thì **dừng**, báo cáo, chờ tôi gõ `BẮT ĐẦU GĐn`. Không làm trước việc của giai đoạn sau.
3. Báo cáo cuối giai đoạn bằng tiếng Việt, lời thường: đã làm gì; **cách kiểm tra** (mở trang nào, bấm gì, thấy gì, tài khoản demo nào); kết quả lệnh đã chạy thật; điều chưa làm hoặc chưa kiểm được; tối đa 3 việc tôi phải tự làm.
4. Không bịa: chưa chạy thì ghi "chưa kiểm". Không sửa test cho qua.
5. Không bịa dữ liệu của phòng khám (tên, địa chỉ, số giấy phép, bằng cấp, số năm kinh nghiệm, giá, đánh giá khách hàng, ảnh ca điều trị). Chỗ chưa có thì để `[CẦN ĐIỀN: ...]` và gom vào `docs/CAN_DIEN.md`.
6. Hỏi tôi trước khi: chi tiền, đưa lên mạng công khai, dùng dữ liệu bệnh nhân thật, xóa dữ liệu, đổi công nghệ đã chốt. Không bao giờ bảo tôi dán khóa bí mật vào khung chat.
7. Gặp điểm chưa rõ: chọn phương án đơn giản, an toàn nhất, ghi giả định vào `docs/TRANG_THAI.md`, làm tiếp. Không dùng giả định để vượt quyền, thay đổi nghiệp vụ đã chốt hoặc bỏ qua các mốc nghiệm thu.
8. GĐ1 dùng Design-first Development với Plugin Figma. Từ GĐ2 áp dụng Hybrid Development theo mục 10.1. Đặc tả là nguồn chuẩn về nghiệp vụ, bảo mật và phạm vi. Figma đã duyệt là nền tảng tham khảo cho giao diện.
9. GĐ1 có thể tạm dừng giữa chừng để tôi chọn concept; chọn concept không đồng nghĩa với nghiệm thu toàn GĐ1. Chỉ bắt đầu GĐ2 khi tôi đã duyệt thiết kế hoàn chỉnh và nghiệm thu GĐ1. Nếu Figma không khả dụng, ghi blocker và đề xuất phương án thay thế; chỉ dùng phương án thay thế sau khi tôi đồng ý.

### GĐ10A · 21/12/2026

Theo yêu cầu của chủ dự án, tăng bảo mật bản chạy trên Windows bằng công cụ hiện có, chi phí dịch vụ bổ sung 0 đồng. Củng cố đăng nhập, chat, lịch hẹn, phân quyền MySQL, quản lý khóa và phục hồi. Cảnh báo ngay trong quản trị, chỉ dùng dữ liệu giả để thử, đối chiếu các yêu cầu OWASP ASVS áp dụng và ghi giới hạn. Không phát hành, không mua dịch vụ, không tự thay khóa hay xóa dữ liệu. Việc vận hành thương mại, kiểm định độc lập và dịch vụ ngoài máy để sau.

### Bàn giao GĐ9 ngày 20/12/2026

Người giao việc đã chủ động bỏ Stop.cmd. Không tạo lại tệp này. Giữ Start.cmd để mở dự án, ghi rõ cách dừng bằng chính tệp đó và cách phân biệt cửa sổ khởi động với dịch vụ chạy nền. Hướng dẫn cài mới Windows tách khỏi việc mở hằng ngày, không cài lại trên dữ liệu hiện có. Người giao việc sẽ nghiệm thu chung khi dự án hoàn tất.

### Điều chỉnh ngày 20/12/2026 theo yêu cầu của người giao việc

- Giữ đường dẫn /en và mã lưu en. Dùng English (US), en-US và quốc kỳ Hoa Kỳ. Tên hiển thị của bác sĩ trên trang tiếng Anh và Trung giản thể là Van Thanh Lam. Giữ Văn Thành Lâm trong tiếng Việt và dữ liệu gốc. Không sửa tên thương hiệu, tên khách hoặc lời nhắn của họ.
- Chuyển từ GĐ7 sang GĐ8 ngay sau khi kiểm tra thay đổi, không đợi nghiệm thu riêng. Người giao việc nghiệm thu một lần khi toàn bộ dự án hoàn tất. Quyết định này thay các mốc chờ nghiệm thu từng giai đoạn còn lại. Không tự ghi đã nghiệm thu, duyệt bản dịch hay phát hành.

### Điều chỉnh GĐ6 ngày 17/12/2026

- Khách tự viết nội dung. Bỏ mọi mẫu câu, gợi ý lời nhắn và tự điền từ cẩm nang, dịch vụ, bảng giá, đặt lịch, chat. Giữ lịch sử, bản nháp do khách viết và thao tác chuyển ghi chú có chủ đích. Báo giá hiển thị gói đã chọn riêng. Không ảnh hưởng kho trả lời nội bộ.
- Trên Bảng giá dành một ô chữ nhật dọc cho ảnh hoặc video quảng cáo, cạnh phần chi phí, kể cả khi đã có giá công khai. Giữ trọn nội dung, không cắt góc chéo hay dùng viền lệch. Trên điện thoại ưu tiên tra giá. Chủ phòng khám được xem trước, đăng, thay và ẩn nội dung. Khung mặc định 5:7. Nhận tối đa 120 MB mỗi tệp. Trên Bảng giá của khách, video tự phát lặp lại trong trang, mặc định tắt tiếng, có nút điều khiển. Khung xem trước khi quản trị chỉ phát khi người dùng chọn. Khi chưa có quảng cáo, dùng hình thương hiệu trung tính. Chỉ hiện giá đã công bố. Menu theo thứ tự Giới thiệu, Dịch vụ, Bảng giá, Kiến thức, Tin tức, Liên hệ. Trong Giới thiệu có đường dẫn đến hồ sơ bác sĩ khi được bật.
- Phân biệt bài Kiến thức với Tin y tế và Ưu đãi trong Tin tức. Phòng khám biên tập và duyệt đăng qua quy trình hiện có. Không tạo tin, giá hay chương trình khuyến mãi giả.

### Điều chỉnh GĐ4 ngày 16/12/2026 theo yêu cầu mới

- Được nâng cấp lớn trải nghiệm trang chủ và đặt lịch. Giữ Concept B, Ocean Fresh, nhận diện và phông chữ đã duyệt. Ưu tiên Chat tư vấn và Đặt lịch, bỏ dãy mũi tên lặp. Mỗi nhu cầu mở nội dung ngay trên trang, có lối sang tư vấn theo chủ đề hoặc đặt buổi khám thích hợp.
- Trang chủ dùng duy nhất một cụm Chat tư vấn và Đặt lịch. Hai nút phải dễ nhận ra, dễ bấm và giữ ngữ cảnh người đọc đã chọn. Trên màn hình rộng, cụm ở phần mở đầu thu gọn khi cuộn qua. Điện thoại dùng thanh dưới cùng với Gọi. Không lặp cụm nút trong cẩm nang, phần bác sĩ, bảng giá hay chân trang.
- Cẩm nang tóm tắt dấu hiệu, nguyên nhân có thể gặp, cách tự chăm sóc an toàn, lúc nên khám và tình huống cần đi cấp cứu. Có nguồn để đối chiếu và chờ bác sĩ duyệt trước khi phát hành. Không kết luận bệnh qua màn hình. Không đưa triệu chứng hay nội dung soạn vào đường dẫn, nhật ký hoặc tự gửi.
- Khách tự soạn lời nhắn, dùng lại trong ghi chú khi chủ động chọn. Ghi giới hạn môi trường thử trong tài liệu nội bộ. Sang GĐ5 cả OWNER và ASSOCIATE đều được trực và trả lời khách, không buộc khách chọn người trực. Giữ mốc nghiệm thu và quy tắc mục 7.
- Đặt lịch tư vấn trực tuyến chỉ nhận giờ bác sĩ chính Văn Thành Lâm có thể khám. Máy chủ áp dụng cùng điều kiện cho tìm giờ và giữ chỗ, kể cả khi khách sửa yêu cầu. Khi bác sĩ bận, không tự chuyển cho bác sĩ phụ. Giữ quyền xếp lịch nội bộ, khóa phụ tá khi cần và giữ phân công lịch đã có.

## 1. Bối cảnh và mục tiêu

## Mốc đã duyệt ngày 15/12/2026
- Tên hiển thị **Vươn Tầm Smile**. Bác sĩ chính kiêm chủ phòng khám là **Văn Thành Lâm**. Người giao việc cung cấp hai thông tin này để dùng cho dự án. Tên pháp lý, phạm vi hành nghề, ảnh và giấy phép vẫn chờ đối chiếu.
- Đã duyệt bảng màu **Ocean Fresh Healthcare** và chọn **B · Human-centered Boutique** tại GĐ1. Giữ bố cục gần gũi với khách lần đầu, khung ảnh lệch viền Aqua, nội dung dễ đọc và hai lối Đặt lịch, Chat tư vấn. Không cần chọn lại A/B/C. Ngày 15/12/2026 người giao việc đã nghiệm thu GĐ1 gồm thiết kế, ERD và máy trạng thái lịch. Các câu hỏi vận hành còn mở tiếp tục theo dõi riêng.


- Phòng khám nha khoa nhỏ. **Bác sĩ chủ phòng khám** (bác sĩ chính) và **một chị bác sĩ phụ**: làm ca nhẹ, phụ tá ca lớn, kiêm trực chat và xếp lịch. Không có lễ tân, không có người trực 24/7.
- Phòng khám chưa có website. Website phục vụ marketing: (1) tạo niềm tin, (2) cho khách xem dịch vụ, giá, (3) **tư vấn và đặt lịch** (quan trọng nhất), (4) giảm việc tay cho hai người vận hành.
- Chỉ số cần đo được trong trang quản trị: số yêu cầu đặt lịch, tỉ lệ xác nhận, tỉ lệ đến khám, tỉ lệ vắng, thời gian phản hồi chat, nguồn khách (UTM).
- https://medpro.vn chỉ là **tham khảo về luồng** (lối vào đặt khám rõ ngay đầu trang, chọn dịch vụ và ngày giờ, nút liên hệ luôn sẵn). Đó là sàn đặt khám hàng trăm cơ sở; đây là **một phòng khám** nên phải gọn, ấm, mang dấu ấn bác sĩ. Không sao chép giao diện, hình, chữ, logo, và không làm dạng lưới hàng chục ô chức năng.

**Ngoài phạm vi bản đầu (không tự thêm):** thanh toán online, hồ sơ bệnh án điện tử, chẩn đoán từ ảnh, chatbot AI trả lời y khoa, video call, app di động, nhiều chi nhánh.

## 2. Vai trò và quyền

| Vai trò | Được làm | Không được |
|---|---|---|
| Khách (không đăng nhập) | Xem trang, chọn ngôn ngữ, đặt lịch, chat, tra cứu/đổi/hủy lịch của mình | Xem dữ liệu người khác, xem mục đã ẩn |
| `OWNER` (bác sĩ chủ) | Toàn quyền: giá, ẩn/hiện, dịch vụ, lịch làm việc, tài khoản, nhật ký, sao lưu, xuất dữ liệu | (không có) |
| `ASSOCIATE` (bác sĩ phụ) | Hộp chat, lịch hẹn, hồ sơ liên hệ khách, ghi chú, soạn bài viết | Đổi giá, ẩn/hiện mục, quản lý tài khoản, xuất dữ liệu hàng loạt, xem nhật ký bảo mật |

Từ chối mặc định. Mọi quyền kiểm ở **máy chủ** tại từng API; ẩn nút trên giao diện không tính là phân quyền.

## 3. Công nghệ (đã chốt)

- **TypeScript** (strict) toàn bộ; **Next.js** App Router (một dự án cho cả web và API); **React**; **Tailwind CSS**; component dựa trên **Radix/shadcn**.
- **MySQL 8** (utf8mb4, InnoDB) + **Prisma**. Chọn MySQL vì lịch hẹn cần giao dịch và ràng buộc chống trùng giờ. **Không dùng MongoDB** trong dự án này.
- **next-intl** (đa ngôn ngữ), **Zod** (kiểm dữ liệu), **argon2id** (mật khẩu), TOTP (xác thực 2 bước).
- Chat thời gian thực: **Server-Sent Events** nhận tin + POST gửi tin, tin nhắn lưu MySQL. Chạy một tiến trình Node; ghi rõ nếu sau này cần Redis.
- Test: **Vitest**, **Playwright**, **@axe-core/playwright**.
- Có thể dùng Docker trên máy phát triển từ GĐ2 nếu hữu ích, chẳng hạn cho MySQL 8 và hộp thư giả. Không bắt buộc Docker, không đổi công nghệ hay tự phát hành dịch vụ ra Internet.
- Kiểm tra máy đang có phiên bản Node, MySQL nào; dùng bản **LTS / ổn định** hiện hành tương thích, khóa phiên bản bằng lockfile. Không dùng bản beta.
- Lệnh bắt buộc có: `dev`, `build`, `check` (lint + typecheck + test), `test:e2e`, `db:migrate`, `db:seed`, `db:backup`, `db:restore`, `create-owner`.
- Viết `README.md` từng bước cho người không rành, đúng hệ điều hành của máy đang dùng, kể cả tạo database MySQL.

## 4. Sơ đồ trang

**Khách** (mọi đường dẫn có tiền tố ngôn ngữ `/vi`, `/en`, `/zh`):
1. **Trang chủ** có phần mở đầu với ảnh phòng khám hoặc bác sĩ, một câu giá trị và cụm **Chat tư vấn** và **Đặt lịch** dùng chung. Cẩm nang về ê buốt, đau, chảy máu chân răng, răng lệch, mất răng, răng ố và khám cho bé mở tại chỗ, **không chẩn đoán**. Các phần còn lại gồm dịch vụ, bác sĩ, quy trình một lần khám, cơ sở vật chất và vô trùng, bảng giá rút gọn, câu hỏi thường gặp, bản đồ và giờ mở cửa.
2. **Dịch vụ** và trang chi tiết từng dịch vụ: dành cho ai, lợi ích, quy trình, thời gian dự kiến, số lần hẹn, chăm sóc sau điều trị, rủi ro và chống chỉ định, giá tham khảo, nút đặt lịch đã chọn sẵn dịch vụ.
3. **Hồ sơ bác sĩ trong Giới thiệu** gồm bằng cấp, chứng chỉ hành nghề, phạm vi chuyên môn, triết lý điều trị.
4. **Bảng giá**, 5. **Kiến thức răng miệng** (bài viết, có tác giả và ngày duyệt), 6. **Liên hệ**, 7. **Đặt lịch**, 8. **Lịch hẹn của tôi**, 9. **Chính sách bảo vệ dữ liệu**, **Điều khoản**.

Trên điện thoại: thanh dưới cố định 3 nút **Gọi · Chat · Đặt lịch**. Không dùng popup tự bật che nội dung.

**Quản trị** (`/quan-tri`, chỉ tiếng Việt, `noindex`): Hôm nay · Lịch hẹn · Hộp chat · Khách hàng · Dịch vụ và giá · Nội dung và bản dịch · Hiển thị · Giờ làm việc · Tài khoản · Nhật ký · Cài đặt.

## 5. Dịch vụ mẫu (seed; bác sĩ sẽ sửa, tắt bớt theo phạm vi được cấp phép)

Khám và tư vấn; cạo vôi, đánh bóng; trám răng thẩm mỹ; điều trị tủy; nhổ răng thường; nhổ răng khôn; điều trị nha chu; tẩy trắng; bọc răng sứ, dán sứ; cầu răng; hàm tháo lắp; implant; chỉnh nha (mắc cài, khay trong); nha khoa trẻ em (trám phòng ngừa, fluor); xử trí đau cấp.

Mỗi dịch vụ có: nhóm, **ai thực hiện được** (chỉ bác sĩ chính / cả hai), ai phụ, **thời lượng ghế**, thời gian dọn ghế, có cho đặt online không hay phải khám tư vấn trước (implant, chỉnh nha, phục hình lớn: chỉ đặt "khám tư vấn"), trạng thái hiện/ẩn. Thời lượng seed là số tạm, đánh dấu để bác sĩ xác nhận.

## 6. ĐẶT LỊCH (phần quan trọng nhất)

### 6.1 Luồng khách (tối đa 4 bước, không bắt tạo tài khoản, xong dưới 1 phút trên điện thoại)
1. **Chọn nhu cầu**: dịch vụ, hoặc "Tôi chưa rõ, cần khám".
2. **Chọn giờ**: hiển thị mặc định 2-4 tuần tới, có thể chuyển sang các tuần tiếp theo trong giới hạn đặt trước của BR-04 (mặc định 60 ngày); chỉ hiện giờ **thực sự đặt được**; có nút "Giờ trống sớm nhất". Bác sĩ Văn Thành Lâm trực tiếp khám tư vấn. Bỏ lựa chọn bác sĩ ở phía khách.
3. **Thông tin** gồm họ tên, số điện thoại Việt Nam hoặc quốc tế, email và mô tả ngắn tùy chọn, ngôn ngữ liên hệ và đặt cho người thân hoặc trẻ em. Với trẻ em cần tên và quan hệ người giám hộ. Khi bỏ trống số điện thoại, báo “Vui lòng nhập số điện thoại.” Nếu đã nhập nhưng sai định dạng, hướng dẫn kiểm tra lại số. Số Việt Nam thông thường không cần thêm +84.
4. **Xem lại và đồng ý** chỉ có một ô bắt buộc, ban đầu để trống. Nêu rõ phòng khám dùng thông tin khách cung cấp để đặt lịch và liên hệ về buổi khám. Nút Gửi yêu cầu chỉ bật sau khi đánh dấu, tắt lại nếu bỏ chọn. Máy chủ phải kiểm tra và ghi nhận đúng mục đích, phiên bản, thời điểm và trạng thái. Nhân viên liên hệ xác nhận, nhắc, đổi hoặc hủy lịch. Không đăng ký nhận tin nhắc tự động hay khuyến mãi khi đặt lịch. Giữ lịch sử và quyền rút từng lựa chọn đã đăng ký trước đây.

Gửi xong, trang xác nhận có **mã lịch hẹn** ngắn chia nhóm, nút Sao chép mã, tóm tắt, nút thêm vào lịch (.ics), chỉ đường, liên kết đổi/hủy. Nói rõ **"Phòng khám sẽ xác nhận"** khi còn chờ. Trong **Lịch hẹn của tôi**, khách dán hoặc gõ mã để xem lịch và cập nhật trạng thái. Chấp nhận chữ thường, khoảng trắng, thiếu dấu nối và mã VTS cũ còn hạn.

### 6.2 Máy trạng thái
`PENDING` (chờ xác nhận, **đã giữ chỗ**) → `CONFIRMED` → `ARRIVED` → `COMPLETED`; nhánh: `REJECTED` (kèm lý do, gợi ý giờ khác), `CANCELLED_BY_PATIENT`, `CANCELLED_BY_CLINIC`, `NO_SHOW`, `EXPIRED`. Đổi giờ = giữ mã, ghi lịch sử. Bảng chuyển trạng thái nằm một chỗ, có test cho cả chuyển hợp lệ và không hợp lệ.

### 6.3 Quy tắc (mỗi quy tắc phải có test mang mã)
- **BR-01** Không trùng: một bác sĩ, một ghế không có hai lịch chồng thời gian, kể cả khi hai người bấm cùng lúc. Bảo vệ ở database (bảng ô giờ 15 phút với khóa duy nhất theo bác sĩ+ô và ghế+ô, ghi trong một transaction; hủy, từ chối, hết hạn, đổi giờ thì nhả ô trong cùng transaction). Có test 20 yêu cầu đồng thời cho một giờ: đúng 1 thành công.
- **BR-02** Ca cần phụ tá chiếm giờ của **cả hai** người; bác sĩ phụ đang phụ thì không nhận ca riêng.
- **BR-03** Giờ trống = giờ làm việc trừ nghỉ trưa, ngày nghỉ, khung đã khóa, lịch đã có và thời gian dọn ghế. Số ghế, giờ làm do Admin đặt. Múi giờ `Asia/Ho_Chi_Minh`, lưu UTC.
- **BR-04** Đặt trước tối thiểu 2 giờ, tối đa 60 ngày (Admin chỉnh được).
- **BR-05** `PENDING` quá hạn (mặc định: 4 giờ làm việc) thì cảnh báo nổi bật cho phòng khám; chỉ chuyển `EXPIRED` và nhả chỗ khi đã qua giờ hẹn hoặc Admin bấm.
- **BR-06** Một số điện thoại tối đa 2 lịch đang chờ. Chống spam: giới hạn tần suất, honeypot; chỉ bật CAPTCHA khi nghi ngờ.
- **BR-07** Theo yêu cầu ngày 16/12/2026, mã ngẫu nhiên duy nhất cho phép tra cứu một lịch ở chế độ chỉ đọc, gồm giờ hẹn, bác sĩ và trạng thái hiện tại. Không trả tên khách, liên hệ, dịch vụ, ghi chú hay khóa quản lý. Giới hạn lượt thử và giữ mã ngoài URL, nhật ký và bộ nhớ lưu lâu dài của trình duyệt. Không tra bằng số điện thoại. Khi nhân viên bấm Hoàn tất khám, hiện **Đã hoàn thành**. Đúng 14 ngày kể từ sự kiện hoàn thành, ngừng cho khách xem và báo như mã không tồn tại. Không gia hạn khi nhắc tái khám, không xóa hồ sơ phòng khám.
- **BR-07 (quản lý)** Khách đổi/hủy qua liên kết bí mật (token ngẫu nhiên, lưu dạng băm, có hạn) hiện ở trang xác nhận và gửi email nếu có. Mất liên kết thì liên hệ phòng khám, nhân viên xác minh rồi cấp lại. OTP chỉ thêm khi đã nối dịch vụ SMS thật. Hủy sát giờ (dưới 3 giờ) thì hướng dẫn gọi điện.
- **BR-08** Gửi lại form (bấm đúp, mạng chập chờn) không tạo hai lịch (idempotency key).
- **BR-09** Bác sĩ nghỉ đột xuất: khóa khung giờ, hệ thống liệt kê lịch bị ảnh hưởng để liên hệ từng người, không tự hủy.

### 6.4 Dấu hiệu khẩn
Ngay bước 1 có ghi chú: sưng lan ở mặt hoặc cổ, khó thở, khó nuốt, há miệng hạn chế, sốt kèm sưng, chảy máu không cầm, chấn thương hàm mặt → **gọi cấp cứu 115 hoặc đến bệnh viện ngay, không chờ lịch hẹn**. Răng vĩnh viễn bị rơi do chấn thương → gọi phòng khám ngay. Nội dung này do bác sĩ duyệt trước khi phát hành.

### 6.5 Phía phòng khám
- **Báo kết quả cho khách** (chưa có SMS tự động): sau khi xác nhận, từ chối hoặc đổi giờ, hệ thống gửi email nếu khách có email, và luôn hiện nút **Gọi** / **Sao chép tin nhắn** (soạn sẵn theo ngôn ngữ khách, kèm liên kết lịch) để gửi qua Zalo hoặc SMS. Lịch chưa đánh dấu "đã báo khách" vẫn nằm trong danh sách việc.
- Trang quản trị dùng tốt trên điện thoại và máy tính bảng.
- Màn **Hôm nay**: việc cần làm trước (chờ xác nhận, chat chưa trả lời, lịch hôm nay, cần gọi nhắc). Xác nhận bằng **một chạm**.
- Lịch ngày/tuần theo bác sĩ và ghế; kéo đổi giờ (có hộp xác nhận, có cách làm bằng bàn phím); thêm lịch cho khách gọi điện hoặc đến trực tiếp.
- Nhắc tái khám: đặt ngày nhắc sau điều trị (ví dụ cạo vôi 6 tháng) → hiện vào danh sách việc.
- Thông báo lịch mới và chat mới: âm thanh + web push + email cho cả hai người. Email qua SMTP cấu hình bằng `.env` (dev dùng hộp thư giả). SMS / Zalo ZNS: chỉ làm **giao diện kết nối** (interface) và bản giả lập, vì cần tài khoản trả phí.

## 7. CHAT TƯ VẤN

- Nút chat ở mọi trang. Trước khi chat: tên + số điện thoại **hoặc** cho chat ẩn danh rồi xin số khi cần; hiển thị thông báo ngắn về việc lưu tin để tư vấn. Khách chủ động gửi trực tiếp mà không phải tick ô đồng ý trong chat. Lưu thời điểm và phiên bản thông báo tại lần gửi đầu. Hướng dẫn dùng dữ liệu giả nằm trong tài liệu kiểm thử. Không hiện banner bản mẫu hoặc nút điền dữ liệu giả trên giao diện. Giữ một ô bắt buộc ở bước cuối đặt lịch.
- **Không giả vờ có người trực.** Người trực cũng phụ tá ca lớn nên có công tắc 3 trạng thái: "đang trực", "đang trong ca điều trị, sẽ trả lời sau", "ngoài giờ". Khách thấy đúng trạng thái đó; ngoài giờ thì nhận tin nhắn, hẹn thời gian trả lời, mời đặt lịch hoặc gọi.
- Thông tin tra cứu trong chat chỉ hiện câu trả lời Admin đã duyệt và giữ nguyên ô soạn tin, **không dùng AI sinh câu trả lời y khoa**.
- Nhân viên: hộp thư có chưa đọc, gắn nhãn, ghi chú nội bộ (khách không thấy), câu trả lời mẫu theo 3 ngôn ngữ, **tạo lịch hẹn ngay trong khung chat**, gửi liên kết dịch vụ/giá, đóng và mở lại hội thoại.
- Khách quay lại trong cùng trình duyệt thì thấy hội thoại cũ (token phiên, có hạn). Mất mạng thì tự nối lại và không mất, không nhân đôi tin.
- Ảnh khách gửi: chỉ JPG/PNG/WebP, giới hạn dung lượng, kiểm nội dung file thật, mã hóa lại ảnh để xóa EXIF, lưu **ngoài thư mục công khai**, chỉ nhân viên và đúng khách đó xem được.
- Ngôn ngữ: nhân viên thấy khách dùng tiếng gì. **Không tự dịch máy tin nhắn tư vấn.** Có câu mẫu đã duyệt bằng Anh/Trung và nút chuyển khách sang đặt lịch gọi lại.
- Luôn kèm câu: tư vấn qua chat không thay cho khám trực tiếp.

## 8. Đa ngôn ngữ (vi, en, zh)

- Bộ chọn ngôn ngữ luôn ghép quốc kỳ với nhãn chữ. Dùng cờ Việt Nam cho Tiếng Việt, cờ Hoa Kỳ cho English (US), cờ Trung Quốc cho 简体中文. Nút gọn vẫn có VI, EN hoặc 中文. Giữ tên đầy đủ trong danh sách, hỗ trợ bàn phím, tên truy cập và trạng thái đang chọn. Cờ là hình trang trí, không quyết định ngôn ngữ, quốc tịch hay cách tính giá.

Tiếng Việt là **bản gốc**. Tiếng Trung dùng **giản thể** (`zh-CN`), cấu trúc sẵn để thêm phồn thể.

Máy không thể tự bảo đảm dịch đúng tuyệt đối, nên bảo đảm bằng **quy trình duyệt**:
1. Mỗi nội dung có bản gốc tiếng Việt kèm số phiên bản; bản dịch lưu phiên bản gốc đã dịch và trạng thái `DRAFT` → `REVIEWED` → `OUTDATED`.
2. Trang khách **chỉ hiển thị bản `REVIEWED`**. Sửa tiếng Việt → bản dịch tự thành `OUTDATED`; khi đó trang en/zh hiện bản tiếng Việt kèm ghi chú bằng ngôn ngữ khách rằng phần này đang cập nhật bản dịch.
3. Giá, đơn vị, số, ngày giờ, liều lượng chăm sóc **không gõ lại trong bản dịch**; lấy từ một nguồn dữ liệu chung.
4. Lập `docs/THUAT_NGU.md` (bảng thuật ngữ Việt - Anh - Trung cho toàn bộ dịch vụ, chăm sóc sau điều trị, đồng ý dữ liệu) và dùng nhất quán. Các bản dịch bạn soạn đều là `DRAFT`.
5. Trang Admin "Bản dịch": xem song song gốc và bản dịch, bấm duyệt, ghi ai duyệt, lúc nào. Xuất bảng CSV cho người biết tiếng kiểm (chống chèn công thức).
6. Khách đổi ngôn ngữ để đọc cùng nội dung và thực hiện cùng thao tác. Tiếng Việt là nguồn đối chiếu bản dịch nội bộ. Không hiển thị tuyên bố ưu tiên một ngôn ngữ trong chính sách, điều khoản hay cảnh báo. Giữ quy tắc duyệt và thông báo khi bản dịch chưa sẵn sàng.
7. Có test: không thiếu khóa dịch giữa 3 file; `lang`, `hreflang` đúng; đổi ngôn ngữ giữ nguyên trang đang xem; chữ Trung hiển thị đúng phông, không vỡ dòng.

## 9. Bảng giá và Ẩn/Hiện

**Giá:** mỗi dòng có dịch vụ, tên gói/vật liệu, kiểu giá (cố định / "từ" / khoảng), đơn vị (răng, hàm, lần, liệu trình), VND là số nguyên, ngày áp dụng, ghi chú, bảo hành (nếu có). Admin sửa trực tiếp trên bảng, có **xem trước**, xác nhận, lịch sử "ai đổi từ bao nhiêu sang bao nhiêu", hoàn tác. Luôn hiện "Giá tham khảo, giá chính xác sau khi bác sĩ khám". Bản en/zh hiện VND, không tự quy đổi ngoại tệ.

**Ẩn/Hiện:** công tắc cho từng trang, khối, dịch vụ, dòng giá. Mỗi mục giá có 3 chế độ: `CÔNG KHAI` · `YÊU CẦU` (khách bấm "Nhận báo giá", để lại liên hệ, nhân viên trả lời) · `ẨN`.
- **BR-10** Mục ẩn phải bị loại **ở máy chủ**: không có trong HTML, JSON, dữ liệu RSC, sitemap, dữ liệu cấu trúc, kết quả tìm kiếm; vào thẳng đường dẫn thì 404. Đổi xong có hiệu lực ngay (làm mới cache). Có test đọc phản hồi thô và tìm chuỗi giá.
- Ghi trong hướng dẫn Admin: chế độ `YÊU CẦU` chỉ làm đối thủ khó lấy giá hàng loạt hơn, **không ngăn tuyệt đối** vì họ vẫn có thể đóng vai khách. Ẩn giá cũng có thể làm giảm khách đặt lịch.

## 10. Giao diện (ưu tiên cao)

**Định hướng:** sạch, sáng, điềm tĩnh, đáng tin, gần người; cảm giác "phòng khám của một bác sĩ tận tâm", không phải sàn dịch vụ hay quảng cáo thẩm mỹ. Khách sợ đau cần được trấn an.

| Token | Màu | Dùng cho |
|---|---|---|
| `aqua` | `#20B8D0` | Aqua Blue chủ đạo, viền ảnh, dải màu và điểm nhấn. Chữ trên Aqua dùng text |
| `ocean` | `#009FC4` | Ocean Blue bổ trợ, nét nhận diện và phân cách |
| `surface` | `#FFFFFF` | Nền chính, chữ trên nút Đặt lịch |
| `ice` | `#EAF8FC` | Nền xanh băng cho lời mời, khối thông tin và chân trang |
| `deep` | `#00758B` | Deep Cyan cho nền Đặt lịch, liên kết, chữ và viền Chat tư vấn |
| `text` / `muted` | `#12232E` / `#4A606C` | Chữ |
| success / warning / danger | `#18794E` / `#8A5A00` / `#B3261E` | Trạng thái |

- GĐ1 đã duyệt Ocean Fresh Healthcare, chọn hướng B tại [360](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-283) và [1280](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-524). Giữ hình ảnh trong trẻo, tránh thiên xanh lá, bỏ đỏ đất và nền navy đậm. Không dùng Aqua hoặc Ocean làm chữ thường trên trắng. Nút Deep Cyan chữ trắng có tương phản 5,36:1. Kiểm từng cặp màu và trạng thái, màu báo trạng thái đi kèm nhãn. Đã nghiệm thu thiết kế GĐ1 ở mục 10.1. Không thay đổi quy tắc nghiệp vụ hay các mốc duyệt.
- Phông: **Be Vietnam Pro** (vi, en), **Noto Sans SC** (zh), tự host, chỉ tải phần cần.
- Lưới 8px, bo góc 12-16px cho thành phần cần bo (không bắt mọi khối đều là card), bóng rất nhẹ, khoảng trắng rộng. Một bộ icon nét đồng nhất. Hiệu ứng ngắn (150-250ms), tôn trọng `prefers-reduced-motion`.
- **Ảnh thật** của phòng khám và bác sĩ. Khi chưa có: khung giữ chỗ có nhãn, hoặc hình minh họa trung tính; không dùng ảnh người lạ giả làm bác sĩ hay bệnh nhân.
- Tránh: nền gradient tím, hiệu ứng kính mờ khắp nơi, thẻ lặp y hệt nhau, số liệu khoe khoang tự nghĩ ra, emoji làm icon, chữ quảng cáo sáo rỗng.
- Đủ 4 trạng thái (tải, rỗng, lỗi, thành công). Form giữ dữ liệu khi lỗi, báo lỗi cạnh ô.
- **WCAG 2.2 AA**; vùng chạm ≥ 44px; chữ thân ≥ 16px (khách lớn tuổi); không cuộn ngang ở 360px.
- Làm trước **3 màn hình chính** (Trang chủ, Đặt lịch, Admin Hôm nay) và prototype chat trong GĐ1 trên Figma. GĐ2 triển khai 3 màn hình mẫu đã duyệt, chụp ảnh giao diện thực tế ở 360 / 768 / 1280px để đối chiếu và nghiệm thu; không triển khai nghiệp vụ chat thật trước GĐ5.

### 10.1. Art Direction và quy trình thiết kế Figma

**Mục tiêu:** thiết kế riêng cho phòng khám nhỏ, đặt sự tin cậy và sự tận tâm của bác sĩ lên trước quảng cáo; tạo khác biệt bằng bố cục, nhịp điệu thị giác, hình ảnh, typography và trải nghiệm, không phải bằng hiệu ứng cầu kỳ. Hai hành động Đặt lịch và Chat tư vấn phải dễ thấy, dễ dùng. Không làm giảm khả năng đọc hay thao tác để đổi lấy thẩm mỹ.

**GĐ1 – khám phá và duyệt thiết kế trước khi code:**
1. Đọc đặc tả, lập sơ đồ trang và luồng khách/bác sĩ. Xác định nhu cầu của khách lớn tuổi, khách lần đầu, người sợ đau, khách đặt trên điện thoại và hai bác sĩ thường xuyên bận điều trị. Có thể dùng Firecrawl để nghiên cứu trang công khai của Medpro về luồng đặt khám, và một số website nha khoa về tổ chức thông tin. Chỉ tham khảo nguyên tắc; ghi nguồn, phân biệt điều quan sát được với giả định, không thu thập dữ liệu cá nhân, không sao chép tài sản/giao diện/nội dung.
2. Dùng Plugin Figma tạo **3 concept** có khác biệt thực sự, mỗi concept tối thiểu một trang chủ hoặc phần đầu trang chủ kèm hành động đặt lịch/chat trên desktop và mobile. Giữ bảng màu, font, mục tiêu và các ràng buộc ở mục 10; tạo khác biệt bằng cấu trúc lưới, cách tổ chức nội dung, nhịp chữ, hình ảnh và visual hierarchy, không chỉ đổi màu. Ba hướng gợi ý (được tinh chỉnh trong phạm vi đã chốt):
   - **Editorial Healthcare:** bố cục biên tập, có điểm nhấn thị giác rõ, câu chuyện bác sĩ, khoảng trắng và các khối nội dung có nhịp điệu khác nhau.
   - **Human-centered Boutique:** gần gũi, ưu tiên hình ảnh thật và thông tin giúp khách giảm lo lắng; hành trình đặt lịch ngắn, dễ hiểu.
   - **Swiss Clinical:** bố cục theo lưới, typography rành mạch, thông tin dễ quét, thể hiện sự chính xác; có thể dùng làm định hướng cho Admin.
3. Đề xuất concept tốt nhất và giải thích bằng tiêu chí: bản sắc, mức độ tạo tin cậy, khả năng tìm thấy Đặt lịch/Chat, dễ dùng trên mobile, khả năng truy cập, hiệu quả vận hành và khả năng mở rộng. Cho tôi xem 3 concept cạnh nhau bằng liên kết/ảnh Figma và dừng để tôi chọn bằng `CHỌN CONCEPT A/B/C` (A = Editorial Healthcare, B = Human-centered Boutique, C = Swiss Clinical; có thể mô tả phương án kết hợp); không tự chọn thay tôi, không làm đầy đủ mọi trang cho cả 3 concept.
4. Sau khi tôi chọn, hoàn thiện **một** hướng trên Figma: Design System (màu, font, type scale, grid, spacing, radius, icon, shadow, motion), component có thể chỉnh sửa, Auto Layout, variants và design token/variables khi công cụ hỗ trợ. Dùng Radix/shadcn ở bước code làm nền tảng chức năng và accessibility, không dùng nguyên style mặc định. Hạn chế lưới card lặp lại, bento grid, pill button, gradient, kính mờ, đổ bóng và hiệu ứng không phục vụ nội dung. Không cấm những thành phần có ích về chức năng.
5. Tạo frame chỉnh sửa được cho Trang chủ, luồng Đặt lịch tối đa 4 bước (kèm xác nhận chờ duyệt) và Admin Hôm nay, ở độ rộng 360 / 768 / 1280px. Tạo prototype tương tác hoặc liên kết các frame cho luồng đặt lịch, chat khách và hộp chat của bác sĩ (gồm tạo lịch từ chat). Bao gồm trạng thái không còn giờ trống, lỗi form, đang tải, rỗng, thành công, chờ xác nhận, chat đang trực/đang điều trị/ngoài giờ; không tạo thêm nghiệp vụ ngoài đặc tả. Prototype dùng dữ liệu giả, không phải hệ thống hoạt động thật.
6. Kiểm tra bố cục với nội dung tiếng Việt, Anh, Trung giản thể: chữ dài, xuống dòng, font CJK, không tràn khung. Nội dung dịch chưa duyệt phải được đánh dấu là mẫu/DRAFT; không coi thiết kế đã duyệt là duyệt nội dung y khoa hay bản dịch. Kiểm tra độ tương phản theo WCAG 2.2 AA, vùng chạm, thứ tự focus dự kiến, phân biệt trạng thái không chỉ bằng màu; kiểm tra accessibility thực tế bằng bàn phím, trình đọc màn hình và axe khi có mã nguồn.
7. Chỉ dùng ảnh thật đã được phép hoặc placeholder có nhãn. Không tạo lời chứng thực, giấy phép, ảnh bác sĩ/bệnh nhân giả hoặc thông tin y khoa chưa được duyệt. Không đưa dữ liệu bệnh nhân thật, khóa bí mật hay thông tin nhạy cảm vào Figma hoặc Firecrawl. Không tự thay đổi quyền chia sẻ, công khai thiết kế hoặc chi tiền.
8. Lưu `docs/THIET_KE.md`: nguồn tham khảo, quyết định Art Direction, liên kết Figma, frame/node ID nếu có, ảnh minh họa, bản/phiên bản đã duyệt, danh sách component/token, quy tắc responsive, prototype, các trường hợp ngoại lệ và checklist nghiệm thu. Ghi liên kết và trạng thái vào `docs/TRANG_THAI.md`. Tôi phải có quyền mở và xem bản thiết kế; không tự báo đã tạo file, liên kết hoặc prototype nếu công cụ chưa tạo được.
9. GĐ1 chỉ kết thúc khi ERD, máy trạng thái, các yêu cầu cần xác nhận và thiết kế hoàn chỉnh được trình bày để tôi nghiệm thu. Nếu công cụ Figma thiếu quyền hoặc không hỗ trợ thao tác cần thiết, báo cụ thể phần nào chưa làm được, hoàn thành phần tài liệu có thể làm; không tự bỏ Figma và chuyển sang code. Có thể đề xuất wireframe/phác thảo thay thế nhưng phải được tôi đồng ý rõ ràng trước khi chuyển GĐ2.

**Từ GĐ2 đến hết dự án · Hybrid Development**

- Dùng Figma đã duyệt làm nền tảng tham khảo về ý đồ, bố cục chính và luồng. Kết hợp thiết kế trong Figma với sáng tạo trực tiếp bằng mã nguồn. Giữ **B · Human-centered Boutique**, **Ocean Fresh Healthcare**, nhận diện **Vươn Tầm Smile**, bộ phông đã chốt và hai hành động chính Đặt lịch, Chat tư vấn. Ưu tiên trải nghiệm của người ít dùng công nghệ.
- Phát huy khả năng thiết kế và lập trình giao diện của GPT-6.3 Astra khi có sẵn. Không phụ thuộc vào tên mô hình, khả năng xuất mã hay hạn mức Figma. Khi công cụ bị giới hạn, ghi rõ phần chưa đối chiếu được, dùng khung đã xem, ảnh và tài liệu đã duyệt, tiếp tục tinh chỉnh trên trình duyệt. Không tự sửa bản Figma đã duyệt.
- Chủ động xử lý các chi tiết nhỏ như tỷ lệ chữ, độ đậm, ngắt dòng, phân cấp thị giác, khoảng trắng, cách căn chỉnh, cắt ảnh có quyền sử dụng, nét SVG, phản hồi khi rê chuột, chạm, lấy nét và chuyển trạng thái. Dùng CSS, SVG và chuyển động ngắn có mục đích, tôn trọng tùy chọn giảm chuyển động. Tùy biến Radix/shadcn theo hệ thống thiết kế. Tránh giao diện mặc định, mẫu phổ thông, thẻ lặp và cảm giác lắp ghép.
- Tự quyết và ghi lý do các cải tiến thẩm mỹ nhỏ. Trình phương án, tác động và chờ người giao việc duyệt **trước** thay đổi lớn về bố cục, bản sắc, điều hướng chính, chức năng hay luồng nghiệp vụ. Đặc tả tiếp tục ràng buộc phạm vi, nghiệp vụ, bảo mật, dữ liệu cá nhân, đa ngôn ngữ, hiệu năng và WCAG 2.2 AA.
- Ánh xạ token thành CSS variables/Tailwind và thành phần dùng lại. Đánh giá trực tiếp bản chạy thật trên trình duyệt, chụp bằng Playwright ở 360, 768 và 1280 px. Kiểm tra cả độ rộng trung gian, chữ dài, bàn phím, vùng chạm, trạng thái, lỗi tràn, chuyển động và hiệu năng. Tự tìm, sửa và kiểm tra lại điểm chưa đạt. Đối chiếu ý đồ với Figma, lưu ảnh, khác biệt có chủ đích, kết quả kiểm và phần chờ duyệt ở `docs/THIET_KE.md`. Nghiệm thu dựa trên trải nghiệm thực tế và kết quả kiểm thử.
- GĐ2 chỉ dùng dữ liệu giả trong các màn hình mẫu. Không thêm API nghiệp vụ hay triển khai công khai sớm. Trang quản trị mẫu chỉ có trong dev. Từ các giai đoạn sau, tiếp tục hoàn thiện thiết kế trên Figma và trình duyệt theo cùng nguyên tắc, ưu tiên tốc độ thao tác của bác sĩ.
- Phân biệt lỗi phải sửa với tinh chỉnh thẩm mỹ có chủ đích. Không bắt buộc khớp từng điểm ảnh. Báo rõ phần chưa kiểm được. Giữ nguyên các mốc nghiệm thu và yêu cầu xin duyệt thay đổi lớn.

## 11. Bảo mật nhiều lớp

Không hệ thống nào chống được mọi tấn công; mục tiêu là theo **OWASP ASVS mức 2** cho phần áp dụng và ghi trung thực phần còn hở.

1. **Biên:** HTTPS, HSTS; khi triển khai đặt sau CDN/WAF (ví dụ Cloudflare), giới hạn tần suất; chỉ mở cổng 80/443, MySQL không mở ra Internet.
2. **Trình duyệt:** CSP chặt (nonce), `frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`; cookie `httpOnly`, `Secure`, `SameSite`; chống CSRF (kiểm `Origin` + token).
3. **Đăng nhập quản trị:** không có đăng ký công khai; tài khoản đầu tạo bằng `create-owner`; mật khẩu ≥ 12 ký tự, argon2id; **bắt buộc TOTP** cho cả hai, có mã khôi phục; khóa tạm khi sai nhiều; phiên lưu phía máy chủ, thu hồi được, hết hạn khi không dùng; xác nhận lại khi đổi giá hàng loạt, xuất dữ liệu, quản lý tài khoản.
4. **Ứng dụng:** Zod ở mọi điểm vào, từ chối trường lạ; không nối chuỗi SQL; không render HTML từ người dùng (bài viết qua bộ lọc cho phép); chống IDOR (ID ngẫu nhiên + kiểm quyền); giới hạn kích thước request.
5. **Dữ liệu:** mã hóa AES-256-GCM cho mô tả triệu chứng khi đặt lịch, ghi chú sức khỏe, nội dung chat, secret TOTP (cần tìm số điện thoại thì dùng thêm chỉ mục HMAC); tài khoản MySQL của ứng dụng chỉ có quyền tối thiểu, không dùng root; bí mật chỉ trong `.env`, có script sinh khóa.
6. **Theo dõi:** nhật ký chỉ-thêm (đăng nhập, xem/xuất dữ liệu khách, đổi giá, ẩn/hiện, quyền); log không chứa mật khẩu, token, nội dung chat; cảnh báo khi đăng nhập sai nhiều hoặc đăng nhập thiết bị mới.
7. **Phục hồi:** sao lưu tự động hằng ngày, **mã hóa**, giữ 30 ngày, một bản ở nơi khác; phải **thử khôi phục thật** và ghi kết quả. Viết quy trình quản lý khóa: khóa mã hóa dữ liệu, khóa sao lưu và khóa HMAC tách riêng theo mục đích/môi trường; lưu an toàn ngoài repository, ngoài bản sao lưu dữ liệu; giới hạn quyền truy cập, có phiên bản khóa, quy trình luân chuyển và xử lý nghi lộ khóa. Giữ khóa cũ an toàn trong thời gian dữ liệu/bản sao lưu còn cần giải mã; thử khôi phục cả dữ liệu lẫn khóa trên môi trường cô lập bằng dữ liệu giả. Không ghi khóa thật trong tài liệu/log/chat; không tự xóa khóa hoặc thay khóa production khi chưa được duyệt.
8. **Chuỗi cung ứng:** kiểm lỗ hổng thư viện trong `check`; không thêm gói lạ ít người dùng.

Kết quả ghi `docs/BAO_MAT_KIEM_TRA.md`: hạng mục, cách kiểm, bằng chứng, Đạt / Không đạt / Không kiểm được. Viết `docs/SU_CO.md`: làm gì khi nghi bị xâm nhập hoặc lộ dữ liệu.

## 12. Pháp lý và đạo đức (làm sẵn chỗ, không tự kết luận thay luật sư)

- **Quảng cáo khám chữa bệnh:** theo Điều 9 Nghị định 342/2025/NĐ-CP, nội dung quảng cáo phải có tên, địa chỉ, **số giấy phép hoạt động**, thời gian hoạt động và **phạm vi chuyên môn được phê duyệt**. Đặt các trường này ở chân trang và trang Liên hệ, sửa được trong Admin; **chặn chế độ phát hành** khi còn trống.
- Không dùng từ "tốt nhất", "số 1", "cam kết khỏi", "không đau 100%". Không đăng ảnh trước/sau, đánh giá khách khi chưa có đồng ý bằng văn bản; mặc định tắt hai khối này.
- **Dữ liệu cá nhân:** Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP; thông tin sức khỏe là dữ liệu nhạy cảm. Chỉ thu thứ cần; đồng ý rõ ràng, lưu được thời điểm và phiên bản nội dung đã đồng ý; khách yêu cầu được xem, sửa, xóa; đặt thời hạn lưu; không gắn pixel quảng cáo hay công cụ theo dõi vào trang đặt lịch/chat, và chỉ bật đo lường sau khi khách đồng ý. Không gửi dữ liệu khách ra dịch vụ ngoài khi chưa được duyệt.
- Ghi `docs/PHAP_LY_CAN_HOI.md`: các việc chủ phòng khám phải tự xác nhận (xác nhận nội dung quảng cáo, thông báo website, hồ sơ xử lý dữ liệu cá nhân, nơi đặt máy chủ).
- Các viện dẫn pháp lý trong mục này là điểm xuất phát cần đối chiếu, không phải xác nhận đã tuân thủ. Trước khi phát hành, tra cứu văn bản chính thức còn hiệu lực tại Việt Nam, kiểm tra số hiệu, điều khoản, phạm vi áp dụng, thời điểm hiệu lực và văn bản sửa đổi/thay thế; lưu nguồn, ngày kiểm tra và nội dung cần chuyên gia pháp lý/chủ phòng khám xác nhận. Nếu chưa xác minh hoặc chưa được xác nhận, ghi rõ blocker, không tự tuyên bố đạt tuân thủ và không phát hành công khai.

## 13. SEO và marketing

SSR/SSG cho trang công khai; title, mô tả, Open Graph theo ngôn ngữ; `sitemap.xml`, `robots.txt`; dữ liệu cấu trúc `Dentist` (chỉ thông tin thật, không tự thêm đánh giá); URL dễ đọc; ảnh tối ưu; ghi nguồn UTM vào lịch hẹn chỉ khi đã có sự đồng ý đo lường theo mục 12; không ghi thông tin nhận dạng hoặc triệu chứng vào UTM và không gửi dữ liệu đặt lịch/chat đến công cụ quảng cáo; hướng dẫn gắn Google Business Profile. Mục tiêu Lighthouse di động ≥ 90 (Performance, Accessibility, SEO); đo thật và báo số, không đạt thì nói nguyên nhân.

## 14. Dữ liệu và kiểm thử

- Bảng chính: `users`, `staff`, `chairs`, `services`, `price_items`, `price_history`, `working_hours`, `time_off`, `appointments`, `appointment_slots`, `appointment_events`, `contacts`, `consents`, `conversations`, `messages`, `attachments`, `posts`, `content_blocks`, `translations`, `settings`, `audit_logs`, `sessions`. Trình bày ERD (Mermaid) để tôi duyệt ở GĐ1.
- Dữ liệu seed **giả**, tài khoản demo chỉ tồn tại ở dev, bị chặn ở production.
- Test bắt buộc: BR-01 đến BR-10; ma trận quyền OWNER / ASSOCIATE / khách; IDOR lịch hẹn và chat; E2E **đường vàng**: khách đặt lịch → bác sĩ phụ xác nhận → khách đổi giờ → khám xong → hẹn nhắc tái khám; E2E chat → tạo lịch từ chat; E2E Admin đổi giá, ẩn mục; axe cho 3 ngôn ngữ.

## 15. Lộ trình

| GĐ | Nội dung | Qua được khi |
|---|---|---|
| 1 | Đọc đặc tả, ERD, máy trạng thái, danh sách câu hỏi; Art Direction, 3 concept Figma, chờ chọn concept, hoàn thiện 3 màn hình chính responsive + prototype đặt lịch/chat, Design System và tài liệu thiết kế (mục 10.1). **Chưa code ứng dụng** | Tôi mở được bản thiết kế, chọn concept, duyệt thiết kế hoàn chỉnh và nghiệm thu ERD, máy trạng thái; nếu Figma bị chặn phải được tôi chấp thuận phương án thay thế |
| 2 | Khung dự án, database, seed, design token, `check` xanh, **3 màn hình mẫu** theo Hybrid Development dựa trên Figma đã duyệt (Admin mẫu chỉ dùng dữ liệu giả trong dev); đối chiếu ảnh thực tế tại 360 / 768 / 1280px | `check` xanh, ảnh và checklist đối chiếu Figma có bằng chứng; tôi nghiệm thu giao diện thực tế và duyệt thay đổi lớn nếu có. Tinh chỉnh nhỏ được tự quyết và ghi lại |
| 3 | Đăng nhập, TOTP, phân quyền, nhật ký | Test quyền xanh |
| 4 | **Đặt lịch** trọn vẹn hai phía (mục 6) | Đường vàng và test đồng thời xanh |
| 5 | **Chat tư vấn** (mục 7) | E2E chat xanh |
| 6 | Dịch vụ, bảng giá, ẩn/hiện, nội dung (mục 4, 5, 9) | Test BR-10 xanh |
| 7 | Đa ngôn ngữ và trang duyệt bản dịch (mục 8) | Không thiếu khóa dịch |
| 8 | Làm cứng bảo mật, truy cập, hiệu năng, SEO, sao lưu/khôi phục | Có bằng chứng |
| 9 | Hướng dẫn sử dụng cho bác sĩ và chị bác sĩ phụ (có ảnh), tài liệu triển khai, ước tính chi phí hằng tháng, kiểm cài đặt từ đầu | Người mới làm theo README chạy được |

Từ GĐ2, giao diện phải dùng cơ chế đa ngôn ngữ ngay (không viết cứng chữ trong component), để GĐ7 chỉ hoàn thiện nội dung và quy trình duyệt.

Giữ 9 giai đoạn chính. Nếu một giai đoạn quá lớn, chia thành các mốc nhỏ trong đúng phạm vi (ví dụ GĐ4: quy tắc lịch và database → luồng khách → luồng Admin → kiểm thử đồng thời/E2E; GĐ5: giao thức và lưu tin → giao diện khách/Admin → ảnh và khôi phục kết nối → E2E). Ghi tiến độ từng mốc, chạy test liên quan, không tuyên bố nghiệm thu cả giai đoạn khi mới hoàn thành một phần; không tự chuyển giai đoạn. Bảo mật, phân quyền, bảo vệ dữ liệu và accessibility phải được thực hiện ngay từ giai đoạn có tính năng liên quan, GĐ8 là bước kiểm tra/tăng cường, không phải lúc mới bắt đầu bảo mật.

## 16. Định nghĩa hoàn thành

`check`, E2E, `build` xanh (dán đầu ra thật); đường vàng chạy trên điện thoại; không lỗi axe mức serious/critical; không lịch trùng trong test đồng thời; mục ẩn không lộ; chỉ bản dịch đã duyệt được hiển thị; khôi phục từ bản sao lưu thành công; `docs/CAN_DIEN.md` và `docs/HAN_CHE.md` trung thực; `docs/THIET_KE.md` có bản thiết kế đã duyệt, bằng chứng đối chiếu giao diện thực tế và các khác biệt đã phân loại theo mục 10.1, xử lý hoặc được duyệt theo thẩm quyền; kiểm tra quản lý khóa và khôi phục trên môi trường cô lập. Phân biệt hoàn thành bản dev với sẵn sàng phát hành công khai: chỉ phát hành sau khi các điều kiện pháp lý, nội dung, bảo mật, dữ liệu thật và quyền triển khai đã được chủ phòng khám/người giao việc xác nhận.

---

**Thực hiện theo lệnh giai đoạn mới nhất của người giao việc và các mốc ở mục 0, 15.**
