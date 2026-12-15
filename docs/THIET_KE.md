# Chọn hướng trang chủ

GĐ1 · Khám phá v0.1 · 15/12/2026 · [Mở tệp Figma](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT) · Chưa chọn concept, chưa duyệt thiết kế.

**Đề xuất B** vì người chưa biết cần khám gì có thể bắt đầu từ điều mình lo, xem trước quy trình và chi phí hoặc hỏi bác sĩ. Nút đặt lịch vẫn ngay bên cạnh. Điểm cần cân nhắc là hướng này phụ thuộc chất lượng ảnh thật và có thể làm tăng số tin nhắn khi cả hai người đang điều trị. Vì thế cần hiện đúng trạng thái trực và để khách đặt lịch trực tiếp.

## Xem ba hướng cạnh nhau

[Mở bảng điện thoại trên Figma](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-859) · [Mở bảng máy tính trên Figma](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-1543)

![A, B, C trên điện thoại](figma/ABC-360.png)

![A, B, C trên máy tính](figma/ABC-1280.png)

| Hướng | Điện thoại | Máy tính | Khác biệt chính |
|---|---|---|---|
| A · Editorial Healthcare | [360 · 2:864](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-864) | [1280 · 2:1548](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-1548) | Bắt đầu bằng câu chuyện bác sĩ, chữ nghiêng, nền xanh đậm, ảnh chân dung đặt lệch |
| B · Human-centered Boutique | [360 · 2:1082](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-1082) | [1280 · 2:1723](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-1723) | Ảnh phòng khám lên trước, câu hỏi về nỗi lo, hai lối xem quy trình và chi phí |
| C · Swiss Clinical | [360 · 2:1303](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-1303) | [1280 · 2:2014](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-2014) | Dải hành động, danh mục phân hàng đánh số, ảnh phụ ở cuối |

Trong Figma, mở một liên kết trên và dùng Shift + 2 sau khi chọn khung để phóng vừa vùng chọn. Thử tìm chỗ bấm khi muốn hỏi trước, đặt lịch hoặc xem hôm nay có mở cửa. Đây là phần đầu trang tĩnh, chưa bấm qua bước kế tiếp được. Màu cam đất dành riêng cho Đặt lịch. “Nha khoa” là nhãn loại hình, hình răng và khung ảnh có nhãn chỉ để giữ chỗ.

## So sánh để quyết định

| Tiêu chí | A | B | C |
|---|---|---|---|
| Bản sắc | Dễ gắn với giọng kể bác sĩ | Gần gũi qua không gian và câu hỏi | Ngắn, rõ như bảng tra cứu |
| Tin cậy | Cần chân dung, hồ sơ thật | Giải đáp nỗi lo trước khi hỏi thông tin | Quy trình chọn nhu cầu dễ đoán, ít chất cá nhân |
| Tìm Đặt lịch và Chat | Cạnh nhau trên nền đậm | Cạnh câu hỏi, thêm Đặt lịch trên thanh đầu máy tính | Cùng dải với giờ khám, tách khỏi danh mục |
| Điện thoại | Thông điệp trước, giờ ở thấp | Câu ngắn, ảnh chiếm phần đầu | Giờ ở trên, chọn theo từng dòng |
| Tiếp cận | Tương phản cao, cần kiểm độ dễ đọc của chữ nghiêng | Hợp đoạn ngắn, tránh căn giữa đoạn dài | Dễ đọc lướt, cần kiểm dòng dài khi dịch |
| Vận hành | Có thể dẫn về hồ sơ bác sĩ | Câu hỏi sẵn giảm hỏi lặp, cần báo bận | Phân luồng trực tiếp, ít bước tra cứu |
| Mở rộng | Phù hợp bài viết chuyên môn | Hợp nội dung chuẩn bị trước khám | Hợp danh sách giá và màn quản trị |

Đây là nhận định thiết kế, chưa có thử nghiệm với khách. Không tự chọn hướng hoặc phối hợp thay người duyệt.

## Căn cứ và giới hạn

Ngày 15/12/2026, Firecrawl đọc phần điều hướng, tiêu đề và nút của ba trang công khai, bật lọc dữ liệu cá nhân. Cả ba trả HTTP 200, mỗi trang dùng 5 tín dụng trong hạn mức sẵn có. Không gửi biểu mẫu hay đặt thử.

| Nguồn | Quan sát công khai | Suy luận riêng cho phòng khám |
|---|---|---|
| [Medpro](https://medpro.vn/) | Firecrawl thấy cơ sở và chuyên khoa. Đối chiếu trang công khai thấy lối tư vấn/đặt khám và chọn theo cơ sở. | Một cơ sở nên đi thẳng đến nhu cầu và giờ, không cần bước chọn cơ sở |
| [Nha khoa Kim](https://nhakhoakim.com/) | Có các nhóm bác sĩ, dịch vụ, bảng giá, kiến thức | Giữ các mục dễ tìm, đặt giá gần dịch vụ liên quan |
| [Nha khoa Paris](https://nhakhoaparis.vn/) | Có đặt lịch hẹn, nhóm dịch vụ và bảng giá | Giữ lối đặt rõ, tránh danh mục dài ở đầu trang |

Chưa xác minh các bước sau đăng nhập hay hiệu quả thực tế của các trang tham khảo. Không sao chép chữ, giao diện, hình hoặc thương hiệu. Khung giữ chỗ dùng [Health Icons](https://healthicons.org/) qua [Iconify](https://github.com/iconify/icon-sets/blob/master/json/healthicons.json), xem [giấy phép](LICENSE-HealthIcons.txt). Biểu tượng thao tác nét đơn từ Simple Design System trên Figma và [Feather](https://github.com/feathericons/feather) cho lịch, menu, kèm [giấy phép](LICENSE-Feather.txt).

## Nền tảng chung của bản thử

- Màu theo mục 10. Navy #0B2E4A, primary #0A6E85, mint #DDF4EF, accent #B8442B, surface #F7FBFC, text #12232E, muted #4A606C. Thành công #18794E, cảnh báo #8A5A00, nguy hiểm #B3261E phải đi cùng chữ hoặc biểu tượng.
- Be Vietnam Pro cho vi/en, Noto Sans SC cho zh-CN, tự lưu phông lúc triển khai. Chữ thân 16–20 px, nhãn phụ 14 px, tiêu đề chính 34–38 px trên điện thoại và 56–64 px trên máy tính. Lưới 8 px, bo 12–16 px. Giữ bóng rất nhẹ nếu cần. Chuyển động 150–250 ms, tôn trọng giảm chuyển động.
- [Thành phần thử · 2:297](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-297) gồm nút Đặt lịch thường/gọn, Chat tư vấn trên nền sáng/tối, tên tạm, đầu trang nhỏ và thanh liên hệ. Dựng bằng Auto Layout. Chưa chốt hệ thống biến hay bộ biến thể hoàn chỉnh.
- 360 px dùng một cột, lề 16 px, dưới cùng dành 80 px cho Gọi, Chat, Đặt lịch. 1280 px lề 64 px, hai vùng nội dung và thanh điều hướng. Dự kiến 768 px lề 32 px, thu menu, ưu tiên một cột khi chữ dài. Thanh cố định, vùng an toàn và bàn phím ảo cần kiểm ở bước sau.
- Thứ tự bàn phím dự kiến đi từ bỏ qua điều hướng, đầu trang và ngôn ngữ đến hành động theo thứ tự đọc, nội dung, liên hệ. Hộp chat phải có nút đóng, trả focus. Tránh thanh nổi che vị trí focus.

## Bằng chứng và phần chưa duyệt

- Đã xuất hai bảng PNG từ Figma, xem lại sau khi thay biểu tượng lịch và menu. Sáu khung 360 × 800 và 1280 × 800. Kiểm tra 48 lớp chữ trên bảng nhỏ và 65 lớp trên bảng lớn đều dùng Be Vietnam Pro. Không phát hiện phần tử trong luồng Auto Layout vượt biên cha. Đây là kiểm tra bố cục mẫu tiếng Việt.
- Tỷ lệ tương phản tính từ mã màu theo độ chói tương đối sRGB. Chữ surface trên accent đạt 5,17/1 và trên primary đạt 5,63/1. Navy trên surface đạt 13,40/1, primary trên mint đạt 5,10/1. Nút chính cao 48 hoặc 56 px. Đã thêm viền surface 2 px cho nút Đặt lịch trên nền navy của A (2:1578) vì hai nền chỉ đạt 2,59/1. Viền so với navy đạt 13,40/1. Chưa kết luận đạt WCAG 2.2 AA.
- Chưa xác minh chính người giao việc đã mở được file. Không đổi quyền chia sẻ. Chưa có phiên bản duyệt hay ngoại lệ. Chưa có prototype hoặc tài khoản demo.

## Sau khi chọn một hướng trong GĐ1

- [ ] Chốt hệ thống thiết kế, biến, kiểu chữ và các thành phần chỉnh sửa được. Kiểm lại vùng chạm tối thiểu 44 px và tương phản cả khi focus.
- [ ] Hoàn thiện Trang chủ, tối đa bốn bước Đặt lịch và biên nhận chờ, Hôm nay ở 360, 768, 1280 px.
- [ ] Nối thử luồng đặt, chat khách, hộp chat bác sĩ và tạo lịch trong chat. Thể hiện tải, rỗng, lỗi, thành công, hết chỗ, chờ xác nhận và ba trạng thái trực.
- [ ] Thử câu dài vi/en/zh-CN, font CJK, gắn DRAFT cho bản dịch chưa duyệt. Kiểm thứ tự focus, vùng chạm và trạng thái không chỉ dựa vào màu.
- [ ] Người giao việc mở được bản thiết kế, duyệt phiên bản cuối, ERD và máy trạng thái rồi nghiệm thu GĐ1. Chọn concept là mốc giữa giai đoạn.
- [ ] Từ GĐ2 mới đối chiếu ảnh thật 360/768/1280, ghi sai lệch, kiểm bàn phím, trình đọc màn hình và axe.
