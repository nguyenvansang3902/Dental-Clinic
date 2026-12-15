# Trạng thái dự án nha khoa

15/12/2026 · GĐ1 · Mốc chọn hướng v0.1 · **Đang chờ CHỌN CONCEPT A/B/C. Chưa nghiệm thu.**

## Đã làm

- Đọc toàn bộ hai tệp gốc từ Downloads. Thư mục dự án ban đầu trống. Giữ nguyên đặc tả và đặt bản sao AGENTS_NK.md thành AGENTS.md trong thư mục gốc NhaKhoa. Đã so khớp SHA-256 hai cặp tệp.
- [Sơ đồ trang và luồng](LUONG.md), [ERD](ERD.md), [máy trạng thái lịch và tình huống kiểm](TRANG_THAI_LICH.md), [câu hỏi](CAN_DIEN.md), [việc pháp lý cần hỏi](PHAP_LY_CAN_HOI.md) đang chờ duyệt. Năm sơ đồ Mermaid đã kết xuất.
- Firecrawl đọc ba trang công khai. [Figma](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT) đã có hai bảng [360](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-859) và [1280](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-1543), mỗi bảng ba khung đầu trang A/B/C. [Thiết kế](THIET_KE.md) có nguồn, ảnh, mã khung, đánh giá và checklist. Đề xuất B, chưa có quyết định của người giao việc. Chưa xác minh người giao việc mở được file.
- Mở [hồ sơ xem nhanh](../XEM-GD1.html) bằng trình duyệt để đọc ảnh và sơ đồ tại máy. Tài liệu tĩnh, chưa có website hay tài khoản thử.

## Đang chờ và bước tiếp theo

Chỉ sau khi chọn mới hoàn thiện một hướng. Cần bộ thành phần và biến, ba màn hình chính ở 360/768/1280, prototype đặt lịch, chat hai phía, trạng thái rỗng/lỗi/chờ và kiểm ba ngôn ngữ. Cập nhật phiên bản và liên kết rồi trình duyệt ERD, trạng thái, thiết kế và các quyết định còn mở. Không gắn tag gd1-xong hoặc chuyển GĐ2 khi chưa nghiệm thu. Sau nghiệm thu vẫn cần lệnh BẮT ĐẦU GĐ2.

Giả định chưa xác nhận gồm hỏi ẩn danh, giữ nguyên trạng thái khi đổi giờ, giữ cả hai người qua dọn ghế, cách xử lý vắng/kết thúc sớm và lịch đặt tại chỗ dưới 2 giờ. Chưa có tên, ảnh, giá, giờ hay nội dung y khoa đã duyệt. Chưa có ngoại lệ.

## Giới hạn kiểm tra

Node v24.21.0 có trên máy. Chưa tìm thấy mysql trong PATH hay dịch vụ Windows có tên MySQL, chưa kiểm cài đặt khác. Chưa chạy check, build, E2E, axe, đồng thời, sao lưu hay khôi phục vì chưa đến giai đoạn ứng dụng. Chưa kết luận tuân thủ pháp lý, chưa phát hành hay đổi quyền chia sẻ.
