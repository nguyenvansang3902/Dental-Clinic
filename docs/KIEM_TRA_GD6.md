# Vươn Tầm Smile · Bấm thử GĐ6

Ngày 17/12/2026. Đã kiểm tra trên máy Windows, chưa phát hành. [Xem ảnh trên điện thoại và máy tính](THIET_KE.md#đối-chiếu-gđ6). Đừng nhập thông tin người bệnh thật.

## Ba cách kiểm tra

1. Mở [Dịch vụ](http://127.0.0.1:3105/vi/dich-vu) và [Bảng giá](http://127.0.0.1:3105/vi/bang-gia). Ban đầu 15 dịch vụ còn ẩn, chưa có giá chính thức. Xem [ảnh có giá thử](gd6/bang-gia-360.png) nếu muốn xem trước mà không động đến dữ liệu.
2. Trong [quản trị](http://127.0.0.1:3105/quan-tri), tài khoản chủ phòng khám chọn **Dịch vụ và giá**. Nếu muốn bấm thử, tạo một mục giả trên máy và bật hiển thị. Tại **Bảng giá**, thêm một gói với ngày hôm nay, chọn **Công khai**, xem trước rồi xác nhận. Tải lại trang khách, thử tìm không dấu và mở chi tiết. Chọn đặt lịch để xem nhu cầu đã chọn. Không cần gửi lịch.
3. Đổi dòng giá sang **Yêu cầu**, tải lại trang khách và bấm **Nhận báo giá**. Tên gói đi theo lời nhắn, khách tự quyết định khi gửi. Có thể hoàn tác trong **Lịch sử giá**. Tắt dịch vụ thử rồi tải lại đường dẫn chi tiết, trang báo không còn hiển thị.

## Bằng chứng kiểm tra

- Mốc GĐ5 `c92d060` đã qua 3/3 bài chat khi kiểm tra lại, gồm cả tạo lịch từ hội thoại.
- GĐ6 dùng kho riêng `vts_checks`. [Bài BR-10](../tests/e2e/catalog.spec.ts) kiểm quyền khách, bác sĩ phụ và chủ phòng khám. Bác sĩ phụ chỉ lưu bài nháp, không được ghi giá hoặc duyệt đăng. Gửi thay đổi theo phiên bản cũ bị từ chối. Xem trước chưa đổi dữ liệu. Lưu thành công thay đổi giá trên trang khách và lưu lịch sử gắn với người thực hiện. Hoàn tác khôi phục mức cũ.
- Tìm số tiền dạng nguyên và có phân cách hàng nghìn, ghi chú và chuỗi riêng trong HTML và dữ liệu RSC trả về. Kiểm tra chế độ yêu cầu, ngày tương lai, giá ẩn, dịch vụ ẩn, trang bị tắt, khối và bài viết chưa duyệt. Tìm kiếm sử dụng cùng tập dữ liệu đã lọc. Link chi tiết, bài viết, trang bị tắt và lịch chọn sẵn dịch vụ bị ẩn trả HTTP 404. Kiểm tra phản hồi đường dẫn sitemap không chứa dịch vụ đã ẩn. Chưa có sitemap và dữ liệu cấu trúc để công bố ở GĐ6.
- `npm run test:booking` đạt. Với 20 yêu cầu đồng thời cùng giờ, 1 giữ chỗ và 19 bị từ chối do trùng. Kiểm tra bác sĩ chính, phụ tá, thời gian dọn ghế, giới hạn lịch chờ, chống gửi lặp, mốc 14 ngày và đổi hẹn đạt.
- Lần chạy cuối tại mã nguồn `86d752b` đạt `npm run check` với 43/43 bài Vitest, ESLint và TypeScript không lỗi. npm audit không báo lỗ hổng. `npm run test:e2e` đạt 43/43 bài trong 2,7 phút, gồm cả các bước đặt lịch, chat và quản trị. Đã sửa lỗi thiếu nhãn khách ở màn hình cũ và chặn bấm Đăng xuất trước khi giao diện sẵn sàng. Một lần kiểm trang chủ bị ngắt do mã đang tải lại. Đã chạy lại toàn bộ trên mã ổn định.
- `npm run build` và `npm run test:build` đạt. Bản đóng gói trên cổng 3106 chặn truy cập kho nội dung cục bộ, không trả giá thử và không gửi yêu cầu đến API chat cục bộ. Kiểm tra trực tiếp trên cổng 3105 với chiều rộng 360 px cho thấy cả 7 trang đều mở được, lời nhắn gợi ý có thể sửa và vẫn còn sau khi đóng và mở lại chat trên cùng trang.
- Xem thêm [giới hạn](HAN_CHE.md), [thông tin cần xác nhận](CAN_DIEN.md) và [hướng dẫn quản trị](../README.md#dịch-vụ-giá-và-nội-dung).
