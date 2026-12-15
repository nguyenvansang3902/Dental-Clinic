# Khi nghi tài khoản hoặc dữ liệu có vấn đề

## Việc cần làm ngay

1. Ngừng dùng thiết bị bị nghi ngờ. Báo trực tiếp cho chủ phòng khám qua một kênh đã biết. Chỉ ghi thời gian, tài khoản, thao tác bất thường và người tiếp nhận. Không gửi dữ liệu bệnh nhân, mật khẩu, mã xác thực, mã QR, tệp cấu hình hoặc mã khôi phục vào chat.
2. Từ một thiết bị tin cậy, mở **Tài khoản của tôi → Bảo mật**. Kết thúc phiên lạ. Nếu nghi mật khẩu bị lộ, đổi mật khẩu để kết thúc toàn bộ phiên. Chủ phòng khám có thể tạm khóa tài khoản bác sĩ phụ trong **Tài khoản**.
3. Nếu mất điện thoại, dùng mật khẩu và một mã khôi phục chưa sử dụng. Kết nối lại ứng dụng xác thực và cất bộ mã mới an toàn. Khi mất cả phương tiện khôi phục, liên hệ người phụ trách kỹ thuật và xác minh chủ tài khoản trực tiếp. Không chạy lại lệnh tạo chủ để vượt xác thực.
4. Nếu mất quyền chủ, nghi máy chủ hoặc khóa bị lộ, yêu cầu người phụ trách kỹ thuật cô lập môi trường bị ảnh hưởng, tạm ngừng tiếp nhận dữ liệu và giữ nguyên bằng chứng. Không xóa nhật ký, cơ sở dữ liệu hoặc khóa cũ. Không thử đăng nhập nhiều lần.

## Phối hợp xử lý

- Chủ phòng khám và kỹ thuật rà nhật ký, khoảng thời gian, phạm vi truy cập và phiên còn hoạt động. Giữ bản ghi gốc ở nơi hạn chế truy cập. Không chuyển dữ liệu cho bên ngoài khi chưa được phép.
- Xác định loại thông tin bị ảnh hưởng, phối hợp với người phụ trách pháp lý để quyết định nghĩa vụ thông báo theo tình huống. Xem [hồ sơ cần đối chiếu](PHAP_LY_CAN_HOI.md). Ghi từng quyết định và người chịu trách nhiệm.
- Lập kế hoạch thay thông tin xác thực bị lộ và thu hồi phiên. Khi cần đổi khóa dữ liệu, HMAC hoặc sao lưu, dùng phiên bản mới theo từng mục đích, giữ khóa cũ ở nơi bảo vệ riêng khi còn cần giải mã. Kiểm thử phục hồi trong môi trường cô lập trước khi thực hiện thay đổi đã được duyệt.
- Chỉ khôi phục hoạt động sau khi kiểm tra lại nguồn sự cố, quyền, dữ liệu, nhật ký và xác thực hai bước, có xác nhận của chủ phòng khám. Ghi nhận việc cần phòng ngừa tái diễn.

GĐ3 đang chạy cục bộ. Chưa có dịch vụ trực sự cố, kênh cảnh báo bên ngoài hoặc cơ chế khôi phục khi mất toàn bộ yếu tố xác thực. Quy trình này cần diễn tập trước khi vận hành.
