# Một yêu cầu đặt lịch đi đến đâu?

GĐ1 · v0.1 · Đã nghiệm thu máy trạng thái ở GĐ1. Sơ đồ là bản đọc nhanh. Bảng bên dưới là nơi quy định chuyển trạng thái trong hồ sơ này. Các nhánh chi tiết chưa chốt được ghi ở cuối.

```mermaid
stateDiagram-v2
    direction TB
    state "Chờ xác nhận · đã giữ chỗ" as PENDING
    state "Đã xác nhận" as CONFIRMED
    state "Đã đến" as ARRIVED
    state "Đã hoàn thành" as COMPLETED
    state "Từ chối" as REJECTED
    state "Khách hủy" as CANCELLED_BY_PATIENT
    state "Phòng khám hủy" as CANCELLED_BY_CLINIC
    state "Vắng" as NO_SHOW
    state "Hết hạn" as EXPIRED
    [*] --> PENDING : Gửi hợp lệ
    PENDING --> CONFIRMED : Bác sĩ xác nhận
    CONFIRMED --> ARRIVED : Tiếp nhận
    ARRIVED --> COMPLETED : Kết thúc
    PENDING --> REJECTED
    PENDING --> EXPIRED
    PENDING --> CANCELLED_BY_PATIENT
    CONFIRMED --> CANCELLED_BY_PATIENT
    CONFIRMED --> CANCELLED_BY_CLINIC
    CONFIRMED --> NO_SHOW
```

**Ví dụ cần duyệt** — Một lịch chờ đã qua bốn giờ làm việc nhưng chưa tới giờ hẹn vẫn chiếm chỗ. Bác sĩ thấy cảnh báo, khách khác chưa thể lấy giờ này. Chỉ khi đã qua giờ hẹn hoặc có thao tác hết hạn hợp lệ mới được nhả chỗ theo BR-05.

| Từ | Thao tác hợp lệ và bên thực hiện | Đến | Chỗ và việc tiếp theo |
|---|---|---|---|
| Chưa có | Khách gửi, hoặc nhân viên tạo từ chat, điện thoại hay tại chỗ | PENDING | Giữ toàn bộ ô trong giao dịch, trả một mã, báo hai người |
| PENDING | Một trong hai bác sĩ xác nhận một chạm | CONFIRMED | Giữ ô, tạo việc báo khách |
| PENDING | Bác sĩ từ chối có lý do và gợi ý giờ khác | REJECTED | Nhả ô, tạo việc báo khách |
| PENDING | Qua giờ hẹn hoặc nhân viên chủ động đánh dấu hết hạn | EXPIRED | Kiểm lại vẫn chờ, nhả ô và ghi lý do |
| PENDING, CONFIRMED | Khách dùng liên kết riêng còn hạn, còn ít nhất 3 giờ | CANCELLED_BY_PATIENT | Nhả ô, ghi lịch sử. Dưới 3 giờ hướng dẫn gọi, không tự hủy |
| CONFIRMED | Phòng khám hủy sau liên hệ | CANCELLED_BY_CLINIC | Nhả ô, ghi lý do và theo dõi báo khách |
| CONFIRMED | Người phụ trách tiếp nhận khách | ARRIVED | Giữ chỗ |
| CONFIRMED | Nhân viên xác minh khách vắng sau mốc cho phép | NO_SHOW | Lưu lịch sử, đề xuất giữ đến hết khung đã phân bổ |
| ARRIVED | Nhân viên ghi nhận đã khám xong | COMPLETED | Chừa đủ thời gian dọn, tùy chọn đặt nhắc tái khám. Tra cứu hết hạn sau 14 ngày từ sự kiện này. Giữ nguyên trạng thái COMPLETED và lịch sử |
| PENDING, CONFIRMED | Đổi sang giờ còn khả dụng | Giữ nguyên trạng thái theo đề xuất | Giữ mã, ghi cũ/mới, đổi ô nguyên tử, tạo việc báo khách |

Đổi giờ là sự kiện trên lịch. Đề xuất bảo toàn xác nhận khi đổi được giờ, cần chủ phòng khám chốt cách xử lý khách tự đổi. Khi còn chờ mà phòng khám không nhận, đề xuất dùng từ chối. Lịch đến trực tiếp vẫn qua các bước xác nhận và tiếp nhận. Không tự bỏ giới hạn đặt trước cho nhân viên khi chưa chốt ngoại lệ.

Từ chối mọi chuyển khác, kể cả nhảy từ chờ sang đã khám, hủy sau khi đã đến, mở lại lịch đã kết thúc, hoặc xác nhận lịch đã hết hạn. Khóa lịch và kiểm trạng thái hiện tại trước khi ghi. Mỗi lần chuyển hợp lệ ghi một sự kiện, người thực hiện, thời điểm và lý do khi cần. Hết ngưỡng cảnh báo, đánh dấu đã báo và tạo nhắc tái khám đều không phải trạng thái lịch mới. Không xóa lịch sử để nhả ô.

## Các tình huống phải kiểm khi có ứng dụng

| Mã | Thao tác và kết quả mong đợi |
|---|---|
| BR-01 | Gửi đồng thời 20 yêu cầu độc lập cho đúng một bác sĩ, ghế và giờ. Đúng một thành công. Thử trùng ghế khác người, trùng người khác ghế, chồng một phần, đổi sang giờ vừa bị lấy phải giữ nguyên lịch cũ. |
| BR-02 | Ca có phụ tá khóa cả hai, người phụ không nhận ca khác dù ghế còn trống. |
| BR-03 | Loại ca ngoài giờ, giờ nghỉ, ngày khóa, lịch đã giữ và thời gian dọn. Kiểm ranh giới ngày giờ Việt Nam và UTC. |
| BR-04 | Thử đúng 2 giờ, đúng 60 ngày và hai phía của từng mốc, sau đó thay cấu hình. Chỉ giờ trong hạn mới chọn được. |
| BR-05 | Cảnh báo sau 4 giờ làm việc, loại khoảng nghỉ. Chưa qua giờ hẹn vẫn giữ chỗ nếu chưa ai bấm hết hạn. Khi xác nhận và hết hạn cùng lúc chỉ một chuyển hợp lệ. |
| BR-06 | Cùng số ở nhiều cách viết, cả khi gửi đồng thời, tối đa hai lịch chờ. Có hạn tần suất, bẫy bot và chỉ hiện CAPTCHA nếu nghi ngờ. |
| BR-07 | Mã chỉ mở tóm tắt. Kiểm đúng hạn 14 ngày, giữ mã khi đổi giờ. Thử bằng số, liên kết sai, hết hạn, đã cấp lại và liên kết lịch khác. Không đọc được dữ liệu trái quyền. Kiểm hủy sát mốc 3 giờ. |
| BR-08 | Gửi đúp hoặc thử lại sau mất mạng với cùng khóa chỉ có một mã, một lần giữ, một lần báo. Cùng khóa nhưng đổi nội dung phải bị từ chối. |
| BR-09 | Bác sĩ nghỉ đột xuất thì chặn đặt mới, liệt kê lịch cần gọi kể cả ca phụ. Không tự hủy. |
| BR-10 | Ngoài máy trạng thái lịch. Khi ẩn, loại khỏi HTML, JSON, RSC, tìm kiếm, sitemap, dữ liệu cấu trúc và cache. Kiểm URL trả 404 và tìm chuỗi giá trong phản hồi thô. |

Cần thử toàn bộ cặp trạng thái hợp lệ và bị cấm, quyền của từng vai trò, đường khách đặt → bác sĩ phụ xác nhận → khách đổi → đến khám → hoàn tất → nhắc tái khám, và tạo lịch từ chat. **Chưa kiểm** các hành vi trên. Chưa có ứng dụng ở GĐ1.

## Đối chiếu GĐ4 ngày 16/12/2026

Trạng thái kiểm ở trên thuộc hồ sơ GĐ1. Bảng chuyển đang chạy trong [rules.ts](../src/booking/rules.ts). [Báo cáo GĐ4](KIEM_TRA_GD4.md) ghi kết quả BR-01 đến BR-09. Đổi giờ giữ nguyên mã, bác sĩ và trạng thái. Lịch chờ quá giờ hẹn được xử lý tại giao dịch kế tiếp. Khung giờ khóa không tự hủy các lịch cũ và chặn xác nhận khi còn bị ảnh hưởng. Các ngoại lệ chờ chốt ở [giới hạn](HAN_CHE.md).
