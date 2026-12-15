# Vươn Tầm Smile · Trạng thái GĐ1

**15/12/2026 · Bản 0.3 · Đã duyệt màu Ocean Fresh Healthcare và chọn B. Chưa nghiệm thu GĐ1.**

[Mở hồ sơ](../XEM-GD1.html) · [Bấm thử](../BAM-THU-GD1.html) · [Trang chủ Figma](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=17-315) · [Quốc kỳ và ngôn ngữ](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=19-315) · [Design System](https://www.figma.com/design/OXxbeZMTjqNlSxsVceDUnT?node-id=16-315) · [Chỉ mục 7 bảng, nguồn và checklist](THIET_KE.md)

## Đã làm

- Đã đọc toàn bộ hai tệp gốc. Cập nhật AGENTS_NK.md và PROMPT_CODEX_NHA_KHOA.md trong Downloads cùng các bản trong dự án. Bản quy tắc trong dự án có tên AGENTS.md. Đã ghi tên phòng khám Vươn Tầm Smile, bác sĩ chính kiêm chủ phòng khám Văn Thành Lâm, quốc kỳ đi cùng ngôn ngữ, Docker tùy chọn và quyết định chọn hướng B.
- Giai đoạn khảo sát dùng Firecrawl đọc ba trang công khai. Đã lưu [bản 0.1](THIET_KE-v0.1.md) và [ba phương án Ocean Fresh 0.2](THIET_KE-v0.2.md). Phát triển tiếp một hướng B.
- Figma có 35 biến, 14 kiểu chữ, 4 nhóm biến thể, 25 thành phần gốc và 7 bảng ở 360, 768 và 1280 px. Đã mở tệp qua Chrome, xem được trang chủ cùng menu ba ngôn ngữ kèm cờ. Chưa thay đổi quyền chia sẻ.
- Đã thử chuyển khung trên máy cho đặt lịch, chat khách, xác nhận và báo khách, lập yêu cầu từ hộp chat, ba ngôn ngữ và các lựa chọn đồng ý độc lập. Kiểm tra này áp dụng cho bản minh họa. Không có tài khoản thử hay dữ liệu bệnh nhân thật.
- Đã chuẩn bị [sơ đồ trang và luồng](LUONG.md), [ERD](ERD.md), [máy trạng thái lịch](TRANG_THAI_LICH.md), [câu hỏi](CAN_DIEN.md) và [nội dung cần hỏi pháp lý](PHAP_LY_CAN_HOI.md). Hồ sơ xem nhanh có năm sơ đồ.

## Đang dở và bước tiếp theo

1. Công cụ chỉnh sửa Figma MCP hết hạn mức Starter. Trình duyệt đang xem với quyền khách. Khi có quyền chỉnh sửa tại trình duyệt hoặc hạn mức công cụ, nối luồng đặt lịch, chat khách và hộp chat bác sĩ trong Figma, đối chiếu với thành phần gốc và kiểm dấu tích ô đã chọn 16:415. Các khung nhập hiện là lớp rời. Chưa kiểm đầy đủ chế độ Present. Bản bấm thử chỉ hỗ trợ xem, chưa được duyệt thay thế.
2. Chờ người giao việc xem, duyệt thiết kế hoàn chỉnh, ERD, máy trạng thái và các điểm cần xác nhận. Chưa có ngoại lệ được duyệt. Chưa gắn thẻ hoàn thành. Chỉ chuyển giai đoạn sau nghiệm thu và lệnh BẮT ĐẦU GĐ2.

## Giả định và giới hạn

- Dùng cờ Vương quốc Anh cho English. Bản tiếng Anh và Trung giản thể vẫn là mẫu DRAFT. Còn thiếu ảnh, nhận diện chính thức, giờ, giá, hồ sơ pháp lý, nội dung y khoa và bản dịch đã duyệt.
- Giả định đang đợi quyết định gồm hỏi ẩn danh, giữ trạng thái khi đổi giờ, giữ cả hai người qua dọn ghế, vắng hoặc kết thúc sớm, tiếp nhận tại chỗ dưới hai giờ. Chi tiết ở [danh sách cần chốt](CAN_DIEN.md).
- Đã kiểm tra phiên bản Node v24.21.0 và Docker CLI 29.9.2. Không khởi động Docker, không thay cấu hình. Chưa thấy MySQL trong PATH hoặc tên dịch vụ Windows. GĐ1 chỉ gồm thiết kế và tài liệu. Chưa chạy check, build, E2E ứng dụng, axe, kiểm đồng thời, sao lưu hay khôi phục. Chưa phát hành.
