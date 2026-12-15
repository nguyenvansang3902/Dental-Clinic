# Trạng thái dự án nha khoa

15/12/2026 · GĐ1 · Ocean Fresh Healthcare v0.2 · **Chờ duyệt bảng màu và chọn A/B/C. Chưa nghiệm thu.**

## Bản đang xem

- [Ba hướng trên điện thoại](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-213) và [máy tính](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=11-446) được dựng riêng, cùng tệp Figma. [Mở hồ sơ tại máy](../XEM-GD1.html) hoặc xem [đánh giá và kết quả kiểm](THIET_KE.md). Đề xuất B. C dùng mảng Aqua rõ nhất. Chưa xác nhận người giao việc mở được Figma.
- Chỉ thay đổi hướng trình bày. Giữ yêu cầu nghiệp vụ. Hình minh họa có nguồn trong tài liệu, không đại diện phòng khám. Giữ hai màu chữ trung tính theo đặc tả. Bảy cặp màu chữ và nền trên hai bảng đều đạt ngưỡng chữ thường 4,5:1, riêng nút Đặt lịch 5,36:1. Đã xem lại ảnh Figma, kiểm phông và tràn bố cục tĩnh. Chưa kiểm truy cập toàn diện.
- Chưa cập nhật Design System, AGENTS.md (bản sao AGENTS_NK.md) hay PROMPT_CODEX_NHA_KHOA.md. Chờ người giao việc duyệt rõ ràng bảng màu rồi cập nhật. Việc chọn concept độc lập với duyệt màu và nghiệm thu GĐ1.

## Hồ sơ từ v0.1

- Đọc toàn bộ hai tệp gốc từ Downloads. Thư mục dự án ban đầu trống. Giữ nguyên đặc tả và đặt bản sao AGENTS_NK.md thành AGENTS.md trong thư mục gốc NhaKhoa. Đã so khớp SHA-256 hai cặp tệp.
- [Sơ đồ trang và luồng](LUONG.md), [ERD](ERD.md), [máy trạng thái lịch và tình huống kiểm](TRANG_THAI_LICH.md), [câu hỏi](CAN_DIEN.md), [việc pháp lý cần hỏi](PHAP_LY_CAN_HOI.md) đang chờ duyệt. Năm sơ đồ Mermaid đã kết xuất.
- Firecrawl đọc ba trang công khai. [Figma](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT) đã có hai bảng [360](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-859) và [1280](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=2-1543), mỗi bảng ba khung đầu trang A/B/C. [Bản cũ](THIET_KE-v0.1.md) có nguồn, ảnh, mã khung, đánh giá và checklist. Đề xuất B, chưa có quyết định của người giao việc. Chưa xác minh người giao việc mở được file.
- Mở [hồ sơ xem nhanh](../XEM-GD1.html) bằng trình duyệt để đọc ảnh và sơ đồ tại máy. Tài liệu tĩnh, chưa có website hay tài khoản thử.

## Đang chờ và bước tiếp theo

Sau khi chốt bảng màu và chọn concept mới hoàn thiện một hướng. Cần bộ thành phần và biến, ba màn hình chính ở 360/768/1280, prototype đặt lịch, chat hai phía, trạng thái rỗng/lỗi/chờ và kiểm ba ngôn ngữ. Cập nhật phiên bản và liên kết rồi trình duyệt ERD, trạng thái, thiết kế và các quyết định còn mở. Không gắn tag gd1-xong hoặc chuyển GĐ2 khi chưa nghiệm thu. Sau nghiệm thu vẫn cần lệnh BẮT ĐẦU GĐ2.

Giả định chưa xác nhận gồm hỏi ẩn danh, giữ nguyên trạng thái khi đổi giờ, giữ cả hai người qua dọn ghế, cách xử lý vắng/kết thúc sớm và lịch đặt tại chỗ dưới 2 giờ. Chưa có tên, ảnh, giá, giờ hay nội dung y khoa đã duyệt. Chưa có ngoại lệ.

## Giới hạn kiểm tra

Node v24.21.0 có trên máy. Chưa tìm thấy mysql trong PATH hay dịch vụ Windows có tên MySQL, chưa kiểm cài đặt khác. Chưa chạy check, build, E2E, axe, đồng thời, sao lưu hay khôi phục vì chưa đến giai đoạn ứng dụng. Chưa kết luận tuân thủ pháp lý, chưa phát hành hay đổi quyền chia sẻ.
