# Dental Clinic · GĐ10A · 21/12/2026

Đã hoàn tất phạm vi tăng bảo mật cục bộ với chi phí dịch vụ bổ sung 0 đồng. Đã áp dụng quyền MySQL mới và khởi chạy lại tác vụ kiểm tra sao lưu trên máy Windows hiện tại. Không thay khóa, không mua dịch vụ, chưa triển khai lên Internet. Chủ dự án sẽ nghiệm thu chung sau.

- [Kết quả GĐ10A](KIEM_TRA_GD10A.md) gồm kiểm tra quyền, chống quá tải, cảnh báo theo vai trò, diễn tập khôi phục và đối chiếu một phần ASVS. Đã đạt 57 kiểm thử tự động cấp mã và 49 kiểm thử trình duyệt.
- [Sổ tay chủ phòng khám, trang 19](../output/pdf/Chu-phong-kham.pdf#page=19) và [hướng dẫn xử lý](SU_CO.md). [Thiết kế](THIET_KE.md) · [Figma đã duyệt](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-524).
- Tiếp tục dùng dữ liệu giả. Còn [giới hạn](HAN_CHE.md) về môi trường vận hành, sao lưu ngoài máy, thiết bị thật và kiểm định độc lập. Chờ làm việc với doanh nghiệp trước khi phát sinh chi phí.

# Dental Clinic · Vươn Tầm Smile · GĐ9

Ngày 21/12/2026. Theo yêu cầu của chủ dự án, đổi tên [kho GitHub](https://github.com/nguyenvansang3902/Dental-Clinic) thành `Dental-Clinic`. README giới thiệu Dental Clinic và hướng dẫn chạy bằng npm. Start.cmd và CAI-DAT.cmd chỉ giữ trên máy phát triển. Đã viết lại lịch sử Git để bỏ đường dẫn cá nhân và cập nhật các mã commit tham chiếu. Giữ nguyên thương hiệu Vươn Tầm Smile và thư mục dự án.

Ngày 20/12/2026. Đã hoàn tất phần bàn giao bản phát triển trên Windows. Người giao việc đã nghiệm thu GĐ1–6 và sẽ nghiệm thu chung các phần còn lại. Chưa gắn thẻ nghiệm thu GĐ7–9, chưa phát hành website. Các mốc trước dưới đây là lịch sử.

- [Hướng dẫn vận hành](../VAN-HANH.md) gồm tổng quan, cài mới, mở hằng ngày, dừng bằng Start.cmd --stop và đăng nhập quản trị. Đã ghi nhận chủ dự án tự xóa tệp dừng riêng. Các thay đổi ở `d3f5d10`, `2e86ac7` và [sổ tay 2 vai trò](../HUONG-DAN.html) tại `a86fa3e`.
- [Kiểm tra GĐ9](KIEM_TRA_GD9.md) gồm cài sạch, kiểm lại trên bản làm việc, ba ngôn ngữ và bản in. [Thiết kế](THIET_KE.md) · [Figma đã duyệt](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-524). GĐ9 không đổi giao diện website.
- [Kế hoạch triển khai](TRIEN_KHAI.md) và [ước tính chi phí](CHI_PHI.md) giả định một máy chủ và kho sao lưu ngoài máy. Chưa mua dịch vụ. Cần thử thiết bị thật, duyệt [các mục còn thiếu](CAN_DIEN.md), hoàn thiện cấu hình sản xuất, kiểm phục hồi độc lập và chốt quyền phát hành. [Giới hạn](HAN_CHE.md).

# Vươn Tầm Smile · GĐ8 đã kiểm tra trên máy

## Cập nhật 20/12/2026

Người giao việc đã nghiệm thu GĐ1–6 và yêu cầu chuyển thẳng sang GĐ8 sau khi sửa GĐ7. Nghiệm thu các phần còn lại khi toàn bộ dự án hoàn tất. Các mốc chờ nghiệm thu riêng dưới đây là lịch sử. Chưa tự duyệt bản dịch, chưa gắn thẻ nghiệm thu GĐ7 hoặc GĐ8, chưa triển khai công khai.

- `431b5cc` và `ac98042` chuyển tiếng Anh sang English (US), cờ Mỹ, giờ 12 tiếng và ngày kiểu Mỹ. Giao diện Anh và Trung dùng Van Thanh Lam. Bản Việt, dữ liệu gốc và thương hiệu giữ nguyên. [Kiểm tra GĐ7](KIEM_TRA_GD7.md) · [Ảnh và thiết kế](THIET_KE.md#đối-chiếu-gđ7) · [Figma đã duyệt](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-524).
- `8480196` và `b1a8776` bổ sung sao lưu mã hóa và khôi phục có đối chiếu trong MySQL cô lập. `c247093` và `ffc712a` bổ sung bảo vệ HTTP, sửa nonce, bản dịch 404, tối ưu phông, ảnh và metadata, kiểm sitemap khi ẩn nội dung.
- [Bằng chứng GĐ8](KIEM_TRA_GD8.md) gồm 51/51 bài Vitest, 48/48 bài Playwright, kiểm mã, bản đóng gói, đổi ngôn ngữ trên cổng 3105 và khôi phục bản sao thứ hai. Lighthouse di động đạt 90–91 điểm hiệu năng và 100 điểm tiếp cận. SEO 69 do chặn lập chỉ mục trên máy thử.
- Còn thiếu nơi lưu ngoài máy và khóa độc lập, phê duyệt dọn sau 30 ngày, đo khi phát hành, xác minh nội dung và thử thiết bị thật. [Giới hạn](HAN_CHE.md) · [Việc cần chốt](CAN_DIEN.md). Tệp Stop.cmd vắng trong thư mục làm việc từ trước lượt này. Chưa thay đổi trạng thái tệp đó.
- GĐ9 tiếp theo gồm hướng dẫn hai vai trò, tài liệu triển khai, dự toán tháng và kiểm cài từ đầu. Chưa thực hiện GĐ9.

## Lịch sử GĐ7

### Điều chỉnh sau phản hồi về chuyển ngôn ngữ · 19/12/2026

- `e3462f6` đã tái hiện giao diện tiếng Việt trên cả /en và /zh khi chưa có nội dung được duyệt. Bật [xem trước cục bộ](../VAN-HANH.md#xem-trước-giao-diện-trên-máy) trên máy này cho bộ câu giao diện chưa biên tập. Không tự duyệt, không đưa bản nháp lưu tại quản trị ra ngoài. Bản đóng gói giữ quy tắc mục 8.
- Đã kiểm chữ hiển thị trên trang chủ, tra lịch, chat, đặt lịch và bảng giá bằng cả hai ngôn ngữ. Điều chỉnh thanh nút tiếng Anh trên điện thoại. [Ảnh thực tế](THIET_KE.md#đối-chiếu-gđ7) · [Bằng chứng](KIEM_TRA_GD7.md). Đạt 48/48 Vitest, 41 bài Playwright trong lượt đầu và 4/4 bài chạy lại sau gián đoạn, kiểm mã và bản đóng gói đạt. GĐ7 vẫn chờ nghiệm thu.

### Lần bàn giao đầu

Ngày 19/12/2026 · Đã nghiệm thu 6/9 giai đoạn. Đã hoàn thành phần phát triển và kiểm thử GĐ7 trên máy. Chờ người giao việc nghiệm thu trước khi bắt đầu GĐ8. Chưa triển khai công khai.

- `acb5b62` và `d04bb80` bổ sung bản nháp tiếng Anh và Trung giản thể cho 437 chuỗi giao diện mỗi ngôn ngữ, quản lý phiên bản, so sánh, duyệt từng mục, lưu người duyệt và xuất CSV. Tạm giới hạn quyền duyệt và xuất cho chủ phòng khám.
- `4b05386` giữ trang khi đổi ngôn ngữ. Khách chỉ thấy bản dịch đã duyệt đúng phiên bản. Nội dung còn thiếu hoặc đã thay đổi dùng tiếng Việt kèm thông báo. Chưa duyệt thay phòng khám bất kỳ bản dịch nào trong kho bấm thử.
- Đạt 47/47 Vitest, 45/45 Playwright, kiểm mã, đóng gói và kiểm bản đóng gói. Vẫn cần người biết tiếng và bác sĩ kiểm nội dung trước khi dùng thực tế. Chưa thử điện thoại vật lý.
- [Cách bấm thử](KIEM_TRA_GD7.md) · [Ảnh đối chiếu](THIET_KE.md#đối-chiếu-gđ7) · [Thuật ngữ](THUAT_NGU.md) · [Hạn chế](HAN_CHE.md)

## Nghiệm thu GĐ6

Ngày 19/12/2026, người giao việc xác nhận nghiệm thu GĐ6 và yêu cầu bắt đầu GĐ7. Đã kiểm tra lại BR-10 trên `af297b4`, đạt 1/1 trong 1,6 phút. Gắn mốc `gd6-xong`. Các ghi chú chờ nghiệm thu bên dưới là lịch sử. GĐ7 tập trung vào tiếng Anh, tiếng Trung giản thể và duyệt bản dịch theo mục 8. Chưa duyệt dữ liệu vận hành, chưa mở công khai.

Ngày 17/12/2026, người giao việc yêu cầu tiến hành GĐ6 nếu đã hoàn thành GĐ5. Đã chạy lại 3/3 bài kiểm thử chat trên mốc `feaf17e`, đạt tiêu chí mục 15. Gắn `gd5-xong` theo điều kiện chuyển giai đoạn này. Chưa có xác nhận duyệt nội dung vận hành thật.

## GĐ6 · Quảng cáo dọc trên Bảng giá

- `3cd637f` và `d39c88d` nâng giới hạn lên 120 MB mỗi tệp, tăng chiều cao áp phích mặc định 12% ở cùng chiều rộng để ảnh dọc có thêm chỗ. Khi khách mở Bảng giá, video tự phát lặp lại, mặc định tắt tiếng. Quản trị viên bấm phát khi muốn xem trước. Đã thử MP4 đúng giới hạn trên kho riêng, tệp vượt 1 byte và cả hai định dạng video trên Chromium. Đã kiểm tra lại 9 chiều rộng, 44/44 Vitest và 44/44 Playwright, kiểm mã và bản đóng gói đều đạt. Xem [cách kiểm tra](KIEM_TRA_GD6.md#bằng-chứng-kiểm-tra) và [ảnh mới](THIET_KE.md#đối-chiếu-gđ6).

- `b177aa2` và `e647ce7` thay minh họa gương bằng một ô chữ nhật dọc. Chủ phòng khám có thể xem trước, đăng, thay hoặc ẩn ảnh và video trong **Dịch vụ và giá**, mục **Quảng cáo Bảng giá**. Tệp đặt tại kho riêng, không thay lược đồ dữ liệu. Xem [hướng dẫn](../VAN-HANH.md#ảnh-và-video-trên-bảng-giá) và [ảnh đối chiếu](THIET_KE.md#đối-chiếu-gđ6).
- Ngày 17/12/2026 đã đạt 44/44 Vitest, 44/44 Playwright, lint, kiểm kiểu, audit, build và kiểm bản đóng gói. Đã kiểm tra ảnh và phát cả video MP4 lẫn WebM trên Chromium. Chưa dùng quảng cáo thật. Kho cục bộ không mở ở bản đóng gói. Chờ chủ phòng khám cung cấp tệp nếu muốn thay hình mặc định và chốt thời hạn lưu tệp cũ trước khi phát hành. GĐ6 chờ nghiệm thu.

## GĐ6 · Điều chỉnh theo phản hồi ngày 17/12/2026

- `8c1b768` bỏ gợi ý lời nhắn trong chat, cẩm nang, đặt lịch và trang dịch vụ. Khách tự viết, nháp có hiệu lực trên cùng trang. Giữ lịch sử và thao tác chủ động chuyển ghi chú. Tên gói gắn riêng vào yêu cầu báo giá. Bảng giá khi chưa có giá công khai dùng minh họa gương nha khoa.
- `f54c57d` đưa [Giới thiệu](http://127.0.0.1:3105/vi/gioi-thieu) lên đầu menu. Hồ sơ bác sĩ vẫn có đường dẫn riêng. [Tin tức](http://127.0.0.1:3105/vi/tin-tuc) gồm Tin y tế và Ưu đãi, dùng quy trình soạn nháp và duyệt của Bài viết. Bài cũ thuộc Kiến thức. Chờ nội dung chính thức từ phòng khám.
- Đạt 44/44 Vitest và 44/44 Playwright. Sau khi chỉnh ảnh trên điện thoại và mở rộng kiểm thử duyệt đăng qua giao diện, chạy lại 2/2 bài danh mục, kiểm mã, build và kiểm tra bản đóng gói đều đạt. [Ảnh đối chiếu](THIET_KE.md#đối-chiếu-gđ6). GĐ6 chờ nghiệm thu, chưa chuyển GĐ7.

## Sửa lỗi mở trang đặt lịch ngày 17/12/2026

- Tái hiện HTTP 500 tại `/vi/dat-lich?chon=1` trên cổng 3105. Máy chủ mở từ trước khi nâng cấp GĐ6 còn giữ Prisma Client cũ, báo `Unknown argument assigned`. Cùng truy vấn chạy được trong tiến trình mới. Đã bổ sung kiểm tra danh sách trường khi nạp lại mã trên máy phát triển và làm mới các kết nối cũ nếu danh sách thay đổi. Không đổi dữ liệu lịch.
- Đã thử lại trên chính máy chủ đang chạy, HTTP 200. Cả 360 và 1280 px chọn sẵn Khám và tư vấn, mở được bước chọn giờ với 14 ngày. Bài kiểm tra hồi quy thất bại trước khi sửa và đạt sau khi sửa. Tổng 44/44 Vitest và 43/43 Playwright đạt, kiểm đồng thời, build và kiểm bản đóng gói đạt. GĐ6 vẫn chờ nghiệm thu.

## GĐ6 · Dịch vụ, giá, hiển thị và nội dung

- `7ec8a46` bổ sung cấu trúc dữ liệu và quyền riêng cho nội dung, lọc ở máy chủ, trang khách và lựa chọn dịch vụ khi đặt lịch. `14cf3d8` thêm giao diện của chủ phòng khám và soạn nháp cho bác sĩ phụ. `e01689b` chặn đường dẫn đã ẩn từ đầu yêu cầu và kiểm BR-10. Phần tự điền của `5d295f7` đã được gỡ trong `8c1b768`. `fd6bfa9` và `d7c99f9` sửa nhãn cũ và thời điểm bật nút đăng xuất.
- Đạt BR-10, 43/43 bài Vitest và 43/43 bài Playwright, kiểm tranh chấp lịch, kiểm mã và bản đóng gói. [Báo cáo và cách bấm thử](KIEM_TRA_GD6.md) · [Ảnh đối chiếu giao diện](THIET_KE.md#đối-chiếu-gđ6) · [Dịch vụ](http://127.0.0.1:3105/vi/dich-vu) · [Bảng giá](http://127.0.0.1:3105/vi/bang-gia) · [Quản trị](http://127.0.0.1:3105/quan-tri).
- Trên máy phát triển giữ 15 dịch vụ chưa duyệt ở trạng thái ẩn. Chưa có giá thật. Chờ xác nhận danh mục, thời lượng, giá, hồ sơ và nội dung theo [danh sách cần điền](CAN_DIEN.md). Dữ liệu thử các bài tự động ở kho riêng. Chưa phát hành.
- Chờ người giao việc nghiệm thu GĐ6. Chưa gắn mốc hoàn tất GĐ6, chưa bắt đầu GĐ7 về dịch và duyệt bản dịch.

## Mốc GĐ5

Ngày 16/12/2026 người giao việc đã nghiệm thu GĐ4 và yêu cầu bắt đầu GĐ5. Mốc `gd4-xong` tại `4ee88d5` có [kết quả kiểm tra](KIEM_TRA_GD4.md). GĐ3 đã nghiệm thu tại `66fb96f`. Giữ nguyên các mốc trước. GĐ5 chỉ dùng dữ liệu giả trên máy, chưa phát hành.

## Chat tư vấn GĐ5

- Mốc `d8e2265` lưu tin, ảnh, ghi chú nội bộ và phân quyền. Mốc `dd12026` làm chat khách, nhờ gọi và nối lại. Mốc `227a7b1` kết nối hộp chat của hai bác sĩ, duyệt mẫu, gắn nhãn và tạo lịch từ hội thoại.
- Mốc `b0c8177` theo góp ý ngày 16/12/2026. Bỏ ô tick trong chat và lời nhắc dùng dữ liệu giả trên website. Khách chủ động bấm gửi, có dòng ngắn giải thích việc lưu tin. Bước cuối của đặt lịch vẫn có một ô xác nhận. Hướng dẫn thử nằm trong README.
- Đạt 40 bài Vitest, 42 bài Playwright, kiểm tra tranh chấp lịch, build và kiểm tra bản đóng gói. [Báo cáo](KIEM_TRA_GD5.md) · [Ảnh và đối chiếu Figma](THIET_KE.md#đối-chiếu-gđ5) · [Trang khách](http://127.0.0.1:3105/vi) · [Hộp chat trong quản trị](http://127.0.0.1:3105/quan-tri).
- Tạm giới hạn phiên khách 7 ngày, ca trực chung 1 giờ. Chờ chủ phòng khám chốt thời gian phản hồi, lưu dữ liệu, thông tin liên hệ, câu trả lời và bản dịch. Chưa nhận thông tin bệnh nhân thật. Đã đạt tiêu chí chuyển GĐ6.

[Cẩm nang](http://127.0.0.1:3105/vi#kien-thuc) · [Thử đặt lịch](http://127.0.0.1:3105/vi/dat-lich) · [Tra mã](http://127.0.0.1:3105/vi/lich-hen) · [Hôm nay](http://127.0.0.1:3105/quan-tri) · [51 ảnh](../XEM-GD4.html) · [Cách thử](../README.md) · [Kết quả](KIEM_TRA_GD4.md) · [Thiết kế](THIET_KE.md#đối-chiếu-gđ4)

## Bản nâng cấp theo góp ý ngày 16/12/2026

- Mốc `1292013` và `bab10b9` cập nhật BR-07. Nhận và sao chép mã ngắn sau khi gửi. **Lịch hẹn của tôi** nhận mã mới hoặc VTS cũ còn hạn để tra cứu trạng thái, giờ và bác sĩ. Mã tự hết hạn đúng 14 ngày từ lúc phòng khám ghi nhận hoàn thành. Giữ lịch sử nội bộ và liên kết riêng để đổi hoặc hủy. Với các trạng thái khác tạm giới hạn tra mã tới 7 ngày sau giờ hẹn. [Xem ảnh và thay đổi](THIET_KE.md#tra-cứu-bằng-mã).

- Mốc `6d200b5` phân biệt lỗi để trống và nhập sai số điện thoại. Xem lại có một ô đồng ý dùng thông tin cho lịch khám. Nút gửi bị khóa tới khi chọn, không đăng ký tin nhắc tự động hay quảng cáo. Nhân viên trực tiếp nhắc lịch. Khách vẫn rút được từng đăng ký cũ qua liên kết riêng. Bỏ câu ưu tiên bản tiếng Việt khỏi giao diện. [Ảnh hai bước](THIET_KE.md#thông-tin-liên-hệ-và-xác-nhận). Tiếp tục chờ duyệt chính sách, thời hạn lưu và các bản dịch trước khi phát hành.

- Mốc `12a9025` giảm năm cụm Chat tư vấn và Đặt lịch xuống một cụm dùng chung. Trên máy tính, khi cuộn qua phần mở đầu, hai nút thu gọn lên thanh trên. Điện thoại dùng thanh dưới. Từ GĐ6 khách tự viết lời nhắn. Đóng rồi mở lại cùng chủ đề trên trang chủ vẫn giữ câu đang viết. Tải lại sẽ xóa nháp.
- Được phép thay đổi lớn bố cục trang chủ và đặt lịch trong GĐ4. Mốc `37ff496`, `6e00594`, `7080eef`. Giữ nhận diện Concept B, làm mới minh họa và hai lối chính. Tám chủ đề mở ngay trên trang. Câu hỏi chỉ chuyển vào ghi chú khi khách chọn. Nội dung chăm sóc cần bác sĩ duyệt. Đã kết nối hộp chat cho cả hai bác sĩ ở GĐ5.
- Chỉ nhận lịch khách theo giờ bác sĩ Văn Thành Lâm, kể cả khi khách cố gửi mã người khác. Giữ lịch cũ, quyền phân công nội bộ và điều kiện ca cần phụ tá. Mốc `68f42e3` chờ tải đúng khoảng ngày trước khi cho kéo lịch.
- Đạt 40 bài kiểm tra mã, 39 bài trình duyệt, 20 yêu cầu đặt đồng thời, kiểm hạn 14 ngày, đóng gói và thử bản đóng gói. [Ảnh và khác biệt](THIET_KE.md#bản-nâng-cấp-gđ4). Đã nghiệm thu.

## Tiến độ GĐ4

1. **Lịch và MySQL.** Mốc `bdafbe9`, `d4ece04`. Kho thử riêng, tài khoản dữ liệu riêng, giữ và nhả chỗ 15 phút, khóa bác sĩ chính, phụ và ghế. Gửi lặp, chuyển trạng thái, mã hóa, liên kết có hạn, kiểm đồng thời. Vẫn giữ đủ 15 dịch vụ ẩn.
2. **Khách.** Mốc `a987db8`. Bốn bước, chọn giờ trong hai tuần, xem tiếp theo tuần. Có quản lý bằng liên kết, tệp .ics, đổi, hủy và cập nhật lựa chọn. Hộp thư Mailpit nội bộ. Không gọi hoặc gửi tin ra ngoài.
3. **Bác sĩ.** Mốc `e9ced3e`. Hôm nay, lịch ngày và tuần, thêm lịch, liên hệ khách, đổi bằng kéo hoặc bàn phím, nhắc tái khám. Chủ chỉnh ca, ghế và khóa giờ. Có âm báo, thông báo khi mở trang và mã tích hợp Web Push. Dịch vụ đẩy bên ngoài đang tắt.
4. **Kiểm thử và sửa.** Mốc `40e73b5`, `2f6fe84`. Vitest 34/34, Playwright 33/33, bài 20 yêu cầu đúng 1 giữ chỗ. Build, kiểm bản build, quyền và dữ liệu đạt. Mở lại cổng 3105 thành công trong 5 phiên Chromium mới.

## Mở và dừng dự án trên Windows

Ngày 16/12/2026 đã bổ sung `Start.cmd` tại thư mục gốc dự án. Nhấp đúp rồi chờ “ĐÃ SẴN SÀNG”. Trình khởi động tự bật Docker Desktop khi cần, chờ MySQL và Mailpit, sau đó chạy máy chủ cục bộ ở nền. Không tự mở trình duyệt hoặc thay dữ liệu.

Đã thử khi máy chủ và MySQL dừng, xác nhận sử dụng lại đúng container. Sau khi cửa sổ đóng, trang chủ, đặt lịch và đăng nhập đều phản hồi. Đã thử bấm lại khi máy chủ đang chạy. Mô phỏng Docker chưa bật bằng kiểm thử tự động, chưa thử khởi động lại toàn bộ Windows hoặc tắt hẳn Docker Desktop trong lần kiểm này. `npm.cmd run check` đạt 37/37 bài. GĐ4 vẫn chờ nghiệm thu.

Ngày 16/12/2026 đã bổ sung `Stop.cmd` (đã bỏ theo quyết định của chủ dự án, hiện dùng `Start.cmd --stop`). Tệp kiểm tra đường dẫn tiến trình Next.js của dự án trên cổng 3105 trước khi dừng website, rồi dừng hai dịch vụ `mysql` và `mailbox` thuộc `vts-gd2`. Giữ nguyên Docker Desktop và dữ liệu MySQL. Thư thử trong Mailpit có thể mất khi dừng.

Đã thử trên cổng 3107 với hai container tạm đóng vai trò hai dịch vụ. Đã kiểm tra dừng, bấm dừng lần nữa, mở lại đúng hai container, tải trang chủ thành công và giữ nguyên chương trình khác chiếm cổng thử. Phiên trên cổng 3105 và hai container đang dùng vẫn chạy. `npm.cmd run check` đạt 39/39 bài.

## Trước khi chuyển tiếp

- GĐ4 đã nghiệm thu. Đã chuyển sang GĐ6 theo điều kiện của người giao việc. Không phát hành công khai.
- Giả định giữ mã, trạng thái và bác sĩ khi đổi. Áp dụng giới hạn 2 giờ và 60 ngày cả với nhân viên. Hai ghế, hai nhân sự và giờ làm đều cho thử nghiệm. Tạm giữ liên kết đến 7 ngày sau buổi hẹn. Chưa dùng thông tin bệnh nhân, chưa chốt vận hành, địa chỉ, số gọi, bản dịch hoặc chính sách. Xem [điều cần chốt](CAN_DIEN.md) và [giới hạn còn lại](HAN_CHE.md).
- Giữ Concept B và Ocean Fresh Healthcare. Dùng khung tham chiếu đã lưu và kiểm trực tiếp trên trình duyệt. Figma MCP vẫn báo giới hạn Starter khi đọc lại khung đặt lịch. Không sửa tệp Figma.

---

# Vươn Tầm Smile · Đã nghiệm thu GĐ3

**15/12/2026 · Người giao việc đã nghiệm thu GĐ2 và yêu cầu bắt đầu GĐ3.** Mốc `gd2-xong` tại `d887e3e`. Phần triển khai và tự kiểm GĐ3 đã xong trên máy phát triển. Ngày 16/12/2026 người giao việc xác nhận nghiệm thu GĐ3 và yêu cầu tiếp tục GĐ4. Mốc `gd3-xong` lưu bản đã duyệt.

[Xem 12 ảnh GĐ3](../XEM-GD3.html) · [Đăng nhập](http://127.0.0.1:3105/quan-tri/dang-nhap) · [Hướng dẫn Windows](../README.md) · [Đối chiếu giao diện](THIET_KE.md#đối-chiếu-gđ3) · [Kết quả thực chạy](KIEM_TRA_GD3.md)

## GĐ3 đã làm

- Tách tài khoản MySQL xác thực khỏi tài khoản đọc mẫu và tài khoản migration. Có kho vts_checks riêng cho kiểm thử tự động. Các thay đổi dữ liệu chỉ bổ sung cấu trúc cần thiết. Không xóa dữ liệu cũ. Không tạo tài khoản chủ hoặc mật khẩu mặc định trên vts_demo.
- Đăng nhập hai bước cho cả hai vai trò, bắt buộc liên kết ứng dụng xác thực. Có mã khôi phục dùng một lần, khóa tạm, quản lý phiên, đổi mật khẩu, quản lý tài khoản bác sĩ phụ và cảnh báo hoạt động. Chủ tạo tài khoản đầu tiên qua `create-owner` hoặc tệp Windows. Không có đăng ký công khai.
- Kiểm quyền phía máy chủ ở cả trang và thao tác quản trị. Phần chủ gồm tài khoản, nhật ký chỉ thêm và xác minh lại thao tác nhạy cảm. Bác sĩ phụ chỉ có quyền nghiệp vụ được giao và bảo mật của mình. Màn Hôm nay vẫn là bản minh họa trong dev, nay phải đăng nhập.
- Kiểm mã nguồn đạt 29/29, Playwright đạt 26/26, không phát hiện lỗi axe serious/critical trong các trạng thái đã quét. Build và kiểm bản build đạt. Không phát hiện lỗ hổng từ npm audit trong lần chạy. Kiểm dữ liệu và quyền ứng dụng đạt. Đã sửa và kiểm lại lỗi tên trường mã khôi phục.
- Figma MCP vẫn giới hạn gói Starter. Không chỉnh tệp đã duyệt. Bốn màn hình mới do mã nguồn dựng theo Concept B và Ocean Fresh Healthcare. Có ảnh ở 360, 768, 1280 px.

## Giới hạn và bước tiếp

- Xem [các mặc định, giới hạn và việc chưa kiểm](HAN_CHE.md), [đối chiếu bảo mật](BAO_MAT_KIEM_TRA.md), [sự cố](SU_CO.md). Chưa kiểm điện thoại thật, lệnh tạo chủ trong môi trường thật, khôi phục dữ liệu hoặc triển khai công khai. Không dùng dữ liệu bệnh nhân.
- Tiếp theo là GĐ4 về đặt lịch hai phía. Các câu hỏi vận hành ở [CAN_DIEN.md](CAN_DIEN.md) vẫn còn hiệu lực.

---

# Vươn Tầm Smile · GĐ2 đã nghiệm thu

**15/12/2026 · Người giao việc đã nghiệm thu GĐ2 và yêu cầu bắt đầu GĐ3.**

[Mở bản xem và 9 ảnh](../XEM-GD2.html) · [Trang chủ](http://127.0.0.1:3105/vi) · [Đặt lịch](http://127.0.0.1:3105/vi/dat-lich) · [Hôm nay](http://127.0.0.1:3105/quan-tri) · [Mở lại trên Windows](../README.md)

## Đã làm tại GĐ2

- Ghi nhận lệnh nghiệm thu GĐ1 gồm thiết kế, ERD, máy trạng thái và lệnh bắt đầu GĐ2. Đã gắn mốc `gd1-xong`. Đã cập nhật [quy tắc](../AGENTS.md) và [đặc tả](../PROMPT_CODEX_NHA_KHOA.md) để dùng Hybrid Development từ GĐ2. Giữ B, Ocean Fresh Healthcare, Vươn Tầm Smile và bác sĩ chính Văn Thành Lâm.
- Đã dựng khung Next.js, TypeScript strict, React, Tailwind CSS, Radix, next-intl, Prisma và Zod. Khởi động Docker Desktop, tạo MySQL riêng `vts_demo` trên 127.0.0.1, áp dụng lược đồ 25 bảng, nạp hai lần không nhân đôi 15 dịch vụ mẫu, kiểm phân công và chỉ mục. Hai ghế, hai nhân sự là giả định cho bản thử. Không có tài khoản thật.
- Đã làm ba màn hình với dữ liệu minh họa. Hộp chat, cuộc gọi và các thao tác vượt phạm vi chưa kết nối nghiệp vụ. Admin chỉ trong dev. Bản dịch chưa duyệt dùng tiếng Việt và ghi chú. Trạng thái kiểm thử tách khỏi điều hướng khách.
- Đã kiểm tra bằng Chromium, tự chỉnh khoảng cách và cắt ảnh, hỗ trợ bàn phím, cờ cạnh chữ, ba đồng ý độc lập, phân biệt xác nhận với đã báo khách. Đã lưu [đối chiếu Figma và khác biệt](THIET_KE.md#đối-chiếu-gđ2). Figma MCP vẫn báo giới hạn Starter, không sửa file đã duyệt.
- [Đầu ra thật](KIEM_TRA_GD2.md) gồm check đạt 4 bài, Playwright 16 bài đạt, sáu lượt thử lại bàn phím đều đạt, axe không phát hiện lỗi serious/critical ở trạng thái đã quét, build và kiểm tra bản build đạt. Đã kiểm Admin trả 404 ở bản build. Chưa kiểm thiết bị và trình đọc màn hình thật. [Giới hạn](HAN_CHE.md) · [Bảo mật](BAO_MAT_KIEM_TRA.md) · [Việc cần chốt](CAN_DIEN.md).

## Bước tiếp theo tại thời điểm giao GĐ2

Ghi nhận nghiệm thu GĐ2, gồm giao diện và các tinh chỉnh đã báo cáo, tại mốc `gd2-xong`. Tiếp theo là GĐ3 gồm đăng nhập, TOTP, phân quyền và nhật ký. Không phát hành công khai.

---

## Hồ sơ tại thời điểm kết thúc GĐ1

**15/12/2026 · Bản 0.4 · Đã duyệt màu Ocean Fresh Healthcare và chọn B. Đã nghiệm thu thiết kế, ERD và máy trạng thái lịch ngày 15/12/2026.**

[Chạy thử trực tiếp trên Figma](https://www.figma.com/proto/OXxbeZMTjqNlSxsVceDUnT/Nha-khoa-%C2%B7-G%C4%901-%C2%B7-Ba-h%C6%B0%E1%BB%9Bng-trang-ch%E1%BB%A7?node-id=33-2158&scaling=min-zoom&content-scaling=fixed&page-id=29%3A362&starting-point-node-id=33%3A2158&show-proto-sidebar=1) · [Mở hồ sơ](../XEM-GD1.html) · [Bấm thử](../BAM-THU-GD1.html) · [Trang chủ Figma](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=17-315) · [Quốc kỳ và ngôn ngữ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=19-315) · [Design System](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-315) · [Chỉ mục 7 bảng, nguồn và checklist](THIET_KE.md)

### GĐ1 đã làm

- Đã đọc toàn bộ hai tệp gốc. Cập nhật AGENTS_NK.md và PROMPT_CODEX_NHA_KHOA.md trong Downloads cùng các bản trong dự án. Bản quy tắc trong dự án có tên AGENTS.md. Đã ghi tên phòng khám Vươn Tầm Smile, bác sĩ chính kiêm chủ phòng khám Văn Thành Lâm, quốc kỳ đi cùng ngôn ngữ, Docker tùy chọn và quyết định chọn hướng B.
- Giai đoạn khảo sát dùng Firecrawl đọc ba trang công khai. Đã lưu [bản 0.1](THIET_KE-v0.1.md) và [ba phương án Ocean Fresh 0.2](THIET_KE-v0.2.md). Phát triển tiếp một hướng B.
- Figma có 35 biến, 14 kiểu chữ, 4 nhóm biến thể, 25 thành phần gốc và 7 bảng ở 360, 768 và 1280 px. Đã xác nhận chỉnh sửa được trong Chrome sau đăng nhập. Ô đã chọn 16:415 hiển thị rõ dấu tích trắng ở tỷ lệ 100%. Chưa thay đổi quyền chia sẻ.
- Đã thêm trang 03 / Bấm thử · Vươn Tầm Smile (29:362) từ bản sao. Giữ nguyên các trang 01 và 02. Đã bấm thử trong Present cả 5 điểm bắt đầu gồm Trang chủ kèm bộ chọn quốc kỳ, Đặt lịch, Chat khách, Hộp chat bác sĩ và Hôm nay. Có 21 khung ở 360 px. [Bảng kết quả và mã khung](THIET_KE.md) ghi từng đường kiểm. Có thể phải cuộn lại khi chuyển sang khung mới.
- Đã thu gọn thanh công cụ của bản xem thử tại máy vào **Tùy chọn xem**, tách phần khách và bác sĩ. Các trường hợp đặc biệt nằm trong mục **Xem các tình huống khác**. Giữ nguyên 105 mẫu, menu phòng khám và tệp Figma. Kiểm tra cửa sổ rộng 360, 375, 768, 1024, 1280, 1465 px, kể cả khi thanh cuộn dọc chiếm chỗ. Không phát hiện tràn ngang.
- Đã thử chuyển khung trên máy cho đặt lịch, chat khách, xác nhận và báo khách, lập yêu cầu từ hộp chat, ba ngôn ngữ và các lựa chọn đồng ý độc lập. Kiểm tra này áp dụng cho bản minh họa. Không có tài khoản thử hay dữ liệu bệnh nhân thật.
- Đã chuẩn bị [sơ đồ trang và luồng](LUONG.md), [ERD](ERD.md), [máy trạng thái lịch](TRANG_THAI_LICH.md), [câu hỏi](CAN_DIEN.md) và [nội dung cần hỏi pháp lý](PHAP_LY_CAN_HOI.md). Hồ sơ xem nhanh có năm sơ đồ.

### Phần Figma còn mở sau GĐ1

1. Công cụ Figma MCP vẫn giới hạn lượt trên gói Starter, seat View. Đã thử use_figma và get_metadata, kiểm lại get_metadata sau khi tạo prototype, cùng nhận thông báo “You've reached the Figma MCP tool call limit on the Starter plan.” Không có giờ đặt lại hạn mức trong thông báo. Biên tập và Present trong Chrome sử dụng được. Không nâng gói hay thay quyền. Chưa liên kết toàn bộ lớp trên các bảng nhập với thành phần gốc hoặc đối chiếu từng lớp. Chỉ thực hiện chuyển đổi khi giữ được thiết kế và vùng chạm, ưu tiên trên bản sao.
2. Người giao việc xác nhận nghiệm thu GĐ1 và ra lệnh bắt đầu GĐ2. Mốc Git `gd1-xong`. Việc nối các lớp Figma còn lại không ảnh hưởng đến cơ chế Hybrid Development.

### Giả định và giới hạn tại GĐ1

- Dùng cờ Vương quốc Anh cho English. Bản tiếng Anh và Trung giản thể vẫn là mẫu DRAFT. Còn thiếu ảnh, nhận diện chính thức, giờ, giá, hồ sơ pháp lý, nội dung y khoa và bản dịch đã duyệt.
- Giả định đang đợi quyết định gồm hỏi ẩn danh, giữ trạng thái khi đổi giờ, giữ cả hai người qua dọn ghế, vắng hoặc kết thúc sớm, tiếp nhận tại chỗ dưới hai giờ. Chi tiết ở [danh sách cần chốt](CAN_DIEN.md).
- Đã kiểm tra phiên bản Node v24.21.0 và Docker CLI 29.9.2. Không khởi động Docker, không thay cấu hình. Chưa thấy MySQL trong PATH hoặc tên dịch vụ Windows. GĐ1 chỉ gồm thiết kế và tài liệu. Chưa chạy check, build, E2E ứng dụng, axe, kiểm đồng thời, sao lưu hay khôi phục. Chưa phát hành.
