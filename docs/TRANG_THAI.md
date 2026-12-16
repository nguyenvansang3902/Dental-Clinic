# GĐ4 · Đang làm đặt lịch

Ngày 16/12/2026 đã nghiệm thu GĐ3 tại `9a8c9ae`. Mốc 1 đã chạy trên MySQL, 20 yêu cầu cùng giờ chỉ giữ một chỗ. Vitest đạt 33/33. Mốc 2 và 3 đã nối luồng khách với Hôm nay. Mốc 4 đã chạy đường vàng trên Chromium mô phỏng điện thoại và thử khóa ca phụ. Đang kiểm thêm các tình huống phụ và bản build. Tiếp theo là luồng khách, màn bác sĩ và kiểm thử đồng thời. Giữ trạng thái khi đổi, áp dụng cùng giới hạn cho nhân viên. Chưa có giờ làm thật. Chưa nghiệm thu GĐ4.

# Vươn Tầm Smile · Đã nghiệm thu GĐ3

**15/12/2026 · Người giao việc đã nghiệm thu GĐ2 và yêu cầu bắt đầu GĐ3.** Mốc `gd2-xong` tại `4fc5bc6`. Phần triển khai và tự kiểm GĐ3 đã xong trên máy phát triển. Ngày 16/12/2026 người giao việc xác nhận nghiệm thu GĐ3 và yêu cầu tiếp tục GĐ4. Mốc `gd3-xong` lưu bản đã duyệt.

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
