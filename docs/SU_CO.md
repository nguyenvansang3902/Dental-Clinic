# Khi nghi tài khoản hoặc dữ liệu có vấn đề

## Đọc cảnh báo trong quản trị · GĐ10A

Đăng nhập và mở **Tài khoản của tôi → Bảo mật**. Khi trang hiển thị, hệ thống kiểm tra lại mỗi 45 giây. Tác vụ đọc thông báo không gia hạn phiên. Không có người mở trang thì không có thông báo gửi ra ngoài.

1. **Nhiều lần xác thực sai.** Có ít nhất 5 sự kiện sai hoặc khóa trong 10 phút. Với chủ phòng khám, con số có thể đến từ nhiều tài khoản. Xem Nhật ký để đối chiếu thời điểm và người trực. Cảnh báo này chưa đủ để kết luận tài khoản bị chiếm.
2. **Thiết bị hoặc thao tác lạ.** Xem 5 thông báo gần nhất trong 24 giờ, kiểm tra các phiên đang mở. Kết thúc phiên lạ của mình và đổi mật khẩu trên thiết bị tin cậy. Báo trực tiếp cho chủ phòng khám nếu tài khoản phụ có vấn đề để tạm khóa và xác minh. Không gửi mã xác thực.
3. **Kết quả sao lưu đã cũ.** Nếu thiếu kết quả hôm nay theo giờ Việt Nam, kết quả quá 90 phút hoặc đồng hồ sai, kiểm tra giờ máy, kiểm tra tác vụ `node scripts/backup.mjs watch` và kiểm tra lại sau khi tác vụ chạy. Có thể chạy `npm.cmd run db:verify-backup` để xác minh ngay.
4. **Kiểm tra sao lưu thất bại.** Giữ nguyên cả hai thư mục, tệp `.env` và kho khóa Windows. Không tạo khóa thay thế hoặc xóa bản cũ để hết cảnh báo. Kiểm tra dung lượng, quyền đọc và tài khoản Windows. Nếu khóa không khớp, dừng và báo kỹ thuật. Chỉ thử phục hồi trong môi trường cô lập.

Khiên xanh cho biết hai bản cùng ngày đã qua kiểm tra tệp ở thời điểm hiển thị. Đó không phải thời điểm sao lưu mới hoặc bằng chứng đã phục hồi thành công. Cần diễn tập riêng như dưới đây.

## Sao lưu, giữ khóa và khôi phục · GĐ8

Trên máy Windows phát triển, mỗi môi trường `demo` và `checks` có ba khóa V1 riêng cho mã hóa nội dung, HMAC và sao lưu. Không dùng những khóa này ở môi trường khác. Tệp cấu hình cục bộ chứa bí mật phục vụ ứng dụng, tuyệt đối không gửi tệp này hoặc đưa vào Git, nhật ký hay bản sao lưu. Người vận hành cần giới hạn quyền đọc bằng ACL của Windows. Khi sao lưu lần đầu, công cụ lưu bản phục hồi khóa qua DPAPI CurrentUser tại `%LOCALAPPDATA%\VTS-Keyring`, bên ngoài kho mã và hai thư mục sao lưu. Dừng nếu phát hiện khóa V1 không khớp. DPAPI ở đây lệ thuộc tài khoản Windows hiện tại. Mất máy hoặc tài khoản có thể khiến cả hai bản dữ liệu không đọc được.

1. Đối chiếu ngày và trạng thái ở `private/backup-status.txt`. Nếu báo lỗi, giữ nguyên bản tốt gần nhất. Kiểm tra dung lượng, Docker và quyền tài khoản. Chỉ lưu tên bước lỗi, không in biến môi trường hay dữ liệu.
2. Với dữ liệu giả, dùng `npm run db:restore -- --replica` để thử bản thứ hai hoặc thêm `--checks` cho kho kiểm thử và mã thư mục để chỉ rõ mốc. Công cụ đọc khóa khôi phục, xác thực bản sao, nạp vào MySQL tạm không nối mạng, kiểm tra lại dữ liệu và đối chiếu tệp. Mặc định dừng và gỡ container tạm sau khi kiểm. Không ghi đè kho đang chạy. Muốn kiểm tra lâu hơn, thêm `--keep`, sau đó dùng `docker stop` với đúng tên container cô lập được in ra. Không trỏ website vào dữ liệu khôi phục.
3. Với sự cố thực tế, chủ phòng khám chỉ định người xử lý và quyết định thời điểm phục hồi. Cô lập môi trường lỗi, bảo toàn bằng chứng, xác định bản sạch và thử phục hồi riêng. Đối chiếu số lịch, trạng thái, tin, ảnh, quyền và dữ liệu phát sinh sau mốc sao lưu. Chỉ chuyển hệ thống sau khi có phê duyệt và kế hoạch quay lui. Không tự ghi đè hay xóa dữ liệu.
4. Trước vận hành thật, dùng kho khóa riêng có phân quyền và nhật ký, có đường phục hồi độc lập nếu mất máy. Khi đổi khóa, lập phiên bản mới theo từng mục đích. Cho phép đọc phiên bản cũ trong quá trình chuyển, ghi mới bằng khóa mới, tái mã hóa dữ liệu và lập lại chỉ mục HMAC có kiểm tra. Thử phục hồi cả bản mới lẫn bản cũ trước khi chuyển. Giữ khóa cũ cho tới khi không còn dữ liệu phụ thuộc và được duyệt xử lý. Công cụ cục bộ hiện chỉ hỗ trợ V1.
5. Khi nghi lộ khóa, khóa ngay quyền truy cập bị ảnh hưởng, ngừng ghi bằng khóa nghi lộ, thu hồi phiên liên quan, kiểm kê dữ liệu và bản sao có thể bị ảnh hưởng. Chủ phòng khám phê duyệt thay khóa theo phạm vi, xử lý thông báo và ghi nhận sự cố. Không thay hoặc hủy khóa thật tự động.

Tham khảo [quản lý khóa của OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html) và [tài liệu mysqldump của MySQL](https://dev.mysql.com/doc/refman/8.4/en/mysqldump.html).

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
