# Ai dùng trang nào, để làm gì?

Bản thảo GĐ1 v0.1 · 15/12/2026 · Đọc cùng [thiết kế](THIET_KE.md), [máy trạng thái](TRANG_THAI_LICH.md) và [dữ liệu](ERD.md).

## Sơ đồ trang

```mermaid
flowchart TD
  Web["Khách · /vi, /en, /zh"] --> Home["Trang chủ"]
  Home --> Need["Điều đang làm bạn lo"]
  Need --> List["Dịch vụ"]
  List --> Detail["Chi tiết dịch vụ"]
  Home --> Price["Bảng giá"]
  Price --> Quote["Nhận báo giá nếu cần yêu cầu"]
  Home --> Info["Bác sĩ · Kiến thức và bài viết · Liên hệ"]
  Home --> Terms["Chính sách dữ liệu · Điều khoản"]
  Home --> My["Lịch hẹn của tôi · tra cứu bằng mã"]
  My --> Read["Giờ khám, bác sĩ, trạng thái · chỉ xem"]
  Home --> Book["Đặt lịch"]
  Detail --> Book
  Price --> Book
  Web --> Help["Mọi trang · Gọi, Chat, Đặt lịch"]
  Help --> Book
  Help --> Chat["Chat tư vấn"]
  Chat --> Book
  Book --> Wait["Phòng khám sẽ xác nhận"]
  Wait --> My
  Wait --> Private["Liên kết riêng · đổi giờ, hủy lịch"]
  Admin["/quan-tri · tiếng Việt · noindex"] --> Today["Hôm nay"]
  Today --> Ops["Lịch hẹn · Hộp chat · Khách hàng"]
  Admin --> CMS["Dịch vụ và giá · Nội dung và bản dịch · Hiển thị"]
  Admin --> Manage["Giờ làm việc · Tài khoản · Nhật ký · Cài đặt"]
```

Trang chủ dẫn từ giới thiệu, giờ hôm nay và hai hành động chính đến nhu cầu (ê buốt, đau, chảy máu chân răng, răng lệch, mất răng, răng ố, khám cho bé). Chỉ dẫn tới nội dung liên quan. Tiếp đến là dịch vụ, bác sĩ, quy trình khám, cơ sở và vô trùng, giá rút gọn, câu hỏi, bản đồ và giờ mở cửa. Đặt thông tin pháp lý ở chân trang và Liên hệ.

Trang chi tiết nêu đối tượng, lợi ích, quy trình, thời gian, số lần hẹn, cách chăm sóc, rủi ro, chống chỉ định và giá tham khảo. Trang bác sĩ cần bằng cấp, chứng chỉ, phạm vi và triết lý đã xác minh. Bài viết có tác giả và ngày duyệt. Đổi ngôn ngữ giữ trang. /zh dùng zh-CN. Khi thiếu bản dịch đã duyệt đúng phiên bản, hiển thị nội dung tiếng Việt cùng thông báo bằng ngôn ngữ khách.

## Tình huống cần thử bằng tay sau khi chọn hướng

| Người dùng | Nhu cầu | Dấu hiệu thiết kế phù hợp |
|---|---|---|
| Khách lớn tuổi | Đọc được giờ, tìm số gọi | Chữ thân từ 16 px, nhãn rõ, vùng chạm từ 44 px, không phụ thuộc màu hay biểu tượng |
| Lần đầu đến khám | Chưa biết tên dịch vụ | Chọn “Tôi chưa rõ, cần khám”, biết trước bước tiếp và lúc nào lịch được xác nhận |
| Sợ đau | Hỏi trước, biết ai trả lời | Có lời mời trò chuyện, trạng thái người trực và đường sang quy trình khám, tránh hứa kết quả |
| Đặt bằng một tay | Đặt nhanh dù mạng yếu | Thanh dưới luôn có Gọi, Chat, Đặt lịch. Không chắn ô đang nhập. Gửi lại chỉ có một mã |
| Hai bác sĩ cùng bận | Tránh bỏ sót người đang chờ | Chuyển “đang điều trị”, thấy việc quá hạn, chưa trả lời, chưa báo khách trước khi xem lịch |

## Khách đặt lịch trên điện thoại

1. Chọn nhu cầu hoặc khám khi chưa rõ. Dịch vụ từ trang chi tiết được chọn trước. Ca lớn chỉ cho đặt khám tư vấn. Đặt ghi chú khẩn ở bước đầu theo mục 6.4, chờ bác sĩ duyệt nguyên văn trước khi phát hành.
2. Xem 2–4 tuần, chuyển tuần đến giới hạn đặt trước. Có “Giờ trống sớm nhất”, bác sĩ mặc định “Phòng khám sắp xếp”. Hết giờ thì chuyển ngày hoặc liên hệ. Nếu mất chỗ khi gửi, giữ thông tin và cho chọn lại.
3. Họ tên, điện thoại Việt Nam hoặc quốc tế, ngôn ngữ liên hệ. Email và mô tả ngắn tùy chọn. Nếu đặt hộ, phân biệt người khám và liên hệ. Trẻ em cần tên và quan hệ người giám hộ.
4. Xem lại. Một ô bắt buộc, để trống ban đầu, cho phép dùng thông tin để đặt lịch và liên hệ về buổi khám. Nút gửi chỉ bật khi khách đồng ý. Bỏ chọn, quay lại sửa hoặc thay ghi chú từ chat sẽ tắt nút. Nhân viên liên hệ xác nhận và nhắc khách trước buổi khám. Không đăng ký nhận tin hay khuyến mãi. Khách có đăng ký cũ có thể ngừng từng loại qua liên kết riêng.

Sau khi gửi, hiển thị “Phòng khám sẽ xác nhận”, mã, tóm tắt, tải .ics, chỉ đường, liên kết riêng để xem/đổi/hủy, gửi email khi có. Mất liên kết cần nhân viên xác minh. Mã hẹn cho xem giờ, bác sĩ và trạng thái đến đúng 14 ngày kể từ khi hoàn tất khám. Mọi thay đổi vẫn cần liên kết riêng. Mục tiêu dưới một phút chưa đo.

## Khách trò chuyện và bác sĩ xử lý

- Cho xem thông báo dữ liệu và tình trạng trực trước khi gửi. Đề xuất cho hỏi ẩn danh, xin liên hệ khi cần. Hiện câu “Tư vấn qua chat không thay cho khám trực tiếp.” Trong ca điều trị thì báo sẽ trả lời sau. Ngoài giờ cho để lại tin, xem mốc phản hồi đã cấu hình, gọi hoặc đặt lịch. Không giả định có người trực.
- Câu hỏi nhanh về giá, giờ, địa chỉ, đặt lịch và đang đau chỉ lấy mẫu đã duyệt. Không tự trả lời y khoa, dịch máy hội thoại hoặc chẩn đoán ảnh. Lưu phiên hữu hạn, chỉ đúng khách hoặc nhân viên có quyền xem ảnh. Mất mạng phải nối lại và không lặp tin.
- Hộp thư hiển thị ngôn ngữ, chưa đọc, nhãn, ghi chú riêng, mẫu được duyệt, liên kết dịch vụ/giá, hẹn gọi lại, đóng/mở lại. Tạo lịch tại chỗ dùng cùng kiểm tra chỗ và đồng ý, liên kết hội thoại với lịch. Không tự suy ra đồng ý từ tin nhắn.
- Hôm nay ưu tiên chờ xác nhận, quá hạn, chat chờ trả lời, lịch trong ngày, việc cần báo/nhắc và tái khám. Xác nhận một chạm. Khi từ chối cần lý do và giờ gợi ý. Sau xác nhận, từ chối, đổi giờ có email nếu có địa chỉ, Gọi và Sao chép tin nhắn theo ngôn ngữ khách. Việc còn mở đến khi đánh dấu đã báo. Không gửi SMS thật tự động.
- Lịch ngày/tuần lọc theo bác sĩ và ghế. Đổi bằng kéo hoặc bàn phím, phải xác nhận. Nhận thêm lịch điện thoại/tại chỗ. Khóa giờ nghỉ đột xuất sẽ liệt kê từng lịch bị ảnh hưởng để liên hệ. Cả hai nhận báo lịch/chat bằng âm thanh, web push và email theo cấu hình.

## Phạm vi quyền

Khách chỉ xem nội dung được phép và dữ liệu của mình. Bác sĩ phụ dùng hộp chat, lịch, hồ sơ liên hệ, ghi chú và soạn bài. Bác sĩ chủ có toàn quyền, riêng giá, công tắc hiển thị, tài khoản, xuất hàng loạt, nhật ký bảo mật và sao lưu dành cho chủ. Kiểm ở máy chủ từng yêu cầu, mặc định từ chối. Không đưa nội dung ẩn ra trang khách dù chỉ qua dữ liệu nền.
