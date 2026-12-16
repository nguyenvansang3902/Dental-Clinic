# Sơ đồ dữ liệu đã nghiệm thu GĐ1

GĐ1 · v0.1 · 15/12/2026 · Thiết kế logic cho MySQL 8, InnoDB, utf8mb4 và Prisma. GĐ2 đã áp dụng [migration đầu tiên](../prisma/migrations/202612150001_init/migration.sql) trên cơ sở dữ liệu mẫu.

**Cách đọc** — Một lịch là một yêu cầu có mã riêng. Nhiều ô nhỏ cùng giữ người và ghế cho lịch đó. Lịch sử giữ lại thay đổi kể cả khi các ô được nhả. Ba hình dưới chia cùng một mô hình theo công việc. Tên lặp lại chỉ cùng một bảng. Một đầu có chân quạ cho phép nhiều bản ghi, vòng tròn cho phép thiếu, vạch đôi chỉ đúng một. PK là khóa chính, FK là liên kết, UK là giá trị duy nhất. Các trường liệt kê là phần cần duyệt, chưa phải lược đồ triển khai.

## 1. Giữ giờ cho người và ghế

```mermaid
erDiagram
    contacts ||--o{ appointments : "liên hệ"
    services ||--o{ appointments : "nhu cầu"
    services ||--o{ service_staff : "yêu cầu"
    staff ||--o{ service_staff : "đủ điều kiện"
    staff ||--o{ appointments : "khám chính"
    appointments ||--o{ appointment_slots : "giữ chỗ"
    staff ||--o{ appointment_slots : "chiếm giờ"
    chairs o|--o{ appointment_slots : "dùng ghế"
    appointments ||--|{ appointment_events : "lịch sử"
    staff o|--o{ working_hours : "ca làm"
    staff o|--o{ time_off : "nghỉ"
    chairs o|--o{ time_off : "khóa ghế"
    appointments {
        uuid id PK
        string code UK
        uuid contact_id FK
        uuid service_id FK
        uuid lead_staff_id FK
        string status
        datetime start_utc
        datetime end_utc
        datetime blocked_until_utc
        datetime warn_at_utc
        string source
        string locale
        blob patient_guardian_enc
        blob symptoms_enc
        datetime recall_due_utc
    }
    appointment_slots {
        uuid appointment_id FK
        uuid staff_id FK
        uuid chair_id FK "có thể trống"
        datetime slot_utc
        string duty
    }
    appointment_events {
        uuid id PK
        uuid appointment_id FK
        uuid actor_id FK
        string event_type
        blob change_enc
        datetime created_utc
        datetime notified_utc
    }
    services {
        uuid id PK
        string service_group
        int chair_minutes
        int cleanup_minutes
        string booking_mode
        bool needs_assistant
        bool visible
    }
    service_staff {
        uuid service_id FK
        uuid staff_id FK
        string duty
    }
```

- Trường uuid biểu thị định danh ngẫu nhiên, không phải tên kiểu gốc của MySQL. Mỗi bảng còn lại có khóa riêng trừ bảng liên kết. service_staff duy nhất theo dịch vụ, nhân viên và vai trò. Khám khi chưa rõ và khám tư vấn trước là nhu cầu hợp lệ. Lưu bản chụp phân công, ghế, thời lượng và dọn ghế khi xếp lịch để việc sửa dịch vụ sau này không đổi lịch cũ.
- Mỗi ô 15 phút có một dòng cho người làm chính kèm ghế, một dòng riêng cho người phụ nếu cần, ghế để NULL ở dòng phụ. Hai khóa duy nhất **(staff_id, slot_utc)** và **(chair_id, slot_utc)**. Bắt buộc ghế ở dòng chính, cấm bỏ trống người, kiểm bội số 15 phút. Đề xuất làm tròn tổng thời lượng lên ô, giữ cả người và ghế đến hết dọn. [Cần xác nhận](CAN_DIEN.md).
- Ví dụ giả định để kiểm mô hình, ca 30 phút và 15 phút dọn, có phụ. Ba ô của bác sĩ chính có ghế và ba ô của người phụ không ghi lặp ghế. Ca khác lấy cùng ghế hay một trong hai người đều xung đột. Nếu ca sau bắt đầu đúng cuối khoảng giữ thì không trùng.
- working_hours lưu ca theo thứ trong tuần, nhiều khoảng để trừ nghỉ trưa. time_off có khoảng bắt đầu/kết thúc và phạm vi toàn phòng, bác sĩ hay ghế. settings lưu múi giờ, giới hạn đặt, ngưỡng cảnh báo và giờ liên hệ. Ghế có trạng thái sử dụng. Giao diện dùng Asia/Ho_Chi_Minh, mốc thời gian lưu UTC.
- Mọi cách đặt dùng một giao dịch. Khóa hàng liên hệ theo chỉ mục điện thoại đã chuẩn hóa, kiểm hạn mức lịch chờ, kiểm ca nghỉ và khả năng phục vụ, ghi lịch, ô và sự kiện. Đổi lịch khóa bản ghi và tài nguyên theo thứ tự cố định, nhả ô cũ rồi chiếm ô mới trong cùng giao dịch. Xung đột hoàn tác toàn bộ, lịch cũ vẫn còn. Khóa nghỉ và đặt giờ dùng cùng cơ chế đồng bộ. Xem [quy tắc và tình huống kiểm](TRANG_THAI_LICH.md).

## 2. Người liên hệ, đồng ý và chat

```mermaid
erDiagram
    contacts ||--o{ consents : "lựa chọn"
    appointments o|--o{ consents : "ngữ cảnh"
    contacts o|--o{ conversations : "có thể ẩn danh"
    conversations o|--o{ appointments : "đặt từ chat"
    conversations ||--o{ messages : "trao đổi"
    messages ||--o{ attachments : "ảnh riêng"
    users o|--o{ messages : "nhân viên gửi"
    users o|--o{ sessions : "phiên quản trị"
    conversations o|--o{ sessions : "phiên chat"
    appointments ||--o{ appointment_links : "cấp lại"
    appointments o|--o{ booking_requests : "chống gửi lặp"
    contacts {
        uuid id PK
        blob name_enc
        blob phone_enc
        string phone_hmac UK
        blob email_enc
        string preferred_locale
    }
    consents {
        uuid id PK
        uuid contact_id FK
        uuid appointment_id FK
        string purpose
        string policy_version
        string decision
        datetime recorded_utc
    }
    messages {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
        string client_message_id
        string audience
        blob body_enc
        datetime created_utc
    }
    sessions {
        uuid id PK
        string token_hash UK
        string scope
        datetime expires_utc
        datetime revoked_utc
    }
    appointment_links {
        uuid appointment_id FK
        string token_hash UK
        datetime expires_utc
        datetime revoked_utc
    }
```

- contacts là đầu mối liên lạc, không lấy số điện thoại làm danh tính người khám. Đặt hộ lưu riêng người khám và thông tin giám hộ cần thiết. Dùng một đầu mối tính hạn mức cho cùng số, không để lộ dữ liệu các lịch khác. Từ GD4-local-2, lịch mới chỉ ghi một sự kiện PROCESS gồm phiên bản, thời gian và trạng thái đồng ý. Với REMINDER và MARKETING đã đăng ký trước đây, giữ lịch sử và chỉ ghi thêm khi khách rút từng lựa chọn. Nếu khách ẩn danh chưa cho phép đo lường thì không lưu UTM. Nguồn UTM hợp lệ gắn riêng vào lịch khi có đồng ý, không chứa thông tin cá nhân.
- booking_requests dùng khóa duy nhất theo phạm vi và mã gửi lại, băm nội dung yêu cầu, tham chiếu kết quả. Không cấp quyền đọc lịch qua khóa này. appointment_links chỉ lưu băm, có hạn, có thể thu hồi. Phiên quản trị và chat tách biệt, chỉ một chủ thể đúng phạm vi. Liên kết quản lý lịch không dùng chung với phiên chat.
- conversations lưu trạng thái mở/đóng, ngôn ngữ, nhãn, mốc đọc và mốc phản hồi đầu. Tin khách và ghi chú nội bộ khác đối tượng xem, lọc phía máy chủ kể cả luồng SSE. Duy nhất theo hội thoại và mã tin khách gửi. Ảnh chỉ lưu mã tệp riêng, kiểu và kích thước đã kiểm, ngoài vùng công khai. Phiên đúng hội thoại hoặc nhân viên được phép mới xem được.
- Dữ liệu nhạy cảm và ghi chú dùng AES-256-GCM, lưu phiên bản khóa và thông tin giải mã cần thiết tách khỏi khóa. Khóa HMAC, dữ liệu và sao lưu tách mục đích và môi trường. Không ghi bí mật hoặc dữ liệu liên hệ, triệu chứng, chat vào nhật ký.

## 3. Người vận hành, nội dung và giá

```mermaid
erDiagram
    users ||--o| staff : "hồ sơ bác sĩ"
    users ||--o{ posts : "soạn"
    users o|--o{ translations : "duyệt"
    users ||--o{ price_history : "thay đổi"
    users o|--o{ audit_logs : "thao tác"
    users o|--o{ settings : "cập nhật"
    services ||--o{ price_items : "gói và vật liệu"
    price_items ||--o{ price_history : "phiên bản"
    posts o|--o{ content_blocks : "phần bài viết"
    services o|--o{ content_blocks : "phần dịch vụ"
    price_items o|--o{ content_blocks : "ghi chú giá"
    staff o|--o{ content_blocks : "giới thiệu"
    content_blocks ||--o{ translations : "bản dịch"
    users {
        uuid id PK
        string role
        string password_hash
        blob totp_enc
        bool active
    }
    price_items {
        uuid id PK
        uuid service_id FK
        string mode
        string unit
        string price_type
        bigint min_vnd
        bigint max_vnd
        date valid_from
    }
    content_blocks {
        uuid id PK
        string page_key
        string block_key
        int vi_version
        text vi_source
        bool visible
    }
    translations {
        uuid block_id FK
        string locale
        int source_version
        string status
        uuid reviewer_id FK
        datetime reviewed_utc
        text translated_text
    }
```

- Một khối nội dung thuộc một đối tượng hoặc một trang độc lập. Giữ bản tiếng Việt có phiên bản, tác giả, người và ngày duyệt bài. Duy nhất bản dịch theo khối, ngôn ngữ, phiên bản gốc. Chỉ xuất REVIEWED khớp bản gốc. Sửa gốc chuyển bản cũ sang OUTDATED và dùng tiếng Việt kèm thông báo bản địa. Giá, số, đơn vị và thời gian lấy từ trường chung. Mẫu trả lời cũng phải duyệt.
- Giá nguyên VND, theo cố định/từ/khoảng, có đơn vị, gói, ghi chú, bảo hành nếu có. price_history lưu trước/sau, người đổi, thời điểm. Hoàn tác tạo bản ghi mới. Trang, khối, dịch vụ và giá đều phải qua lọc hiển thị. Yêu cầu báo giá gắn liên hệ và dòng giá, đề xuất dùng hội thoại có nhãn chờ báo giá, không đưa con số ra ngoài.
- users có OWNER hoặc ASSOCIATE. staff tách nghiệp vụ xếp lịch khỏi tài khoản. audit_logs chỉ thêm sự kiện tối thiểu, không lưu nguyên nội dung nhạy cảm. settings gồm cấu hình phòng khám, trạng thái trực và giới hạn vận hành, không chứa khóa. Đối chiếu lịch sử lịch và tin nhắn để tính yêu cầu, tỷ lệ xác nhận/đến/vắng, thời gian phản hồi và nguồn có đồng ý. Cần chốt mẫu số trước báo cáo.

Đủ 22 bảng chính mục 14. Ba bảng bổ sung cho quan hệ người thực hiện, liên kết bí mật và chống gửi lặp là service_staff, appointment_links và booking_requests. Đã tạo 25 bảng theo [lược đồ Prisma](../prisma/schema.prisma), kiểm hai chỉ mục chống trùng ở GĐ2. GĐ4 sẽ kiểm giao dịch và cạnh tranh đồng thời.

## Bổ sung GĐ3 · Xác thực

[Migration 202612150002_identity](../prisma/migrations/202612150002_identity/migration.sql) bổ sung hai bảng, nâng tổng số bảng nghiệp vụ và hệ thống từ 25 lên 27. Giữ quan hệ đã duyệt của lịch hẹn.

- Mỗi user có nhiều login_challenges dùng cho bước sau mật khẩu. Chỉ lưu mã băm có khóa, phiên bản xác thực, hạn và thời điểm đã dùng. Khóa TOTP khi thiết lập được mã hóa và xóa khỏi lần thử khi hoàn tất.
- Mỗi user có nhiều recovery_codes chỉ lưu HMAC và thời điểm đã dùng. Xác thực thiết bị mới bằng mã khôi phục sẽ thay bộ mã sau khi hoàn thành.
- users thêm trạng thái khóa tạm, lần TOTP gần nhất, phiên bản xác thực, mốc hết hạn mật khẩu tạm và chỉ mục duy nhất cho tài khoản chủ đầu tiên. sessions thêm thời điểm tạo, lần hoạt động cuối và mã thiết bị đã băm. audit_logs dùng quyền chỉ đọc và thêm cho ứng dụng.

## Bổ sung khi triển khai GĐ4

Migration `202612160001_booking` bổ sung số phiên bản và việc cần báo khách trên appointments, cờ ngừng dùng trên working_hours để giữ lịch sử ca, bảng deliveries cho hàng đợi thông báo và push_devices cho đăng ký thông báo đã mã hóa. Hai bảng mới tham chiếu định danh ở lớp ứng dụng. Giữ hai ràng buộc duy nhất trên appointment_slots. Giải phóng ô trong giao dịch, giữ nguyên bản ghi lịch và sự kiện. [Bằng chứng MySQL](KIEM_TRA_GD4.md).
