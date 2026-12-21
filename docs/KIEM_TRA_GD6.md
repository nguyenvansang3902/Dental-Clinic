# Vươn Tầm Smile · Bấm thử GĐ6

Ngày 17/12/2026. Đã kiểm tra trên máy Windows, chưa phát hành. [Xem ảnh trên điện thoại và máy tính](THIET_KE.md#đối-chiếu-gđ6). Đừng nhập thông tin người bệnh thật.

## Kiểm tra giao diện khách và quản trị

1. Mở [Dịch vụ](http://127.0.0.1:3105/vi/dich-vu) và [Bảng giá](http://127.0.0.1:3105/vi/bang-gia). Ban đầu 15 dịch vụ còn ẩn, chưa có giá chính thức. Xem [ảnh có giá thử](gd6/bang-gia-360.png) nếu muốn xem trước mà không động đến dữ liệu.
2. Trong [quản trị](http://127.0.0.1:3105/quan-tri), tài khoản chủ phòng khám chọn **Dịch vụ và giá**. Nếu muốn bấm thử, tạo một mục giả trên máy và bật hiển thị. Tại **Bảng giá**, thêm một gói với ngày hôm nay, chọn **Công khai**, xem trước rồi xác nhận. Tải lại trang khách, thử tìm không dấu và mở chi tiết. Chọn đặt lịch để xem nhu cầu đã chọn. Không cần gửi lịch.
3. Đổi dòng giá sang **Yêu cầu**, tải lại trang khách và bấm **Nhận báo giá**. Tên gói hiện riêng. Ô soạn trống hoặc giữ đúng lời khách đã nhập. Có thể hoàn tác trong **Lịch sử giá**. Tắt dịch vụ thử rồi tải lại đường dẫn chi tiết, trang báo không còn hiển thị.

4. Từ Cẩm nang, chọn một tình trạng và mở chat. Viết vài chữ rồi đóng chat và chọn tình trạng khác. Mở lại để kiểm tra bản nháp còn nguyên. Chọn đặt lịch trực tiếp sẽ không tự đính kèm nháp.
5. Trong **Bài viết**, chọn **Chuyên mục**. Hai mục Tin y tế và Ưu đãi dùng chung [Tin tức](http://127.0.0.1:3105/vi/tin-tuc). Thử lưu nháp, duyệt, lọc từng mục, ẩn bài và mở lại đường dẫn. Bài ẩn trả HTTP 404. [Giới thiệu](http://127.0.0.1:3105/vi/gioi-thieu) đứng đầu menu và liên kết tới hồ sơ bác sĩ.

6. Chủ phòng khám chọn **Dịch vụ và giá**, **Quảng cáo Bảng giá**. Kiểm tra từ chối ảnh ngang, xem trước ảnh dọc, điền mô tả, đăng và tải lại Bảng giá. Thử ẩn, hiện lại rồi thay bằng video dọc. Xác nhận bản xem trước chờ bấm phát. Từ trang chủ, bấm **Bảng giá**. Kiểm tra video tự phát tắt tiếng, có điều khiển và lặp lại. Thử tạm dừng rồi tải lại trang. Kiểm tra URL cũ sau khi thay hoặc ẩn trả 404. Thử trên kho kiểm tra riêng, không dùng hình bệnh nhân.

## Bằng chứng kiểm tra

- Để kiểm tra giới hạn dung lượng trong một phiên PowerShell riêng, đặt `$env:VTS_LARGE_PROMO='yes'` rồi chạy `npm.cmd run test:e2e -- tests/e2e/catalog.spec.ts -g BR-10`. Chromium tạo MP4 ngắn với khối `free` để đạt chính xác 125.829.120 byte. Đã kiểm tra tải lên, phát lại và xác nhận kích thước từ `Content-Range`. Khi tệp lớn hơn 1 byte, trình chọn tệp báo lỗi và ẩn nút đăng.

- Trên kho riêng, đã kiểm tra quyền chủ phòng khám và từ chối bác sĩ phụ tải quảng cáo. Đã tải ảnh PNG dọc, kiểm tra bản WebP và tỷ lệ trên ba chiều rộng. Máy chủ từ chối ảnh ngang và tệp giả định dạng. Đã thay ảnh bằng các video MP4 và WebM được tạo riêng trong Chromium. Cả hai tự phát tắt tiếng trên trang khách, chờ bấm phát khi xem trước và cho phép đọc từng phần với HTTP 206. Sau khi thay hoặc ẩn, đường dẫn cũ trả 404. Khi ẩn, cả mô tả và đường dẫn đều vắng trong HTML và RSC.

- Ngày 17/12/2026, đợt chỉnh trang khách và Tin tức đạt 44/44 Vitest và 44/44 Playwright. Sau tinh chỉnh hiển thị ảnh, kiểm lại danh mục 2/2 bài với thao tác duyệt qua giao diện quản trị, ESLint, TypeScript, 44/44 Vitest, audit, build và kiểm bản đóng gói đều đạt. Bài thử dùng kho riêng. Kiểm đường dẫn sai chuyên mục, bài nháp và tin bị ẩn trên cả HTML và RSC. Đã kiểm tra chat trống từ trang khách, giữ nháp khi đổi chủ đề và khi mở thông tin đã duyệt. Trong lượt kiểm toàn bộ, máy chủ thử có ghi nhận kết nối bị ngắt (ECONNRESET), không có bài thất bại.

- Mốc GĐ5 `c92d060` đã qua 3/3 bài chat khi kiểm tra lại, gồm cả tạo lịch từ hội thoại.
- GĐ6 dùng kho riêng `vts_checks`. [Bài BR-10](../tests/e2e/catalog.spec.ts) kiểm quyền khách, bác sĩ phụ và chủ phòng khám. Bác sĩ phụ chỉ lưu bài nháp, không được ghi giá hoặc duyệt đăng. Gửi thay đổi theo phiên bản cũ bị từ chối. Xem trước chưa đổi dữ liệu. Lưu thành công thay đổi giá trên trang khách và lưu lịch sử gắn với người thực hiện. Hoàn tác khôi phục mức cũ.
- Tìm số tiền dạng nguyên và có phân cách hàng nghìn, ghi chú và chuỗi riêng trong HTML và dữ liệu RSC trả về. Kiểm tra chế độ yêu cầu, ngày tương lai, giá ẩn, dịch vụ ẩn, trang bị tắt, khối và bài viết chưa duyệt. Tìm kiếm sử dụng cùng tập dữ liệu đã lọc. Link chi tiết, bài viết, trang bị tắt và lịch chọn sẵn dịch vụ bị ẩn trả HTTP 404. Kiểm tra phản hồi đường dẫn sitemap không chứa dịch vụ đã ẩn. Chưa có sitemap và dữ liệu cấu trúc để công bố ở GĐ6.
- `npm run test:booking` đạt. Với 20 yêu cầu đồng thời cùng giờ, 1 giữ chỗ và 19 bị từ chối do trùng. Kiểm tra bác sĩ chính, phụ tá, thời gian dọn ghế, giới hạn lịch chờ, chống gửi lặp, mốc 14 ngày và đổi hẹn đạt.
- Lần chạy trước tại mã nguồn `86d752b` đạt `npm run check` với 43/43 bài Vitest, ESLint và TypeScript không lỗi. npm audit không báo lỗ hổng. `npm run test:e2e` đạt 43/43 bài trong 2,7 phút, gồm cả các bước đặt lịch, chat và quản trị. Đã sửa lỗi thiếu nhãn khách ở màn hình cũ và chặn bấm Đăng xuất trước khi giao diện sẵn sàng. Một lần kiểm trang chủ bị ngắt do mã đang tải lại. Đã chạy lại toàn bộ trên mã ổn định.
- `npm run build` và `npm run test:build` đạt. Bản đóng gói trên cổng 3106 chặn truy cập kho nội dung cục bộ, không trả giá thử và không gửi yêu cầu đến API chat cục bộ. Bài kiểm tra bản đóng gói hiện kiểm ảnh minh họa tải được và ô chat trống khi mở Bảng giá.
- Xem thêm [giới hạn](HAN_CHE.md), [thông tin cần xác nhận](CAN_DIEN.md) và [hướng dẫn quản trị](../VAN-HANH.md#dịch-vụ-giá-và-nội-dung).
