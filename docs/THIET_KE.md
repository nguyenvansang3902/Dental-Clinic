# Vươn Tầm Smile · Thiết kế và đối chiếu giao diện

## Đối chiếu GĐ7

20/12/2026 · Dùng cờ Hoa Kỳ từ [flag-icons](https://github.com/lipis/flag-icons/blob/main/flags/4x3/us.svg) theo [giấy phép MIT](LICENSE-flag-icons.txt), hiển thị English (US), giữ tên Van Thanh Lam liền dòng ở phần đầu. Mở rộng nút chọn giờ cho AM/PM. Ảnh dưới đã chụp lại từ cổng 3105. Giữ nguyên bản Figma lịch sử.

Cập nhật theo phản hồi ngày 19/12/2026. Kiểm lại toàn bộ giao diện trang chủ trên máy phát triển bằng bộ câu tiếng Anh và Trung giản thể. Ở 360 px, chữ Call bị xuống dòng. Thu gọn Chat with us thành Chat trên thanh hẹp và giữ nguyên vùng bấm. Tiêu đề hiển thị hai dòng ở 360, 390, 640, 768, 1024 và 1280 px. Không đổi bố cục hoặc luồng đặt lịch.

| Xem trước | 360 px | 768 px | 1280 px |
|---|---|---|---|
| English (US) | [Điện thoại](gd7/home-en-360.png) | [Máy tính bảng](gd7/home-en-768.png) | [Máy tính](gd7/home-en-1280.png) |
| 简体中文 | [Điện thoại](gd7/home-zh-360.png) | [Máy tính bảng](gd7/home-zh-768.png) | [Máy tính](gd7/home-zh-1280.png) |

Tiếp tục Concept B và Ocean Fresh Healthcare. Dùng lại kiểu chữ, quốc kỳ, điều hướng của [khung GĐ1](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-524) và trang quản trị GĐ6. Màn hình duyệt được phát triển trong mã nguồn, không sửa Figma. Nền xanh băng đánh dấu bản gốc chỉ đọc, nền trắng dành cho ô dịch. Hai cột xếp dọc trên điện thoại. Thông báo cập nhật bản dịch dùng chữ nhỏ hơn nội dung chính, tự cân bằng dòng. Chữ Trung dùng Noto Sans SC và khoảng cách ký tự tự nhiên ở tiêu đề.

| Cảnh kiểm tra | 360 px | 768 px | 1280 px |
|---|---|---|---|
| Đối chiếu bản dịch | [Điện thoại](gd7/duyet-360.png) | [Máy tính bảng](gd7/duyet-768.png) | [Máy tính](gd7/duyet-1280.png) |
| Một tiêu đề đã duyệt trong kho thử | [Điện thoại](gd7/trung-360.png) | [Máy tính bảng](gd7/trung-768.png) | [Máy tính](gd7/trung-1280.png) |

Chromium ở 360, 640, 768, 1024 và 1280 px không tràn ngang trong hai cảnh trên. axe không phát hiện lỗi mức serious hoặc critical ở ba kích thước có ảnh. Chưa thử điện thoại vật lý. [Cách kiểm tra](KIEM_TRA_GD7.md).

## Đối chiếu GĐ6

Tiếp tục Concept B và Ocean Fresh Healthcare, dùng các khung GĐ1 bên dưới làm tham chiếu. Không sửa Figma. Trang dịch vụ và bảng giá dùng tiêu đề trên nền xanh băng, đường cong mảnh và cùng một cụm chat, đặt lịch. Điện thoại giữ thanh Gọi, Chat, Đặt lịch ở đáy. Khách nhìn thấy gói đã chọn trong phần hẹn gọi lại khi bấm **Nhận báo giá**. Tên gói đi kèm yêu cầu gọi, tách khỏi nội dung khách viết. Thông tin phòng khám đã duyệt nằm trong mục thu gọn. Đổi chủ đề cẩm nang không tác động tới lời nhắn.

Menu mới bắt đầu bằng Giới thiệu, giữ hồ sơ bác sĩ ở bên trong. Tin tức chia Tin y tế và Ưu đãi. Theo yêu cầu mới, bỏ minh họa gương và viền lệch ở Bảng giá. Một ô quảng cáo có cạnh thẳng, góc 6 px nằm ở cột phải khi đủ rộng. Trước lần đăng đầu tiên, hình răng và nước của dự án được dàn thành áp phích dọc 5:7 có tên phòng khám. Khi đăng, tệp của phòng khám hiện trọn vẹn, giữ tỷ lệ gốc và không bị chèn logo lên trên. Chiều cao tối đa của ảnh và video là 80% chiều cao màn hình, tối đa 640 px ở cỡ chữ mặc định. Khi khách mở Bảng giá, video tự phát trong trang, lặp lại và mặc định tắt tiếng. Khách có thể bật tiếng hoặc tạm dừng bằng các nút của trình phát. Bản xem trước của quản trị viên chờ bấm phát.

Ở 360 px, phần chi phí được đọc trước quảng cáo. Khi có danh sách giá, giữ cả tìm kiếm và giá phía trên hình ở màn hình hẹp hơn 960 px. Đã kiểm tra trên Chromium với các độ rộng 360, 414, 640, 767, 768, 960, 1140, 1280 và 1707 px. Không thấy tràn ngang. axe không phát hiện lỗi nghiêm trọng hoặc tới hạn ở 360, 768 và 1280 px. Chưa thử trên thiết bị vật lý. Ảnh cũ trong tài liệu là tư liệu theo từng mốc.

Màn hình của chủ phòng khám dùng hàng có đường kẻ nhẹ, sửa ngay tại vị trí đã chọn. Trước khi ghi, hai cột hiện thông tin cũ và mới, xếp dọc trên điện thoại. Công tắc có biểu tượng mắt, nhãn chữ và trạng thái cho trình đọc màn hình. Trên điện thoại, đã giảm khoảng trống giữa đầu trang và thanh tìm để nhìn thấy khoảng giá trước thanh cố định.

| Màn hình | 360 px | 768 px | 1280 px |
| --- | --- | --- | --- |
| Khung quảng cáo dọc trên Bảng giá | [360](gd6/quang-cao-360.png) | [768](gd6/quang-cao-768.png) | [1280](gd6/quang-cao-1280.png) |
| Khung chat | [360](gd6/chat-trong-360.png) | [768](gd6/chat-trong-768.png) | [1280](gd6/chat-trong-1280.png) |
| Giới thiệu | [360](gd6/gioi-thieu-360.png) | [768](gd6/gioi-thieu-768.png) | [1280](gd6/gioi-thieu-1280.png) |
| Tin tức | [360](gd6/tin-tuc-360.png) | [768](gd6/tin-tuc-768.png) | [1280](gd6/tin-tuc-1280.png) |
| Bảng giá có dữ liệu giả | [Xem](gd6/bang-gia-360.png) | [Xem](gd6/bang-gia-768.png) | [Xem](gd6/bang-gia-1280.png) |
| Đối chiếu giá trước khi lưu | [Xem](gd6/duyet-gia-360.png) | [Xem](gd6/duyet-gia-768.png) | [Xem](gd6/duyet-gia-1280.png) |
| Bật tắt trang và từng phần | [Xem](gd6/hien-thi-360.png) | [Xem](gd6/hien-thi-768.png) | [Xem](gd6/hien-thi-1280.png) |
| Chưa công bố giá trên máy phát triển | [Xem](gd6/chua-cong-bo-360.png) | | [Xem](gd6/chua-cong-bo-1280.png) |

Đã kiểm thêm 680 và 1030 px, thao tác Enter mở yêu cầu báo giá, Escape đóng hộp thoại. axe không báo lỗi nghiêm trọng hoặc tới hạn trên bảng giá ở cả ba đường dẫn ngôn ngữ, khi xem trước giá và khi bật tắt trang. Bản dịch chính thức chờ GĐ7. Chưa kiểm thủ công bằng trình đọc màn hình và thiết bị thật. Ảnh có hậu tố ngẫu nhiên để phân biệt dữ liệu thử qua nhiều lần chạy. [Chi tiết kiểm tra](KIEM_TRA_GD6.md).

## Đối chiếu GĐ5

Dùng [Chat khách](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=21-315) và [Hộp chat bác sĩ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=23-315) đã duyệt làm tham chiếu. Giữ Concept B, Ocean Fresh Healthcare, biểu tượng răng và Be Vietnam Pro. Các thay đổi dưới đây được làm trong mã nguồn, không sửa file Figma.

| Tình huống | Điện thoại | Máy tính bảng | Máy tính |
|---|---|---|---|
| Trong ca điều trị | [360](gd5/khach-360.png) | [768](gd5/khach-768.png) | [1280](gd5/khach-1280.png) |
| Đang trao đổi | [360](gd5/trao-doi-360.png) | [768](gd5/trao-doi-768.png) | [1280](gd5/trao-doi-1280.png) |
| Bác sĩ nhận hẹn gọi | [360](gd5/hop-360.png) | [768](gd5/hop-768.png) | [1280](gd5/hop-1280.png) |
| Sẵn sàng gửi ngoài giờ | [360](gd5/khach-sau-360.png) | | [1280](gd5/khach-sau.png) |
| Đặt lịch sau khi bỏ dải thử nghiệm | [360](gd5/dat-lich-360.png) | | [1280](gd5/dat-lich-1280.png) |

- Máy tính mở khung chat bên phải. Trên điện thoại, chat dùng trọn màn hình và ưu tiên vùng soạn tin. Biểu tượng răng nằm trong bóng thoại, sóng nước chỉ xuất hiện trước khi trò chuyện. Trạng thái ca có cả nhãn chữ.
- Theo góp ý ngày 16/12, bỏ ô tick trong chat, dải “Bản mẫu”, nút tự điền và câu nhắc nhập dữ liệu giả. Khách có thể gửi ngay sau khi soạn. Tin đầu có một dòng về mục đích lưu tin. Ghi chú chỉ chuyển sang yêu cầu đặt lịch qua thao tác riêng. Giữ ô xác nhận cuối bước đặt lịch và cảnh báo chuyên môn.
- Hộp chat thu về một cột trên điện thoại và máy tính bảng hẹp. Bác sĩ có thể gắn nhãn, soạn tin, xem lại ghi chú, nhận yêu cầu gọi lại và tạo lịch. Hai vùng soạn công khai và nội bộ giữ riêng nháp. Mẫu trả lời có quốc kỳ và tên ngôn ngữ.
- [Kiểm tra trình duyệt và giới hạn](KIEM_TRA_GD5.md). Chờ nghiệm thu GĐ5 và phê duyệt nội dung vận hành.

[Ảnh GĐ4](../XEM-GD4.html) · [Truy cập quản trị GĐ3](../XEM-GD3.html) · [Ba màn hình GĐ2](../XEM-GD2.html) · [Kết quả kiểm thử](KIEM_TRA_GD2.md) · [Đối chiếu GĐ2](#đối-chiếu-gđ2)

**15/12/2026 · Bản 0.4 đã duyệt.** Đã duyệt bảng màu Ocean Fresh Healthcare và chọn B · Human-centered Boutique. Bác sĩ **Văn Thành Lâm** là bác sĩ chính kiêm chủ phòng khám. Đã nghiệm thu GĐ1 gồm thiết kế, ERD và máy trạng thái lịch.

[Mở bản bấm thử trên máy](../BAM-THU-GD1.html) · [Design System](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-315) · [Bộ thành phần](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-316) · [Những việc cần chốt](CAN_DIEN.md)

## Bấm thử ngay trong Figma

[Mở Trang chủ trong Present](https://www.figma.com/proto/OXxbeZMTjqNlSxsVceDUnT/Nha-khoa-%C2%B7-G%C4%901-%C2%B7-Ba-h%C6%B0%E1%BB%9Bng-trang-ch%E1%BB%A7?node-id=33-2158&scaling=min-zoom&content-scaling=fixed&page-id=29%3A362&starting-point-node-id=33%3A2158&show-proto-sidebar=1) · [Xem các khung trên trang 03](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=33-2158)

Trong trình phát, chọn mục ở cột **Flows** hoặc mở một trong các liên kết sau. Cuộn dọc để tìm nút ở phần dưới của khung. Khi chuyển sang một khung mới, Figma có thể đưa về đầu màn hình, kể cả khi đã bỏ chọn Reset scroll position. Dùng Restart để thử lại từ đầu.

| Điểm vào | Thao tác đã bấm trong Present | Kết quả quan sát |
|---|---|---|
| [Trang chủ](https://www.figma.com/proto/OXxbeZMTjqNlSxsVceDUnT/Nha-khoa-%C2%B7-G%C4%901-%C2%B7-Ba-h%C6%B0%E1%BB%9Bng-trang-ch%E1%BB%A7?node-id=33-2158&scaling=min-zoom&content-scaling=fixed&page-id=29%3A362&starting-point-node-id=33%3A2158&show-proto-sidebar=1) | Cuộn thử để thấy thanh thao tác ở đáy. Bấm cờ VI, chọn English, dùng cờ EN để chuyển sang 简体中文 rồi trở về Tiếng Việt. Chọn Chat hoặc Đặt lịch. | Cờ đi kèm tên. Hai bản dịch có nhãn DRAFT. Chat và Đặt lịch mở luồng tiếng Việt. |
| [Đặt lịch](https://www.figma.com/proto/OXxbeZMTjqNlSxsVceDUnT/Nha-khoa-%C2%B7-G%C4%901-%C2%B7-Ba-h%C6%B0%E1%BB%9Bng-trang-ch%E1%BB%A7?node-id=29-366&scaling=min-zoom&content-scaling=fixed&page-id=29%3A362&starting-point-node-id=29%3A366&show-proto-sidebar=1) | Chọn Tôi chưa rõ, cần khám → 09:00 → Xem lại. Thử gửi khi chưa đồng ý, chọn ô bắt buộc rồi gửi lại. | Thiếu đồng ý sẽ có lời nhắc. Khi đủ điều kiện, mã mẫu VTS–M01 ở trạng thái chờ xác nhận. Hai ô nhận tin vẫn trống. |
| [Chat khách](https://www.figma.com/proto/OXxbeZMTjqNlSxsVceDUnT/Nha-khoa-%C2%B7-G%C4%901-%C2%B7-Ba-h%C6%B0%E1%BB%9Bng-trang-ch%E1%BB%A7?node-id=33-1059&scaling=min-zoom&content-scaling=fixed&page-id=29%3A362&starting-point-node-id=33%3A1059&show-proto-sidebar=1) | Bấm mũi tên gửi câu hỏi mẫu, chờ 2,2 giây rồi bấm Đặt lịch ngay dưới phản hồi. | Hiện Đã gửi, sau đó hiện phản hồi mẫu và chuyển được tới bước chọn nhu cầu. Thời gian chuyển cảnh chỉ dùng trong bản thử. |
| [Hộp chat bác sĩ](https://www.figma.com/proto/OXxbeZMTjqNlSxsVceDUnT/Nha-khoa-%C2%B7-G%C4%901-%C2%B7-Ba-h%C6%B0%E1%BB%9Bng-trang-ch%E1%BB%A7?node-id=33-1317&scaling=min-zoom&content-scaling=fixed&page-id=29%3A362&starting-point-node-id=33%3A1317&show-proto-sidebar=1) | Chọn Tạo lịch từ chat. Thử bấm Tạo yêu cầu khi chưa có đồng ý, rồi ghi nhận đồng ý và bấm lại. | Lần đầu chưa chuyển màn hình. Lần sau thấy VTS–M02, 10:30, chờ xác nhận và chưa báo khách. |
| [Hôm nay](https://www.figma.com/proto/OXxbeZMTjqNlSxsVceDUnT/Nha-khoa-%C2%B7-G%C4%901-%C2%B7-Ba-h%C6%B0%E1%BB%9Bng-trang-ch%E1%BB%A7?node-id=33-1658&scaling=min-zoom&content-scaling=fixed&page-id=29%3A362&starting-point-node-id=33%3A1658&show-proto-sidebar=1) | Bấm Xác nhận → Đã báo khách → Mở hộp chat. | Sau khi xác nhận vẫn còn việc báo khách. Chỉ sau thao tác thứ hai mới hiện đã báo. Hộp chat mở đúng hội thoại mẫu. |

Thiết kế chi tiết trên các trang 01 và 02 giữ nguyên. Trang **03 / Bấm thử · Vươn Tầm Smile** (29:362) dùng 21 khung sao chép ở chiều rộng 360 px, có năm điểm bắt đầu. Trang chủ dùng khung xem 360 × 640, vùng cuộn cao 563 px và thanh thao tác cao 77 px. Cả năm đường chính đã được kiểm tra trong Present trên Chrome. Bản thử chỉ chuyển giữa khung dữ liệu giả. Các hành động ngoài đường minh họa như gọi điện, tải tệp và gửi tin ra ngoài chưa hoạt động.

| Nhóm | Mã khung theo thứ tự kiểm tra |
|---|---|
| Trang chủ và ngôn ngữ | 33:2158 → 33:2425 → 33:2491 (English) hoặc 33:2553 (简体中文) |
| Đặt lịch | 29:366 → 29:472 → 29:587 → 29:717 → 29:826 → 29:937. Nhánh thiếu đồng ý đi từ 29:717 qua 33:2046 rồi về 29:826 |
| Chat khách | 33:1059 → 33:1142 → 33:1225 → 29:366 |
| Hộp chat bác sĩ | 33:1317 → 33:1400 → 33:1488 → 33:1583 |
| Hôm nay | 33:1658 → 33:1783 → 33:1912 → 33:1317 |

**Phạm vi kiểm tra.** Bảng thiết kế tĩnh có đủ ba kích thước. Bản tương tác trên Figma tập trung vào điện thoại. Bản tại máy cho phép thử thêm ở 768 và 1280 px, bật tắt từng lựa chọn nhận tin và xem các nhánh phụ. Các lịch của khách và bác sĩ là hai ví dụ độc lập.

## Xem các màn hình trong Figma

Mỗi bảng đặt ba cỡ 360, 768 và 1280 px cạnh nhau, theo thứ tự từ trái sang phải. Đọc theo chiều dọc để xem từng bước ở cùng một kích thước. Trên Figma, chọn bảng rồi nhấn Shift + 2 để đưa bảng vào tầm nhìn.

| Bảng Figma | Nội dung | Mã khung | Số mẫu |
|---|---|---|---:|
| [01 · Trang chủ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=17-315) | Nhu cầu, dịch vụ, bác sĩ, câu hỏi, liên hệ và hai lối đặt lịch, chat | 17:315 | 3 |
| [02 · Đặt lịch](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=18-315) | Nhu cầu, giờ, thông tin, xem lại trước và sau khi đồng ý, biên nhận chờ | 18:315 | 18 |
| [03 · Chat khách](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=21-315) | Đang trực, đã gửi, phản hồi mẫu, trong ca điều trị, ngoài giờ | 21:315 | 15 |
| [04 · Hôm nay](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=22-315) | Chờ duyệt, đã xác nhận, đã báo khách, lịch rỗng, đổi trạng thái trực | 22:315 | 15 |
| [05 · Ngôn ngữ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=19-315) | Chọn ngôn ngữ kèm cờ và hai mẫu đầu trang English, 简体中文 | 19:315 | 9 |
| [06 · Ngoại lệ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=20-315) | Đang tải, hết chỗ, lỗi thông tin, người giám hộ, thiếu đồng ý | 20:315 | 15 |
| [07 · Hộp chat bác sĩ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=23-315) | Hội thoại, lập lịch trước và sau khi có đồng ý, đã tạo yêu cầu, đóng hội thoại | 23:315 | 15 |

**Đối chiếu thư viện.** 7 bảng gồm 90 mẫu nhập dưới dạng lớp chỉnh sửa được. Đã kiểm trực quan cặp nút Đặt lịch và Chat tư vấn, ba cờ có nhãn, chữ và dấu chọn trong Present. Các lớp nhập dạng Link, Container, Text vẫn là lớp riêng. Chưa thay toàn bộ bằng bản liên kết với thành phần gốc. Ví dụ, ô chọn gốc có vùng 44 × 44 px, còn mẫu đồng ý đặt lịch dùng cả hàng nhãn làm vùng bấm. Việc thay cơ học có thể thay đổi bố cục và vùng chạm. Giữ nguyên các trang nguồn theo yêu cầu. Chưa kiểm toàn bộ liên kết biến và kiểu chữ trên từng lớp.

## Bấm thử trên máy ở ba kích thước

1. Bấm cờ trên đầu trang để đổi ngôn ngữ. Bản xem thử tự chọn kích thước theo cửa sổ. Mở **Tùy chọn xem** nếu muốn chuyển giữa điện thoại (360 px), máy tính bảng (768 px) và máy tính (1280 px).
2. Chọn **Đặt lịch → Tôi chưa rõ, cần khám → 09:00 → Xem lại**. Thử gửi khi thiếu đồng ý rồi chọn ô bắt buộc và gửi lại. Hai ô nhắc lịch và khuyến mãi độc lập, có thể bỏ trống. Kết quả là phòng khám đã nhận yêu cầu và sẽ xác nhận. Biên nhận nằm sau bước bốn.
3. Bấm **Chat tư vấn**, gửi câu mẫu, xem phản hồi mẫu rồi chuyển sang đặt lịch. Trong **Tùy chọn xem**, ở mục **Dành cho bác sĩ**, mở **Hộp chat → Tạo lịch từ chat**, ghi nhận đồng ý rồi tạo yêu cầu chờ. Ở **Lịch hôm nay**, xác nhận rồi đánh dấu đã báo khách. Hai thao tác này độc lập.

Để xem khi bác sĩ đang điều trị, ngoài giờ, đang tìm chỗ, hết chỗ, sai thông tin hoặc chưa có lịch, mở **Tùy chọn xem → Xem các tình huống khác**. Các lối tắt này chỉ dùng trong bản xem thử tại máy. Khách thấy tình trạng tương ứng khi đặt lịch hoặc chat. Bản mẫu dùng dữ liệu giả, không nhập, lưu, gửi tin hay giữ chỗ thật. Các khung mô phỏng độc lập, chưa đồng bộ dữ liệu giữa hai vai trò.

## Bố cục của hướng B

Khách mới bắt đầu bằng câu hỏi “Bạn lo điều gì trước khi khám?”. Khung ảnh lệch viền Aqua tạo dấu hiệu nhận diện. Tên bác sĩ đặt ở phần giới thiệu chuyên môn. Giá, giờ làm, ảnh và thông tin chưa có căn cứ được đánh dấu chờ điền. Phần Hôm nay ưu tiên thứ tự giờ hẹn, việc cần xử lý và thông báo lại cho khách.

Hai ảnh dưới đây là bản xem trước từ bố cục nguồn dùng để nhập Figma. Bấm ảnh để xem ở kích thước gốc.

![Trang chủ điện thoại 360 px](figma/B-360.png)

![Trang chủ máy tính 1280 px](figma/B-1280.png)

## Hệ thống thiết kế

Trang [02 / Vươn Tầm Smile · B](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=15-365) chứa bảng quy chuẩn 16:315 và bộ thành phần 16:316. Có 35 biến gồm 10 giá trị màu, 10 tham chiếu theo mục đích, 13 khoảng cách và 2 bán kính. Tỷ lệ dưới đây tính theo độ chói tương đối sRGB của từng cặp màu đặc, làm tròn đến hai chữ số.

| Vai trò | Màu | Cách dùng và độ tương phản |
|---|---|---|
| Aqua Blue | #20B8D0 | Chủ đạo, khung ảnh và đường nhấn. Chữ #12232E trên Aqua đạt 6,76∶1 |
| Ocean Blue | #009FC4 | Bổ trợ cho họa tiết và biểu tượng trang trí. Dùng Deep Cyan cho nhãn hoặc biên điều khiển cần tương phản |
| Surface và Ice | #FFFFFF, #EAF8FC | Nền trắng cho nội dung, nền xanh băng phân khu |
| Deep Cyan | #00758B | Chữ trắng trên nền nút Đặt lịch đạt 5,36∶1. Chat dùng chữ và viền Deep Cyan trên trắng. Chữ Deep Cyan trên Ice đạt 4,93∶1 |
| Chữ chính và phụ | #12232E, #4A606C | Trên trắng đạt 16,08∶1 và 6,60∶1. Trên Ice đạt 14,81∶1 và 6,08∶1 |
| Thành công, chờ, lỗi | #18794E, #8A5A00, #B3261E | Trên trắng đạt 5,41∶1, 5,93∶1 và 6,54∶1. Mỗi trạng thái kèm lời giải thích hoặc nhãn |

- Có 14 kiểu chữ. Dùng Be Vietnam Pro cho tiếng Việt và tiếng Anh, Noto Sans SC cho tiếng Trung giản thể. Nội dung 16/24, nút 17/24, nhãn cơ sở 14/20. Tiêu đề đầu trang mẫu lần lượt 35, 39 và 56 px. Cho phép xuống dòng và tăng chiều cao.
- Lưới 8 px với bước phụ 4 px. Các khoảng là 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72 và 80 px. Bo 12 px cho điều khiển, 16 px cho khối. Biểu tượng nét 20–24 px. Mặc định không đổ bóng. Chuyển cảnh dự kiến 180 ms, về 0 khi giảm chuyển động.
- Auto Layout và bốn nhóm biến thể gồm [nút chính, phụ với mặc định, focus và vô hiệu](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-375), [ô nhập với bốn trạng thái](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-384), [ba ngôn ngữ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-412) và [đồng ý hoặc bỏ chọn](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-418). Các mẫu riêng gồm Đặt lịch, Chat tư vấn, nhận diện và sáu biểu tượng thao tác. Tổng cộng 25 thành phần gốc.
- Cờ SVG 24 × 18 đi cùng tên ngôn ngữ. Dùng Việt Nam cho Tiếng Việt, Hoa Kỳ cho English (US) và Trung Quốc cho 简体中文. Đây là quy ước giao diện, không suy ra quốc tịch của khách. Khi thu gọn dùng VI, EN, 中文 cạnh cờ. Trình đọc màn hình đọc tên ngôn ngữ và trạng thái, bỏ qua hình cờ trang trí. Bản dịch chưa duyệt mang nhãn DRAFT, nội dung thiếu dùng tiếng Việt.

| Khung | Lề mỗi bên | Quy tắc trình bày |
|---|---:|---|
| 360 px | 16 px | Một cột, menu thu gọn, cờ cạnh mã ngắn, chừa chỗ cho thanh Gọi, Chat, Đặt lịch ở đáy trang khách |
| 768 px | 32 px | Tách ảnh và lời mở đầu, giữ menu thu gọn, dùng tên ngôn ngữ đầy đủ, cho phép khối phụ xuống dòng |
| 1280 px | 64 px | Hiện điều hướng ngang, hai cột ở đầu trang và phần đặt lịch, phân tách thao tác bác sĩ với thông tin hỗ trợ |

## Kiểm tra và việc còn lại

- [x] Đã chọn B và duyệt màu tại mốc 0.2. Đã đồng bộ hai đặc tả, tên phòng khám, chủ phòng khám, quốc kỳ và ghi nhận Docker tùy chọn. Bản 0.4 đã duyệt.
- [x] Đã kiểm 54 lớp chữ trên bảng quy chuẩn, có kiểu chữ và không phát hiện tràn. Đã kiểm bố cục nguồn ba ngôn ngữ gồm câu dài và chữ Trung. Bản bấm thử có 35 trạng thái ở mỗi cỡ, gồm một số bước phụ ngoài các bảng Figma. Không phát hiện tràn ngang trong khung hay vùng bấm liên kết và nhãn dưới 44 × 44 px trong các mẫu đã kiểm.
- [x] Xác định thứ tự focus dự kiến từ đầu trang đến bộ chọn ngôn ngữ, điều hướng, nội dung và hành động theo thứ tự đọc. Trong biểu mẫu đi từ tiêu đề bước đến trường, trợ giúp, đồng ý và nút tiếp tục. Khi lỗi, đưa focus tới lỗi đầu tiên. Đóng menu trả focus về nút mở. Chat đi từ danh sách tới hội thoại, ô soạn và gửi. Vòng focus tối trên nền sáng có khoảng đệm để tách khỏi nền nút.
- [x] Đã kiểm [ô đã chọn](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-415) ở tỷ lệ 100% trong Chrome. Biến thể Chọn = Có có dấu tích trắng trên nền Deep Cyan và kích thước 44 × 44 px. Giữ nguyên thành phần gốc.
- [x] Nối nguyên mẫu trên trang 03 và kiểm trong Present theo bảng phía trên. Có kiểm nhánh lỗi, đường từ chat tới đặt lịch và từ Hôm nay đến hộp chat.
- [ ] Chưa liên kết toàn bộ các khung nhập với thành phần gốc. Đây là phần kỹ thuật còn mở. Không sửa các trang đã duyệt.
- [x] Đã duyệt thiết kế cuối, [luồng](LUONG.md), [ERD](ERD.md), [máy trạng thái](TRANG_THAI_LICH.md). Tiếp tục theo dõi các quyết định còn mở và [nội dung cần hỏi chuyên môn](PHAP_LY_CAN_HOI.md).
- [x] Đã đối chiếu ảnh GĐ2, thử bàn phím và chạy axe trong phạm vi ghi bên dưới.
- [ ] Chưa thử trình đọc màn hình và thiết bị thật.

## Nguồn và lịch sử

[Hồ sơ 0.2](THIET_KE-v0.2.md) lưu đánh giá ba hướng và ảnh Figma trước khi chọn. Ảnh bàn chải của [The Humble Co.](https://unsplash.com/photos/blue-and-white-toothbrush-in-clear-glass-jar-cADflhZzgyo) theo [giấy phép Unsplash](https://unsplash.com/license) chỉ dùng minh họa. Biểu tượng răng tạm chờ nhận diện thật. Cờ lấy từ [flag-icons](https://github.com/lipis/flag-icons) theo [MIT](LICENSE-flag-icons.txt). Giấy phép phông chữ đi kèm cho [Be Vietnam Pro](LICENSE-BeVietnamPro.txt) và [Noto Sans SC](LICENSE-NotoSansSC.txt).

## Tham khảo luồng từ mốc v0.1

Ngày 15/12/2026, Firecrawl đọc phần điều hướng, tiêu đề và nút của ba trang công khai, bật lọc dữ liệu cá nhân. Cả ba trả HTTP 200, mỗi trang dùng 5 tín dụng trong hạn mức sẵn có. Không gửi biểu mẫu hay đặt thử.

| Nguồn | Quan sát công khai | Suy luận riêng cho phòng khám |
|---|---|---|
| [Medpro](https://medpro.vn/) | Firecrawl thấy cơ sở và chuyên khoa. Đối chiếu trang công khai thấy lối tư vấn/đặt khám và chọn theo cơ sở. | Một cơ sở nên đi thẳng đến nhu cầu và giờ, không cần bước chọn cơ sở |
| [Nha khoa Kim](https://nhakhoakim.com/) | Có các nhóm bác sĩ, dịch vụ, bảng giá, kiến thức | Giữ các mục dễ tìm, đặt giá gần dịch vụ liên quan |
| [Nha khoa Paris](https://nhakhoaparis.vn/) | Có đặt lịch hẹn, nhóm dịch vụ và bảng giá | Giữ lối đặt rõ, tránh danh mục dài ở đầu trang |

Chưa xác minh các bước sau đăng nhập hay hiệu quả thực tế của các trang tham khảo. Không sao chép chữ, giao diện, hình hoặc thương hiệu. Biểu tượng răng dùng [Health Icons](https://healthicons.org/) qua [Iconify](https://github.com/iconify/icon-sets/blob/master/json/healthicons.json), xem [giấy phép](LICENSE-HealthIcons.txt). Biểu tượng thao tác nét đơn từ Simple Design System trên Figma và [Feather](https://github.com/feathericons/feather) cho lịch, menu, kèm [giấy phép](LICENSE-Feather.txt).

## Đối chiếu GĐ2

**15/12/2026 · Bản chạy thử 0.2.0 · Người giao việc đã nghiệm thu GĐ2.** Đã dùng phương pháp Hybrid Development theo mục 10.1 của đặc tả. Giữ nguyên tệp Figma đã duyệt. Đối chiếu với các bảng GĐ1 đã xem trong Chrome, khung nguồn và tài liệu giữ trong dự án. Lần đọc mới bằng Figma MCP báo nguyên văn “You've reached the Figma MCP tool call limit on the Starter plan.” Chưa trích xuất lại từng lớp từ Figma trong GĐ2.

Mỗi liên kết “Đạt” dẫn đến ảnh thực tế chụp trong Chromium, biểu thị kết quả tự kiểm theo ý đồ bố cục. Các cột là chiều rộng CSS. Người giao việc quyết định nghiệm thu.

| Bảng Figma | 360 px | 768 px | 1280 px |
|---|---|---|---|
| [Trang chủ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=17-315) | [Đạt](gd2/trang-chu-360.png) · Ảnh trước lời mời, cờ và mã VI, ba nút cố định | [Đạt](gd2/trang-chu-768.png) · Hai cột, tên ngôn ngữ đầy đủ, menu gọn | [Đạt](gd2/trang-chu-1280.png) · Ảnh lệch viền, điều hướng ngang, Đặt lịch và Chat cạnh nhau |
| [Đặt lịch](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=18-315) | [Đạt](gd2/dat-lich-360.png) · Một cột, bước và lựa chọn rõ, cảnh báo dưới khối chính | [Đạt](gd2/dat-lich-768.png) · Khối phụ dưới phần chọn nhu cầu | [Đạt](gd2/dat-lich-1280.png) · Cảnh báo và chat bên phải, thanh tiến trình đủ 4 bước |
| [Hôm nay](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=22-315) | [Đạt](gd2/hom-nay-360.png) · 4 số đếm chia 2 hàng, xác nhận ưu tiên | [Đạt](gd2/hom-nay-768.png) · 4 số trên một hàng, lịch dưới việc ưu tiên | [Đạt](gd2/hom-nay-1280.png) · Việc và lịch tách hai cột, phân biệt xác nhận và báo khách |

Ảnh 360 toàn trang dùng cửa sổ cao bằng nội dung để thanh cố định nằm cuối ảnh, không che chữ giữa trang. Xem khung ban đầu 360 × 800 của [Trang chủ](gd2/trang-chu-man-hinh.png), [Đặt lịch](gd2/dat-lich-man-hinh.png) và [Hôm nay](gd2/hom-nay-man-hinh.png). Xem thêm [bộ chọn cờ](gd2/ngon-ngu.png), [ngày đã kín](gd2/het-gio.png), [lỗi tại ô nhập](gd2/loi-nhap.png), [ba ô đồng ý](gd2/dong-y.png), [biên nhận](gd2/bien-nhan.png), [cần báo khách](gd2/bao-khach.png) và [lịch trống](gd2/lich-trong.png).

### Khác biệt đã nghiệm thu cùng GĐ2

- **Trang chủ** dùng Deep Cyan ở dòng hai, thêm nét cười SVG Aqua nhỏ, cân dòng tiếng Việt và đổi điểm cắt hình theo tỷ lệ cửa sổ. Giữ răng nét đơn, ảnh bàn chải, viền Aqua lệch hai góc, trật tự các khối và hai lối hành động. Câu hỏi dùng dấu cộng xoay khi mở. Menu bệnh nhân không có trạng thái thử nghiệm.
- **Đặt lịch** dùng nút chọn tròn kèm dấu kiểm, các lựa chọn có cả hàng để bấm. Thêm nút điền dữ liệu giả để thử nhanh, ngày trống và ngày đã kín trong hai tuần mẫu. Nút Đặt lịch cố định khi đang điền đưa về đầu bước hiện tại. Không gửi dữ liệu thật.
- **Hôm nay** ưu tiên nút xác nhận toàn chiều rộng trên điện thoại, tách thao tác báo khách. Trạng thái trực có trong trình đơn riêng của bác sĩ. Minh họa lịch trống bằng địa chỉ riêng. Không thêm quyền hay đổi luồng nghiệp vụ.
- **Dùng chung** khai báo màu và khoảng cách trong [CSS và Tailwind](../src/app/globals.css), [bố cục mẫu](../src/app/workspace.css), [quản trị](../src/app/quan-tri/admin.css). Màu chữ chính dùng tên ink. Tự phục vụ Be Vietnam Pro, Noto Sans SC và cờ SVG. Biểu tượng thao tác [Lucide](LICENSE-Lucide.txt). Nút, menu và hộp thoại Radix được định kiểu riêng. Hiệu ứng 180 ms, tắt khi giảm chuyển động. Độ rộng 640, 768, 960 và 1140 px điều chỉnh cột và điều hướng giữa các mẫu.
- **Đã sửa** tên truy cập của lựa chọn ngôn ngữ trên điện thoại, giữ tiêu điểm sau khi đổi ngày và liên kết báo lỗi với trường nhập. [Kết quả và giới hạn kiểm](KIEM_TRA_GD2.md) ghi rõ phạm vi. Không có đề xuất thay đổi lớn về thương hiệu, bố cục chính hoặc nghiệp vụ.

## Đối chiếu GĐ3

**15/12/2026 · Bản 0.3.0 · Chờ nghiệm thu.** Bốn màn hình mới kế thừa [hệ thống thiết kế](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-315) và [bảng Hôm nay](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=22-315). Không có khung GĐ1 riêng cho bốn màn hình này. Phát triển trực tiếp bằng mã nguồn, không thay bố cục trang khách hoặc ghi đè thiết kế Figma. [Bộ ảnh tương tác](../XEM-GD3.html) dùng người dùng thử hoàn toàn giả. Bảng tài khoản và nhật ký là ảnh phần đầu trang.

| Màn hình | Điện thoại | Máy tính bảng | Máy tính |
|---|---|---|---|
| Đăng nhập | [360 px](gd3/dang-nhap-360.png) | [768 px](gd3/dang-nhap-768.png) | [1280 px](gd3/dang-nhap-1280.png) |
| Bảo mật | [360 px](gd3/bao-mat-360.png) | [768 px](gd3/bao-mat-768.png) | [1280 px](gd3/bao-mat-1280.png) |
| Tài khoản | [360 px](gd3/tai-khoan-360.png) | [768 px](gd3/tai-khoan-768.png) | [1280 px](gd3/tai-khoan-1280.png) |
| Nhật ký | [360 px](gd3/nhat-ky-360.png) | [768 px](gd3/nhat-ky-768.png) | [1280 px](gd3/nhat-ky-1280.png) |

- Giữ ảnh bàn chải, khung Aqua lệch hai góc, nền Ice, đường cong SVG gợi nụ cười và nút Deep Cyan. Điện thoại dùng dải ảnh ngắn ở bước đầu, nhường chỗ cho mã xác thực ở bước sau. Nội dung tiếng Việt, phông Be Vietnam Pro. Thông tin đăng nhập không xuất hiện trong điều hướng khách.
- Hôm nay có đường vào Tài khoản của tôi và Đăng xuất. Phần Bảo mật dùng danh sách thiết bị và hoạt động dễ quét. Chủ phòng khám có thêm Tài khoản và Nhật ký. Nút thêm bác sĩ phụ đặt trước danh sách để dễ tìm. Thao tác nhạy cảm cần nhập mật khẩu và mã mới. Dùng Radix cho hộp xác nhận, cho phép đóng bằng bàn phím.
- [Playwright và axe](KIEM_TRA_GD3.md) đã chạy trên Chromium. Không phát hiện tràn ngang hoặc lỗi nghiêm trọng theo bộ thử tại ba độ rộng trên. Chưa kiểm trình đọc màn hình, điện thoại vật lý và trình duyệt khác.
- Tạo phiên Figma MCP được nhưng lệnh đọc bảng 22:315 vẫn bị giới hạn. Thông báo nguyên văn dưới đây. Không nâng gói, không đổi quyền chia sẻ.

```text
You've reached the Figma MCP tool call limit on the Starter plan. Upgrade your plan for more tool calls: https://www.figma.com/files/team/1711805323509675412/all-projects?upgrade=mcp_rate_limit_paywall Use the whoami tool for more plan details. Learn more: https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/
```

## Đối chiếu GĐ4

### Tra cứu bằng mã

Ngày 16/12/2026, điều chỉnh từ [khung đặt lịch 18:315](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=18-315) theo góp ý của người giao việc. Giữ bốn bước, Concept B, màu Ocean Fresh và phông Be Vietnam Pro. Phiếu nền xanh băng dành nút Deep Cyan cho **Sao chép mã**. Mã có ba nhóm, mỗi nhóm ba ký tự, loại các cặp dễ nhầm 0 và O, 1 và I. Ở màn hình hẹp, nút xuống dưới mã. Liên kết quản lý và thao tác phụ nằm sau tóm tắt. Nếu trình duyệt chặn sao chép, mã được chọn để khách tự chép.

Mục **Lịch hẹn của tôi** mở ngay trên trang đang xem. Điện thoại dùng cùng hộp thoại với trình đơn để tránh chồng lớp. Một ô nhận toàn bộ mã, hỗ trợ dán, Enter và Esc. Kết quả có biểu tượng kèm chữ, giờ khám, bác sĩ, mã, nút cập nhật và tra mã khác. Khi hoàn thành, hiển thị thời điểm cuối cùng khách có thể tra cứu theo giờ Việt Nam. Tệp Figma đã duyệt giữ nguyên.

| Màn hình trên Chromium | 360 px | 768 px | 1280 px |
|---|---|---|---|
| Nhận mã | [Điện thoại](gd4/giu-cho-360.png) | [Máy tính bảng](gd4/giu-cho-768.png) | [Máy tính](gd4/giu-cho-1280.png) |
| Nhập mã | [Điện thoại](gd4/tra-ma-360.png) | [Máy tính bảng](gd4/tra-ma-768.png) | [Máy tính](gd4/tra-ma-1280.png) |
| Đã xác nhận | [Điện thoại](gd4/ket-qua-360.png) | [Máy tính bảng](gd4/ket-qua-768.png) | [Máy tính](gd4/ket-qua-1280.png) |
| Đã hoàn thành | [Điện thoại](gd4/hoan-thanh-360.png) | [Máy tính bảng](gd4/hoan-thanh-768.png) | [Máy tính](gd4/hoan-thanh-1280.png) |

### Thông tin liên hệ và xác nhận

Điều chỉnh ngày 16/12/2026 thay cho phương án ba ô ở bản mẫu GĐ1 và GĐ2. Lời nhắc dưới số điện thoại phân biệt ô trống, sai định dạng và số quốc tế bắt đầu bằng dấu +. Giữ số nội địa thông thường. Một ô duy nhất cho phép dùng thông tin để liên hệ và đặt lịch, không tích sẵn. Nút màu xám bị khóa cho đến khi khách chọn, lúc đó chuyển sang Deep Cyan. [Xem nút đang bật](gd4/ocean/san-sang-360.png) và [chính sách](gd4/ocean/chinh-sach-1280.png). Bỏ câu ưu tiên ngôn ngữ khỏi nội dung khách đọc. Chưa sửa các khung Figma lịch sử.

| Màn hình | Điện thoại | Máy tính bảng | Máy tính |
|---|---|---|---|
| Thông tin liên hệ | [360 px](gd4/ocean/lien-lac-360.png) | [768 px](gd4/ocean/lien-lac-768.png) | [1280 px](gd4/ocean/lien-lac-1280.png) |
| Xem lại và đồng ý | [360 px](gd4/ocean/dong-y-360.png) | [768 px](gd4/ocean/dong-y-768.png) | [1280 px](gd4/ocean/dong-y-1280.png) |

### Bản nâng cấp GĐ4

Ngày 16/12/2026, người giao việc cho phép nâng cấp lớn trải nghiệm khách. Tham chiếu [Trang chủ 17:315](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=17-315) và [Đặt lịch 18:315](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=18-315). Giữ Concept B, Ocean Fresh Healthcare, phông, cờ ngôn ngữ và viền Aqua lệch. [Mở bộ ảnh](../XEM-GD4.html).

| Trạng thái | Điện thoại | Máy tính bảng | Máy tính |
|---|---|---|---|
| Trang chủ | [360 px](gd4/ocean/trang-chu-360.png) | [768 px](gd4/ocean/trang-chu-768.png) | [1280 px](gd4/ocean/trang-chu-1280.png) |
| Cẩm nang | [360 px](gd4/ocean/cam-nang-360.png) | [768 px](gd4/ocean/cam-nang-768.png) | [1280 px](gd4/ocean/cam-nang-1280.png) |
| Câu hỏi theo chủ đề | [360 px](gd4/ocean/hoi-360.png) | [768 px](gd4/ocean/hoi-768.png) | [1280 px](gd4/ocean/hoi-1280.png) |
| Chọn nhu cầu | [360 px](gd4/ocean/nhu-cau-360.png) | [768 px](gd4/ocean/nhu-cau-768.png) | [1280 px](gd4/ocean/nhu-cau-1280.png) |
| Giờ trống | [360 px](gd4/ocean/chon-gio-360.png) | [768 px](gd4/ocean/chon-gio-768.png) | [1280 px](gd4/ocean/chon-gio-1280.png) |

- Sau góp ý về năm cụm nút trùng nhau, trang chủ có **một cụm Chat tư vấn và Đặt lịch**. Từ 640 px, cụm nằm dưới lời giới thiệu rồi thu gọn trên thanh đầu màn hình khi cuộn qua. Cách này tránh đặt nút nổi trên phần câu hỏi thường gặp. Điện thoại dùng thanh đáy có thêm Gọi. Giữ hai nút theo cùng thứ tự, biểu tượng tin nhắn và lịch có dấu xác nhận, chữ và nền Deep Cyan theo vai trò. Chỉ chọn chủ đề khi khách bấm vào cẩm nang. Cuộn qua bài viết không tự gán triệu chứng.
- Hình răng sứ và nước là minh họa tạo riêng bằng ImageGen, mã hóa WebP khoảng 114 KiB. Ảnh bàn chải có sẵn dùng ở [phần bác sĩ](gd4/ocean/bac-si-1280.png) trong lúc chờ ảnh thật. Gom [dịch vụ, giá và quy trình](gd4/ocean/dich-vu-1280.png) để rút ngắn đường cuộn. [Chân trang](gd4/ocean/lien-he-1280.png) dành cho thông tin phòng khám và liên hệ.
- Bỏ dãy liên kết mũi tên. Tám hình nét riêng đi kèm tên chủ đề. Khung rộng đổi nội dung bên cạnh, dưới 760 px đưa tiêu điểm tới [phần đọc](gd4/ocean/doc-360.png) và cho quay lại lựa chọn. Hiện hướng dẫn khẩn trước hành động. Thanh di động giữ Gọi, Chat và Đặt lịch. Cỡ chữ lớn tự rút nhãn Chat tư vấn thành Chat.
- Điều chỉnh từ GĐ6 cho khách tự viết hoàn toàn. Trên trang chủ, khi đóng rồi mở lại cùng chủ đề, bản nháp vẫn còn trong bộ nhớ tạm của trang. Tải lại trang sẽ xóa nháp. Chỉ đưa nội dung vào ghi chú khi khách chủ động chọn, không tự trả lời y khoa hay giả người trực. GĐ5 sẽ nối hộp chat cho cả hai bác sĩ.
- Bốn bước đặt lịch có tên rõ ràng. Khách được tư vấn trực tiếp bởi bác sĩ Văn Thành Lâm. Trên điện thoại hiện mô tả cho lựa chọn đang bật và lối đọc khẩn ngay trước nút Chọn giờ. Ngày giờ sớm nhất có cả mô tả cho công nghệ trợ giúp. Cột phụ gợi ý theo chủ đề khi đi từ cẩm nang.
- Đã kiểm bằng Playwright và axe, bàn phím, giảm chuyển động, cờ và chữ dài. Đã kiểm riêng chiều rộng trang chủ và bước một ở 360 px, tăng cỡ chữ đến 200%. [Kết quả](KIEM_TRA_GD4.md). Chưa duyệt nội dung y khoa và chưa nghiệm thu GĐ4.
- Phiên đọc lại qua Figma MCP đã tạo được nhưng khung 18:315 vẫn bị giới hạn. Không thay đổi tệp thiết kế. Thông báo nguyên văn dưới đây.

```text
You've reached the Figma MCP tool call limit on the Starter plan. Upgrade your plan for more tool calls: https://www.figma.com/files/team/1711805323509675412/all-projects?upgrade=mcp_rate_limit_paywall Use the whoami tool for more plan details. Learn more: https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/
```

### Mốc ban đầu trước khi nâng cấp

Ngày 16/12/2026 · [Đặt lịch 18:315](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=18-315) · [Hôm nay 22:315](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=22-315) · [Xem bộ ảnh](../XEM-GD4.html). Giữ Concept B, Ocean Fresh Healthcare, phông chữ, nhận diện, bộ chọn cờ và hai hành động chính. Bản tham chiếu là các khung đã duyệt cùng ảnh triển khai GĐ2. Không sửa Figma, chưa đọc lại lớp qua MCP trong GĐ4.

| Màn hình | Điện thoại | Máy tính bảng | Máy tính |
|---|---|---|---|
| Chọn giờ khám | [360 px](gd4/chon-gio-360.png) | [768 px](gd4/chon-gio-768.png) | [1280 px](gd4/chon-gio-1280.png) |
| Giữ chỗ và nhận mã | [360 px](gd4/giu-cho-360.png) | [768 px](gd4/giu-cho-768.png) | [1280 px](gd4/giu-cho-1280.png) |
| Lịch hẹn của tôi | [360 px](gd4/lich-rieng-360.png) | [768 px](gd4/lich-rieng-768.png) | [1280 px](gd4/lich-rieng-1280.png) |
| Hôm nay | [360 px](gd4/hom-nay-360.png) | [768 px](gd4/hom-nay-768.png) | [1280 px](gd4/hom-nay-1280.png) |
| Xử lý lịch hẹn | [360 px](gd4/xu-ly-360.png) | [768 px](gd4/xu-ly-768.png) | [1280 px](gd4/xu-ly-1280.png) |
| Lịch tuần | [360 px](gd4/lich-tuan-360.png) | [768 px](gd4/lich-tuan-768.png) | [1280 px](gd4/lich-tuan-1280.png) |
| Khóa giờ | [360 px](gd4/khoa-gio-360.png) | [768 px](gd4/khoa-gio-768.png) | [1280 px](gd4/khoa-gio-1280.png) |
| Giờ làm việc | [360 px](gd4/gio-lam-360.png) | [768 px](gd4/gio-lam-768.png) | [1280 px](gd4/gio-lam-1280.png) |

- **Giữ luồng đã duyệt.** Phiên bản cũ có bốn bước, thông báo khẩn, chọn bác sĩ tùy ý, ba ô chưa chọn, trạng thái chờ minh bạch và liên kết riêng. Hôm nay ưu tiên lịch chờ và việc báo khách. Nút thử trạng thái nội bộ không đưa lên menu khách. Chỉ vào bản minh họa cũ qua liên kết GĐ2 trong README.
- **Tinh chỉnh trong mã.** Mỗi tuần một hàng ở 360 px với vùng chạm ít nhất 44 px. Khi không đủ chỗ, chuyển sang lưới 4 cột. Sáng và chiều chia nhóm, giờ sớm nhất ở trước danh sách. Giảm cỡ chữ mã hẹn trên điện thoại để đọc liền mạch. Nút chọn ngày đọc đủ ngày tháng cùng thứ hiển thị. Hai thao tác xác nhận và đã báo khách tách riêng. Màu trạng thái đi kèm chữ.
- **Theo nghiệp vụ mục 6.** Thêm trang liên kết riêng, lịch tuần, cửa sổ xử lý, khóa giờ và ca làm. Trong GĐ4 ô việc thứ hai hiển thị số lịch cần báo khách. Hộp chat và số tin chưa trả lời chờ GĐ5, không tạo số giả. Bàn phím mở từng dòng bằng Enter, chọn Đổi giờ và xác nhận thay cho thao tác kéo.
- **Bằng chứng.** Ảnh thật của Chromium trên dữ liệu giả ở kho kiểm thử. Lịch giữa các ảnh có thể khác do các bài chạy đồng thời. Thử tự động thêm 320, 390, 640, 960 px ở màn chọn giờ, kiểm tràn ngang, vùng chạm, axe và mở lại bộ ảnh. Chưa thử thiết bị vật lý. Xem [kết quả, giới hạn](KIEM_TRA_GD4.md). Đang chờ người giao việc xem và nghiệm thu GĐ4.

## Đối chiếu GĐ10A · 21/12/2026

Giữ Concept B và Ocean Fresh Healthcare từ [Figma đã duyệt](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-524). Tinh chỉnh trực tiếp bằng CSS và biểu tượng trong trang Bảo mật. Cảnh báo đăng nhập dùng nền vàng nhạt, kết quả tốt có khiên xanh và mốc kiểm tra, các sự kiện gần đây nằm trên nền xanh biển nhạt. Luôn kèm chữ để phân biệt trạng thái. Thông tin sao lưu chỉ dành cho chủ phòng khám. Không đổi luồng của khách.

Ảnh kiểm tra trình duyệt với tài khoản giả ở [360 px](gd10a/bao-mat-360.png), [768 px](gd10a/bao-mat-768.png), [940 px](gd10a/bao-mat-940.png) và [1280 px](gd9/canh-bao.png). Ảnh cuối cũng dùng ở trang 19 sổ tay chủ phòng khám.
