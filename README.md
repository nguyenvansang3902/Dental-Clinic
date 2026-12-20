# Phong Kham Nha Khoa

**Nền tảng đặt lịch, tư vấn và quản lý phòng khám nha khoa Vươn Tầm Smile**

Hệ thống kết nối hành trình của khách với công việc trong phòng khám. Khách có thể hỏi trước qua chat, đặt giờ khám với bác sĩ Văn Thành Lâm và tra trạng thái bằng mã hẹn. Hai bác sĩ cùng xử lý hội thoại, lịch và yêu cầu gọi lại. Chủ phòng khám phụ trách quyền truy cập, giờ làm việc, giá, nội dung và duyệt bản dịch.

| Khu vực | Chức năng |
| --- | --- |
| Website cho khách | Tiếng Việt, tiếng Anh Mỹ, tiếng Trung giản thể. Cẩm nang, dịch vụ, bảng giá, tin tức và ưu đãi |
| Chat tư vấn | Trò chuyện ẩn danh, gửi ảnh, hẹn gọi lại, ghi chú riêng cho bác sĩ và chuyển sang đặt lịch |
| Lịch hẹn | Kiểm tra chỗ trống theo người và ghế, xác nhận, đổi giờ, hủy, tiếp nhận, hoàn tất, nhắc tái khám |
| Quản trị tiếng Việt | Xác thực hai bước, phân quyền, nhật ký, biên tập, ảnh và video dọc cho bảng giá |

Ứng dụng dùng Next.js, TypeScript, Prisma, MySQL 8.4 và Docker Desktop. Mailpit nhận thư thử tại máy. Đây là bản bàn giao để kiểm tra nội bộ trên Windows. **Chỉ dùng dữ liệu giả.** Bản cài trên máy mới có kho dữ liệu và tài khoản riêng. GitHub chỉ lưu mã nguồn, tài liệu và tài nguyên của dự án.

[Hướng dẫn chủ phòng khám · PDF](output/pdf/Chu-phong-kham.pdf) · [Bác sĩ phụ · PDF](output/pdf/Bac-si-phu.pdf) · [Kiểm tra bảo mật](docs/KIEM_TRA_GD10A.md) · [Bàn giao GĐ9](docs/KIEM_TRA_GD9.md) · [Kế hoạch triển khai](docs/TRIEN_KHAI.md) · [Chi phí](docs/CHI_PHI.md)

## Mở và dừng dự án trên Windows

**Máy mới** cần [cài lần đầu](#cài-lần-đầu-trên-máy-windows-khác). Nếu đã cài, mỗi ngày chỉ cần làm như sau.

1. Mở thư mục `<project-root>` và nhấp đúp [Start.cmd](Start.cmd). Tệp tự bật Docker Desktop, chờ MySQL và Mailpit rồi mở website ở nền. Chờ thông báo **ĐÃ SẴN SÀNG**. Cửa sổ sẽ tự đóng.
2. Mở [trang chủ](http://127.0.0.1:3105/vi) hoặc [đăng nhập Admin](http://127.0.0.1:3105/quan-tri/dang-nhap). Khi chưa có tài khoản, xem [cách cấp lần đầu](#mở-trang-quản-trị). Nhấp đúp [HUONG-DAN.html](HUONG-DAN.html) trong thư mục sau khi giải nén để xem sổ tay theo vai trò và phóng to ảnh ngoại tuyến.
3. Khi muốn dừng, mở đúng thư mục dự án trong File Explorer, gõ `powershell` vào thanh địa chỉ, nhấn Enter và chạy lệnh sau.

```powershell
.\Start.cmd --stop
```

Chờ **ĐÃ DỪNG DỰ ÁN**. Việc đóng cửa sổ khởi động sau khi sẵn sàng vẫn để dịch vụ chạy nền. Lệnh trên dừng website, MySQL và Mailpit của dự án. Docker Desktop và các dự án khác vẫn chạy. Lịch và hội thoại vẫn lưu trong MySQL, thư thử có thể mất.

![Hộp chat quản trị với dữ liệu minh họa](docs/gd9/chat.png)

## Kiểm tra bảo mật trên máy

Sau khi đăng nhập, chọn **Tài khoản của tôi → [Bảo mật](http://127.0.0.1:3105/quan-tri/bao-mat)**. Trang cập nhật mỗi 45 giây khi đang hiển thị. Chủ phòng khám thấy cảnh báo của cả nhóm và kết quả kiểm tra hai bản sao. Bác sĩ phụ chỉ thấy cảnh báo tài khoản của mình. Xem [cách xử lý](docs/SU_CO.md) và [kết quả GĐ10A](docs/KIEM_TRA_GD10A.md).

- Máy cài mới đã được phân quyền trong bước khởi tạo. Nếu nâng cấp từ GĐ9, sau khi mở Start.cmd hãy chạy một lần `node scripts/booking-grants.mjs` để bỏ quyền đọc nhật ký của tài khoản lịch. Máy phát triển hiện tại đã thực hiện bước này.
- Chạy `npm.cmd run db:identity` để kiểm quyền của bốn tài khoản MySQL. Nếu sai, giữ nguyên dữ liệu, kiểm tra cấu hình trước khi sử dụng tiếp.
- Chạy `npm.cmd run db:verify-backup` để kiểm lại hai bản sao mới nhất trong ngày và khóa Windows. Lệnh chỉ cập nhật kết quả kiểm tra, không khôi phục đè dữ liệu. Start.cmd tự kiểm tra lúc khởi động tác vụ và mỗi giờ khi tác vụ hoạt động.

## Sao lưu và khôi phục trên Windows

Start.cmd khởi chạy tác vụ sao lưu mỗi ngày theo giờ Việt Nam khi website hoạt động. Xem ngày và kết quả trong `private/backup-status.txt`. Máy tắt hoặc website ngừng thì tác vụ không chạy. Khởi động lại bằng Start.cmd để kiểm tra ngày hiện tại. Chỉ dùng dữ liệu giả.

- `npm run db:backup` tạo bản sao ngay. Hai nơi lưu là `backups` và `%LOCALAPPDATA%\VuonTamSmile\replica` trên cùng máy.
- `npm run db:restore -- --replica` thử đọc lại bản gần nhất ở thư mục thứ hai trong MySQL tạm. Thêm mã thư mục sau tùy chọn để chọn một bản cụ thể. Không thay thế cơ sở dữ liệu đang dùng.
- Thêm `--checks` sau dấu `--` của mỗi lệnh để dùng kho kiểm thử riêng. Tác vụ tự dọn bản cũ đang tắt. Xem [giữ khóa và xử lý sự cố](docs/SU_CO.md) và [bằng chứng GĐ8](docs/KIEM_TRA_GD8.md).

## Xem trước giao diện trên máy

Trên máy này, khi chạy bằng Start.cmd, chọn [English (US)](http://127.0.0.1:3105/en) hoặc [简体中文](http://127.0.0.1:3105/zh) để xem cả giao diện, gồm menu, chat và đặt lịch. Tên bác sĩ hiển thị là **Van Thanh Lam** trong cả hai bản, vẫn là **Văn Thành Lâm** ở bản Việt. Tiếng Anh dùng cờ Hoa Kỳ và giờ AM/PM. Múi giờ luôn theo phòng khám. Có thể kiểm tra bằng `node scripts/preview-languages.mjs`.

Tùy chọn `VTS_UI_PREVIEW=1` trong `.env.development.local` chỉ dành cho máy phát triển trên cổng 3105. Đặt thành `0` rồi chạy lại để đối chiếu chế độ chỉ dùng bản đã duyệt. Trình cài Windows bật sẵn chế độ này. Nếu cài thủ công mà không đặt biến trên thì mặc định tắt. Chỉ xem trước các câu giao diện đóng gói cùng bản gốc v9 chưa có bản ghi biên tập cho ngôn ngữ đó. Khi đã biên tập, chỉ bản được duyệt đúng phiên bản mới được dùng. Không hiển thị nháp lưu trong quản trị, không đổi trạng thái duyệt, không tự dịch tin tức hoặc hội thoại.

## Duyệt bản dịch

Máy hiện tại đã cập nhật quyền cho kho bản dịch. Nếu nâng cấp một máy GĐ6 khác, chạy `node scripts/auth-db.mjs` một lần sau khi Docker của dự án đã sẵn sàng.

1. Trong [Quản trị](http://127.0.0.1:3105/quan-tri), dùng tài khoản chủ phòng khám, mở **Dịch vụ và giá** rồi **Bản dịch**. Chọn English (US) hoặc 简体中文. Lọc theo nhóm và tìm một đoạn tiếng Việt. Có thể tìm không dấu.
2. So sánh hai cột. Giữ nguyên các ký hiệu trong ngoặc nhọn để hệ thống lấy đúng số liệu hoặc tên. **Lưu nháp** giữ bản tiếng Việt trên trang khách. Chỉ chọn **Duyệt bản dịch** khi đã kiểm tra nội dung. Nếu sửa bản gốc, tìm trong **Cần duyệt lại**. Khi dùng **Xuất CSV**, xác nhận bằng mật khẩu và mã xác thực mới. Bảng tải về gồm nội dung biên tập, kể cả bản nháp và nội dung ẩn, chỉ đưa cho người được phép kiểm tra.
3. Tải lại [trang tiếng Anh](http://127.0.0.1:3105/en) hoặc [trang tiếng Trung](http://127.0.0.1:3105/zh) để xem các phần đã duyệt. Tham khảo [bảng thuật ngữ](docs/THUAT_NGU.md) và [kịch bản GĐ7](docs/KIEM_TRA_GD7.md).

## Ảnh và video trên Bảng giá

1. Tài khoản chủ phòng khám vào [Quản trị](http://127.0.0.1:3105/quan-tri), chọn **Dịch vụ và giá** rồi **Quảng cáo Bảng giá**.
2. Chọn một tệp dọc JPG, PNG, WebP, MP4 hoặc WebM tối đa 120 MB mỗi tệp. Nên dùng ảnh 1080 × 1512 hoặc video 1080 × 1920. Ảnh tĩnh tối đa 32 triệu điểm ảnh, video tối đa 4096 px mỗi chiều. Dùng bản video đã loại thông tin riêng tư và có phụ đề nếu có lời thoại. Chỉ dùng nội dung có quyền đăng.
3. Xem trước, nhập mô tả và chọn **Đăng lên Bảng giá**. Tải lại [trang Bảng giá](http://127.0.0.1:3105/vi/bang-gia). Có thể **Ẩn quảng cáo**, **Hiện lại quảng cáo** hoặc thay tệp mới. Video tự phát lặp lại và mặc định tắt tiếng khi khách mở Bảng giá. Khách có thể bật tiếng, tạm dừng hoặc bấm phát nếu trình duyệt chặn tự phát. Trong trang quản trị, video chỉ chạy khi bấm xem.

Trang dùng hình thương hiệu trước lần đăng đầu tiên. Khi ẩn quảng cáo, ô cũng được ẩn. Trang đã mở cần tải lại để nhận thay đổi. Đường dẫn cũ ngừng hoạt động khi thay tệp. Nếu chỉ ẩn rồi hiện lại, đường dẫn của tệp sẽ hoạt động trở lại. Bản sao khách đã tải về vẫn còn trên thiết bị của họ.

Tệp quảng cáo nằm trong `private/local/promotions`, tách khỏi tệp của bộ kiểm thử. Khi sao lưu, giữ cả thư mục này cùng cơ sở dữ liệu. Tệp cũ còn trên đĩa sau khi thay. Chức năng quản trị và tải tệp đang dùng cấu hình phát triển cục bộ GĐ6. Bản đóng gói không mở kho dữ liệu cục bộ.

## Dịch vụ, giá và nội dung

- Vào [quản trị](http://127.0.0.1:3105/quan-tri) bằng tài khoản chủ phòng khám, chọn **Dịch vụ và giá**. Kiểm tra từng dịch vụ, phạm vi, người thực hiện, ghế và thời gian dọn trước khi bật **Hiện trên website**. Danh mục ban đầu có 15 mục ẩn. Mục cần tư vấn trước chỉ nhận lịch khám tư vấn.
- Trong **Bảng giá**, chọn dịch vụ, nhập từng gói bằng VND, ngày bắt đầu và cách hiển thị. Chọn **Xem trước** rồi **Xác nhận lưu**. Mở **Lịch sử giá** để đối chiếu người sửa và hoàn tác. Hoàn tác dòng vừa tạo sẽ ẩn dòng này. Ngày ở tương lai khiến dòng chưa hiện cho đến ngày đã chọn theo giờ Việt Nam. Khi sửa trực tiếp, giá cũ chỉ còn trong lịch sử.
- **Công khai** hiện giá, đơn vị, ghi chú và bảo hành. **Yêu cầu** chỉ hiện tên gói và nút **Nhận báo giá**. Giữ số tiền ngoài tên gói, bài viết và phần mô tả. Tên gói xuất hiện riêng trong yêu cầu gọi lại. Khách có thể gửi yêu cầu sau khi chọn giờ và nhập số điện thoại, không cần viết thêm. Cách này chỉ hạn chế việc lấy giá hàng loạt. Đối thủ vẫn có thể hỏi giá như khách và ẩn giá có thể làm giảm lượt đặt lịch. **Ẩn** gỡ dòng khỏi trang khách.
- **Bài viết** dành cho cả hai người. Bác sĩ phụ soạn nháp trong mục **Nội dung**, chủ phòng khám kiểm tra tác giả và duyệt đăng. Ở **Chuyên mục**, chọn **Tin y tế** hoặc **Ưu đãi** để đăng lên [Tin tức](http://127.0.0.1:3105/vi/tin-tuc). Chọn **Kiến thức** để bài nằm trong thư viện cũ. Bài đã có từ trước giữ mục Kiến thức. Đổi giữa hai trang sẽ đổi đường dẫn của bài. **Nội dung trang** dùng cho từng khối văn bản, bao gồm [Giới thiệu](http://127.0.0.1:3105/vi/gioi-thieu). **Hiển thị** bật hoặc tắt cả trang hay một phần của trang chủ. Khi đổi, hãy tải lại trang khách để xem kết quả.
- [Bấm thử GĐ6 và xem ảnh](docs/KIEM_TRA_GD6.md) · [Dịch vụ](http://127.0.0.1:3105/vi/dich-vu) · [Bảng giá](http://127.0.0.1:3105/vi/bang-gia). Khi nâng cấp từ GĐ5, chạy `npm run db:migrate` một lần để cấp quyền riêng cho nội dung. Máy phát triển hiện tại đã chạy bước này.

## Chat tư vấn

1. Mở [trang chủ](http://127.0.0.1:3105/vi) và chọn **Chat tư vấn**. Tự viết tin nhắn rồi bấm **Gửi**. Đóng và mở lại trên cùng trang sẽ giữ bản nháp. Khách có thể nhắn ẩn danh. Chỉ nhập điện thoại khi muốn **Nhờ gọi lại**. Trên máy tính, Enter gửi tin và Shift+Enter xuống dòng.
2. Ở cửa sổ khác, đăng nhập [quản trị](http://127.0.0.1:3105/quan-tri) và chọn **Hộp chat**. Bấm trạng thái để thay đổi ca trực. Mở hội thoại, thử trả lời, gắn liên kết, thêm ghi chú nội bộ và hẹn gọi. Khách không thấy ghi chú. Cả hai bác sĩ đều có thể trả lời. Chỉ chủ phòng khám duyệt câu trả lời mẫu. Mẫu trong kho kiểm thử tự động không được chuyển sang kho đang dùng.
3. Sau khi khách xác nhận nhu cầu và đồng ý cung cấp thông tin, bấm **Tạo lịch** trong hội thoại. Chọn giờ, nhập thông tin và xác nhận. Kiểm tra mã, giờ và trạng thái ở cửa sổ khách. Khách có thể sao chép mã để nhập ở **Lịch hẹn của tôi**.

[Ảnh 3 cỡ màn hình](docs/THIET_KE.md#đối-chiếu-gđ5) · [Kết quả kiểm tra](docs/KIEM_TRA_GD5.md) · [Giới hạn](docs/HAN_CHE.md)

## Thử đặt lịch

Trang chủ dùng một cụm **Chat tư vấn** và **Đặt lịch**. Trên máy tính, cụm này thu gọn ở mép trên màn hình khi bạn cuộn qua phần mở đầu. Trên điện thoại, dùng thanh dưới cùng.

Mở [cẩm nang](http://127.0.0.1:3105/vi#kien-thuc), bấm **Răng ê buốt** rồi **Chat tư vấn**. Tự nhập câu hỏi của bạn, đóng và mở lại khung để viết tiếp. Chọn **Dùng câu hỏi khi đặt lịch** nếu muốn đưa câu hỏi vào ghi chú. Ghi chú chỉ đi kèm yêu cầu đặt lịch khi bạn đồng ý và bấm gửi. Khách không cần chọn bác sĩ, chỉ thấy giờ trống của bác sĩ Văn Thành Lâm.

1. [Đặt lịch](http://127.0.0.1:3105/vi/dat-lich) → **Tôi chưa rõ, cần khám** → **Chọn giờ** → **Giờ trống sớm nhất** → nhập tên Khách Mẫu, số 0000000021 → **Xem lại**. Kiểm tra nút **Gửi yêu cầu** còn màu xám. Đánh dấu ô đồng ý cho phòng khám dùng thông tin để đặt lịch và liên hệ về buổi khám, sau đó bấm nút đã chuyển xanh. Ghi nhận trạng thái “Phòng khám sẽ xác nhận”. Bấm **Sao chép mã** và lưu mã ở nơi riêng tư. Nếu muốn đổi giờ hoặc hủy, lưu thêm liên kết riêng. Để thử tự hủy, chọn một giờ ngày mai cách hiện tại ít nhất 3 giờ.
2. Mở [Lịch hẹn của tôi](http://127.0.0.1:3105/vi/lich-hen) từ đầu trang hoặc trong trình đơn trên điện thoại. Dán mã rồi bấm **Tra cứu**. Có thể gõ không dấu gạch nối hoặc dùng chữ thường. Bạn sẽ thấy giờ, bác sĩ và trạng thái **Chờ xác nhận**. Ai giữ mã đều xem được ba thông tin này.
3. Xem [Bộ ảnh từ trình duyệt](XEM-GD4.html) hoặc mở [Hôm nay](http://127.0.0.1:3105/quan-tri) trong thẻ khác. Đăng nhập theo hướng dẫn bên dưới nếu đã có tài khoản. Bấm **Xác nhận**, mở lịch theo mã và xem việc **Đã báo khách**. Có thể kiểm tra [hộp thư giả](http://127.0.0.1:3108) trên máy này. Hộp thư cũng có thư của bài kiểm tự động, liên kết dùng cổng 3107 chỉ phục vụ bài kiểm. Lịch bạn thao tác dùng cổng 3105.
4. Trong bảng tra cứu, bấm **Cập nhật** để xem trạng thái **Đã xác nhận**. Để đổi giờ, quay về trang nhận mã, mở **Xem, đổi hoặc hủy lịch** → **Cập nhật** → **Đổi giờ** → chọn giờ khác → **Xác nhận đổi giờ**. Mã vẫn giữ nguyên. Bác sĩ vào **Lịch hẹn**, chọn đúng ngày, mở theo mã để tiếp nhận, hoàn tất khám và chọn ngày nhắc. Khách tra lại sẽ thấy **Đã hoàn thành** và hạn tra cứu. Đủ 14 ngày từ lúc hoàn tất, mã báo hết hạn hoặc không tồn tại. Lịch nội bộ vẫn được giữ. Tại **7 ngày**, có thể kéo lịch sang ngày có giờ trống rồi chọn giờ mới. Dùng bàn phím bằng cách mở dòng lịch và chọn **Đổi giờ**.

Các giờ và ca làm đều là giả định. Chưa có địa chỉ hoặc số phòng khám để chỉ đường và gọi thật. Thông báo cục bộ cần chủ động bật trên trình duyệt. Để thử lịch nhập từ nhân viên, dùng **Thêm lịch**. Chỉ chủ có **Giờ làm việc** và **Khóa giờ**. Xem [các giới hạn](docs/HAN_CHE.md) và [báo cáo GĐ4](docs/KIEM_TRA_GD9.md).

## Mở trang quản trị

[Ảnh chụp và hướng dẫn GĐ3](XEM-GD3.html) · [Đăng nhập](http://127.0.0.1:3105/quan-tri/dang-nhap) · [Bảo mật](http://127.0.0.1:3105/quan-tri/bao-mat)

1. Chủ phòng khám mở `TAO-CHU-PHONG-KHAM.cmd` bằng cách nhấp đúp trong thư mục NhaKhoa. Có thể dùng `npm.cmd run create-owner` từ PowerShell tại thư mục đó. Thư mục này cần được bảo vệ bằng quyền truy cập Windows. Lệnh chỉ cấp tài khoản chủ đầu tiên. Tên tài khoản **chu-phong-kham** và mật khẩu tạm ngẫu nhiên xuất hiện trong cửa sổ riêng. Đóng cửa sổ sau khi dùng. Nếu mật khẩu tạm đã hết 15 phút và chủ chưa kích hoạt, mở lại tệp để cấp mã mới.
2. Dùng [trang đăng nhập](http://127.0.0.1:3105/quan-tri/dang-nhap) trên chính máy này. Mở ứng dụng xác thực trên điện thoại, thêm tài khoản bằng QR hoặc khóa thủ công. Chọn mật khẩu riêng từ 12 ký tự, nhập lại và điền mã 6 số. Cất 8 mã khôi phục tách khỏi điện thoại. Không gửi các thông tin này qua chat. Không cần tài khoản chủ để xem bộ ảnh.
3. Sau khi đăng nhập, bấm **Tài khoản của tôi**. Trong **Tài khoản**, bác sĩ chủ có thể thêm bác sĩ phụ và chuyển riêng mật khẩu tạm cho đúng người. Khi xác nhận lại, dùng mật khẩu của người đang thao tác và mã 6 số mới. Bác sĩ phụ tự kết nối ứng dụng trên máy của mình. Chỉ chủ được quản lý tài khoản và đọc **Nhật ký**.

Nếu cần thu hồi phiên, mở **Bảo mật** và chọn **Kết thúc phiên** cạnh thiết bị khác. Nếu mất điện thoại, nhập mật khẩu rồi chọn **Tôi không dùng được ứng dụng xác thực**. Dùng một mã khôi phục chưa sử dụng, kết nối lại ứng dụng, lưu bộ mã mới. Khi nghi ngờ truy cập trái phép, làm theo [hướng dẫn sự cố](docs/SU_CO.md).

## Xem lại bản mẫu đã nghiệm thu GĐ2

[Mở ba màn hình và ảnh đối chiếu](XEM-GD2.html). Ảnh vẫn xem được khi tắt máy chủ. Khi máy chủ đang chạy, có thể bấm trực tiếp các liên kết sau.

1. [Trang chủ](http://127.0.0.1:3105/vi) — chọn quốc kỳ để thử đổi ngôn ngữ, bấm Chat tư vấn hoặc Đặt lịch. Trên điện thoại, thanh Gọi, Chat, Đặt lịch nằm sát đáy. Thử mục câu hỏi thường gặp và bấm Esc để đóng hộp thoại.
2. [Đặt lịch GĐ2](http://127.0.0.1:3105/vi/dat-lich?mau=gd2) — chọn “Tôi chưa rõ, cần khám”, bấm “Chọn giờ”, rồi “Giờ trống sớm nhất”. Nhập tên và số giả rồi bấm “Xem lại”. Nút gửi chỉ sáng sau khi đánh dấu ô xác nhận đặt lịch. Biên nhận minh họa có mã VTS-M01 và dòng “Phòng khám sẽ xác nhận”. Muốn thử lịch trống, ở bước 2 chọn ngày 23.
3. [Hôm nay GĐ2](http://127.0.0.1:3105/quan-tri?mau=gd2) — đăng nhập rồi bấm “Xác nhận” rồi “Đã báo khách”. Thử đổi trạng thái trực hoặc [xem ngày chưa có lịch](http://127.0.0.1:3105/quan-tri?mau=trong). Dữ liệu bác sĩ và khách là hai ví dụ độc lập. Tải lại trang để trở về mẫu ban đầu.


## Cài lần đầu trên máy Windows khác

1. Cài [Node.js 24 LTS cho Windows](https://nodejs.org/en/download) kèm npm và [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/). Hoàn tất thiết lập Windows theo trình cài, khởi động lại nếu được yêu cầu. Mở Docker Desktop ở chế độ Linux containers và đợi máy Docker sẵn sàng. Cần Internet để tải thư viện và ảnh container.
2. Đăng nhập GitHub bằng tài khoản có quyền vào [Phong Kham Nha Khoa](https://github.com/nguyenvansang3902/Phong-Kham-Nha-Khoa). Chọn **Code → Download ZIP**. Giải nén, đặt tên thư mục chứa `Start.cmd` là `NhaKhoa`. Không chép đè thư mục cũ. Không sao chép `.env`, khóa, mật khẩu hay dữ liệu từ máy khác.
3. Nhấp đúp [CAI-DAT.cmd](CAI-DAT.cmd) một lần. Đợi đủ 7 bước và thông báo **ĐÃ SẴN SÀNG**. Tệp cài thư viện, tạo cấu hình riêng, chạy MySQL và Mailpit, tạo bảng, cấp quyền, nạp dữ liệu giả và bật xem trước ba ngôn ngữ. Không cần tự tạo database trong MySQL. Tài khoản bác sĩ không được tạo sẵn.
4. Mở [trang chủ](http://127.0.0.1:3105/vi), đổi sang English (US), sau đó 简体中文. Thử [đặt lịch](http://127.0.0.1:3105/vi/dat-lich) rồi [cấp tài khoản quản trị](#mở-trang-quản-trị). Từ lần sau chỉ mở `Start.cmd`.

### Nếu cài bị ngắt

- Ở bước 1, kiểm tra Node 24, Docker Desktop, các cổng 3105, 3108, 3109, 33169 và đường dẫn. Khi phát hiện dữ liệu, khóa hoặc container cũ, trình cài sẽ dừng. Nếu đã cài thành công, dùng Start.cmd. Không xóa volume, khóa hay cấu hình để vượt kiểm tra.
- Nếu bị ngắt giữa các bước trên **bản cài mới chưa sử dụng**, giữ nguyên thư mục và ghi lại bước lỗi. Khắc phục nguyên nhân rồi mở PowerShell trong thư mục. Chạy từ lệnh tương ứng đến cuối, từng dòng, dừng ngay khi gặp lỗi. Nếu đã có dữ liệu cần giữ, liên hệ người phụ trách trước khi chạy tiếp. Không nạp lại dữ liệu giả lên kho đang sử dụng.

```powershell
$env:DOCKER_CONTEXT="desktop-linux"
npm.cmd ci                         # 2
npm.cmd run db:setup               # 3
npm.cmd run db:migrate             # 4
npm.cmd run db:seed                # 5
npm.cmd run db:verify              # 6
npm.cmd run db:identity
node scripts/first-install.mjs --preview  # 7, chỉ nếu chưa có .env.development.local
.\Start.cmd
```

Kho `vts_demo` chạy ở cổng 33169. Kiểm thử tự động dùng riêng `vts_checks`. Tài khoản MySQL cho lịch, chat, nội dung và xác thực có quyền riêng. Mailpit dùng [giao diện cổng 3108](http://127.0.0.1:3108) và SMTP 3109. Giữ nguyên khóa công khai MySQL do bước thiết lập lấy từ container. Không đưa tệp cấu hình hoặc bản sao dữ liệu lên Git.

## Kiểm tra lại

Trong một cửa sổ PowerShell khác tại cùng thư mục, cài Chromium cho máy lần đầu rồi chạy các lệnh sau.

```powershell
npx.cmd playwright install chromium --only-shell
npm.cmd run check
npm.cmd run test:booking
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run test:build
```

`check` gồm quy tắc mã nguồn, TypeScript, kiểm thử đơn vị và kiểm tra thư viện. Playwright khởi động máy chủ thử riêng tại cổng 3107 và tạo tài khoản giả ngẫu nhiên trong `vts_checks`. Để trống cổng này trước khi chạy. Muốn làm mới ảnh, đặt `$env:VTS_CAPTURE_GD4='yes'` trước khi chạy E2E. Lệnh cuối mở tạm bản build tại 127.0.0.1 trên cổng 3106, kiểm tra trang khách và xác minh trang bác sĩ bị chặn rồi tắt tiến trình đó.

[Đối chiếu giao diện](docs/THIET_KE.md) · [Kết quả chạy thật](docs/KIEM_TRA_GD9.md) · [Giới hạn](docs/HAN_CHE.md) · [Thông tin còn thiếu](docs/CAN_DIEN.md) · [Trạng thái](docs/TRANG_THAI.md)
