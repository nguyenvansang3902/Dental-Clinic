# Vươn Tầm Smile · Thiết kế GĐ1

**15/12/2026 · Bản 0.3 để xem xét.** Đã duyệt bảng màu Ocean Fresh Healthcare và chọn B · Human-centered Boutique. Bác sĩ **Văn Thành Lâm** là bác sĩ chính kiêm chủ phòng khám. Chờ duyệt thiết kế chi tiết, luồng và hồ sơ GĐ1.

[Mở bản bấm thử trên máy](../BAM-THU-GD1.html) · [Design System](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-315) · [Bộ thành phần](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-316) · [Những việc cần chốt](CAN_DIEN.md)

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

**Giới hạn trên Figma.** Đã nhập 7 bảng gồm 90 mẫu dưới dạng các lớp có thể chỉnh sửa. Đã mở xem trang chủ và phóng to bảng ngôn ngữ trong Chrome. Các khung nhập riêng chưa liên kết với thành phần gốc của thư viện. Công cụ chỉnh sửa Figma MCP báo hết hạn mức Starter và Chrome chỉ có quyền khách. Chưa nối và kiểm thử tương tác trong chế độ Present, chưa kiểm lại từng lớp sau khi nhập. Bản bấm thử tại máy chỉ hỗ trợ xem luồng. Chưa có ngoại lệ được duyệt.

## Bấm thử trong ba phút

1. Chọn **Ngôn ngữ** hoặc bấm cờ trên đầu trang. Kiểm tra cờ kèm tên, trạng thái đang chọn và tiêu đề bản dịch. Chuyển giữa 360, 768 và 1280 để so sánh.
2. Chọn **Đặt lịch → Tôi chưa rõ, cần khám → 09:00 → Xem lại**. Thử gửi khi thiếu đồng ý rồi chọn ô bắt buộc và gửi lại. Hai ô nhắc lịch và khuyến mãi độc lập, có thể bỏ trống. Kết quả là phòng khám đã nhận yêu cầu và sẽ xác nhận. Biên nhận nằm sau bước bốn.
3. Trong **Chat khách**, gửi câu mẫu, xem phản hồi mẫu rồi chuyển sang đặt lịch. Mở **Hộp chat → Tạo lịch từ chat**, ghi nhận đồng ý rồi tạo yêu cầu chờ. Ở **Hôm nay**, xác nhận rồi đánh dấu đã báo khách. Hai thao tác này độc lập.

Các nút trên thanh điều hướng cho phép xem trực tiếp lỗi, rỗng, hết giờ, đang tải và trạng thái trực. Bản mẫu dùng dữ liệu giả, không nhập, lưu, gửi tin hay giữ chỗ thật. Các khung mô phỏng độc lập, chưa đồng bộ dữ liệu giữa hai vai trò.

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
- Cờ SVG 24 × 18 đi cùng tên ngôn ngữ. Dùng Việt Nam cho Tiếng Việt, Vương quốc Anh cho English và Trung Quốc cho 简体中文. Đây là quy ước giao diện, không suy ra quốc tịch của khách. Khi thu gọn dùng VI, EN, 中文 cạnh cờ. Trình đọc màn hình đọc tên ngôn ngữ và trạng thái, bỏ qua hình cờ trang trí. Bản dịch chưa duyệt mang nhãn DRAFT, nội dung thiếu dùng tiếng Việt.

| Khung | Lề mỗi bên | Quy tắc trình bày |
|---|---:|---|
| 360 px | 16 px | Một cột, menu thu gọn, cờ cạnh mã ngắn, chừa chỗ cho thanh Gọi, Chat, Đặt lịch ở đáy trang khách |
| 768 px | 32 px | Tách ảnh và lời mở đầu, giữ menu thu gọn, dùng tên ngôn ngữ đầy đủ, cho phép khối phụ xuống dòng |
| 1280 px | 64 px | Hiện điều hướng ngang, hai cột ở đầu trang và phần đặt lịch, phân tách thao tác bác sĩ với thông tin hỗ trợ |

## Kiểm tra và việc còn lại

- [x] Đã chọn B và duyệt màu tại mốc 0.2. Đã đồng bộ hai đặc tả, tên phòng khám, chủ phòng khám, quốc kỳ và ghi nhận Docker tùy chọn. Bản 0.3 đang chờ duyệt.
- [x] Đã kiểm 54 lớp chữ trên bảng quy chuẩn, có kiểu chữ và không phát hiện tràn. Đã kiểm bố cục nguồn ba ngôn ngữ gồm câu dài và chữ Trung. Bản bấm thử có 35 trạng thái ở mỗi cỡ, gồm một số bước phụ ngoài các bảng Figma. Không phát hiện tràn ngang trong khung hay vùng bấm liên kết và nhãn dưới 44 × 44 px trong các mẫu đã kiểm.
- [x] Xác định thứ tự focus dự kiến từ đầu trang đến bộ chọn ngôn ngữ, điều hướng, nội dung và hành động theo thứ tự đọc. Trong biểu mẫu đi từ tiêu đề bước đến trường, trợ giúp, đồng ý và nút tiếp tục. Khi lỗi, đưa focus tới lỗi đầu tiên. Đóng menu trả focus về nút mở. Chat đi từ danh sách tới hội thoại, ô soạn và gửi. Vòng focus tối trên nền sáng có khoảng đệm để tách khỏi nền nút.
- [ ] Nối các luồng trên Figma, kiểm lại các khung nhập với thư viện. Ở thành phần [ô đã chọn](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-415), dấu tích chưa rõ trên ảnh xuất của bộ quy chuẩn. Cần kiểm tra và sửa để luôn có dấu tích ngoài màu nền. Các khung đặt lịch và bản bấm thử đã có dấu chọn.
- [ ] Duyệt thiết kế cuối, [luồng](LUONG.md), [ERD](ERD.md), [máy trạng thái](TRANG_THAI_LICH.md), các quyết định còn mở và [nội dung cần hỏi chuyên môn](PHAP_LY_CAN_HOI.md). Chưa nghiệm thu.
- [ ] Từ GĐ2 mới đối chiếu ảnh website, thử bàn phím, trình đọc màn hình, axe và ghi sai lệch. Kết quả màu ở trên chỉ áp dụng cho các cặp đã đo.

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
