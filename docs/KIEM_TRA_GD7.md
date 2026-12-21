# Bấm thử GĐ7 · Duyệt bản dịch

Dùng dữ liệu giả trên máy phát triển. Không nhập thông tin cá nhân hay nội dung chưa được phép công bố. Các ảnh ở [hồ sơ thiết kế](THIET_KE.md#đối-chiếu-gđ7) gồm trang chủ chụp tại cổng 3105 và các cảnh duyệt chụp từ kho kiểm thử riêng.

## Kiểm tra thao tác đổi ngôn ngữ tại cổng 3105

Từ [trang chủ](http://127.0.0.1:3105/vi), chọn English (US) hoặc 简体中文. Kiểm tiêu đề, menu, ô nhập chat, lịch hẹn và các bước chọn giờ. Máy phát triển đã bật [xem trước](../VAN-HANH.md#xem-trước-giao-diện-trên-máy) cho câu giao diện chưa qua biên tập. Tắt xem trước khi cần kiểm tra đúng quy tắc duyệt của bản phát hành.

## Bổ sung ngày 20/12/2026

- Trên cổng 3105, kiểm trực tiếp khi đổi từ tiếng Việt sang English (US) có cờ Mỹ và 简体中文 có cờ Trung Quốc. Kiểm tên Van Thanh Lam trong phần mở đầu, hồ sơ, giới thiệu, đặt và tra lịch. Khi quay về tiếng Việt, hồ sơ vẫn mang tên Văn Thành Lâm. Không chuyển tên do khách nhập hay nội dung hội thoại.
- `node scripts/preview-languages.mjs` kiểm 360, 390, 640, 768, 1024 và 1280 px, gồm ô chat, nút đặt, trang giá, tiêu đề, giờ AM/PM và phản hồi 404 cho dịch vụ không hiển thị. Phần tra mã ở cổng này dùng phản hồi giả. Kho kiểm thử độc lập kiểm cả luồng có ghi MySQL.
- Đối chiếu [ảnh các khổ màn hình](THIET_KE.md#đối-chiếu-gđ7) và [kết quả tích hợp](KIEM_TRA_GD8.md).

## Ba bước kiểm tra

1. Mở [Tin tức tiếng Anh](http://127.0.0.1:3105/en/tin-tuc?loai=offer). Chọn quốc kỳ Trung Quốc và 简体中文. Trang vẫn ở mục ưu đãi. Nếu chưa duyệt, phần nội dung đó giữ tiếng Việt kèm thông báo ngắn ở đầu trang.
2. Vào [Quản trị](http://127.0.0.1:3105/quan-tri) bằng tài khoản chủ phòng khám đã thiết lập trên máy. Mở **Dịch vụ và giá**, chọn **Bản dịch**. Chọn 简体中文, nhóm **Danh mục**, tìm “Nha khoa Vươn Tầm Smile”. Kiểm hai cột. Với nội dung đã xác nhận, bấm **Duyệt bản dịch**. Kiểm người duyệt, thời điểm và tải lại [Giới thiệu](http://127.0.0.1:3105/zh/gioi-thieu). Bấm **Lưu nháp** để đưa phần đó về tiếng Việt. Khi bản tiếng Việt được chỉnh, nội dung sang **Cần duyệt lại**. Chỉ duyệt từng mục sau khi đối chiếu.
3. Trong trang **Bản dịch**, chọn **Xuất CSV**, nhập mật khẩu và mã xác thực mới ngay trên máy. Tệp có từng mục, phiên bản, nội dung gốc, bản dịch của ngôn ngữ đang chọn, trạng thái và người duyệt. Không chuyển tệp nếu chưa được phép. Bác sĩ phụ không có quyền duyệt hoặc xuất.

## Bằng chứng kỹ thuật

- Đối chiếu mọi đường dẫn của 437 chuỗi giao diện, gồm cả danh sách, với từng tệp nháp. Dùng [thuật ngữ](THUAT_NGU.md) cho danh mục mẫu. Các bản dịch do hệ thống soạn sẵn giữ trạng thái nháp. Nội dung động đi theo từng trường của dịch vụ, gói giá, bài viết, khối trang và mô tả quảng cáo. Bảng giá lấy số tiền, loại và ngày hiệu lực từ bộ dữ liệu chung.
- Trong kiểm thử riêng, đã lưu nháp, kiểm tra HTML và dữ liệu điều hướng không chứa câu nháp, duyệt qua giao diện, đối chiếu chữ Trung và tên người duyệt, đưa về nháp rồi kiểm lại. Đã thử chặn khách và bác sĩ phụ, chặn lưu khi dữ liệu thay đổi, chặn mất biến định dạng, thử xuất bảng và chặn mã xác thực dùng lại.
- BR-10 kiểm riêng khối Điều khoản bằng tiếng Anh. Bản dịch đã duyệt xuất hiện. Sửa bản gốc làm tăng số phiên bản, chuyển bản dịch sang OUTDATED và dùng lại nguyên văn tiếng Việt. Hoàn tác văn bản gốc cũng không tự khôi phục trạng thái duyệt cũ.
- Dữ liệu kiểm thử ở vts_checks, tách khỏi kho bấm thử vts_demo. Duyệt trong kiểm thử chỉ để xác minh luồng. Kho vận hành cần người biết tiếng và bác sĩ kiểm nội dung trước khi đưa vào sử dụng.

## Kiểm lại sau phản hồi về nút đổi ngôn ngữ · d4daa50

Chạy bằng Chromium tại cổng 3105 sau khi bật xem trước. Kiểm chữ sau khi chọn ngôn ngữ, mở chat, tra cứu, bước đầu đặt lịch, chọn giờ và đổi lại tiếng Việt trên trang Bảng giá. Không gửi tin và không tạo lịch. Kiểm tra 6 độ rộng từ 360 đến 1280 px, axe không có lỗi serious hoặc critical tại 360, 768 và 1280 px. Bản đóng gói không dùng bộ câu xem trước. Bộ Playwright có 4 bài gián đoạn khi trình duyệt báo ERR_NETWORK_IO_SUSPENDED. Chạy lại đủ 4 bài đều đạt.

```text
node scripts/preview-languages.mjs
en OK
zh OK
npm run check
Tests  48 passed (48)
found 0 vulnerabilities
npm run test:e2e
4 failed
41 passed (9.5m)
npm run test:e2e -- --last-failed
4 passed (24.3s)
npm run build
✓ Compiled successfully in 849ms
npm run test:build
Trang chủ • 360px • localhost { lcp: 192, cls: 0, KB: 453, external: 0 }
Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build
```

## Kết quả chạy ngày 19/12/2026

Đã sửa lỗi kiểm tra tiêu đề lúc chuyển trang bằng cách trả tiêu đề cùng HTML ban đầu. Bài kiểm thử đợi đúng tiêu đề trước khi chạy axe. Trích đầu ra sau khi sửa trên mã nguồn `25eb3f6`.

```text
npm run check
Test Files  8 passed (8)
Tests  47 passed (47)
found 0 vulnerabilities

npm run test:e2e
ok 44 tests\e2e\language.spec.ts:52:1 › GĐ7 • duyệt từng câu, quyền, CSV và giữ trang khi đổi ngôn ngữ (21.8s)
45 passed (4.4m)

npm run build
✓ Compiled successfully in 3.2s
✓ Generating static pages using 15 workers (11/11) in 855ms

npm run test:build
Trang chủ • 360px • localhost { lcp: 1836, cls: 0, KB: 452, external: 0 }
Đạt • CSP, trang chủ, đặt lịch mẫu, chặn Admin ở bản build
```

Trên cổng 3105, kiểm tra thêm ở 360 px với trang chủ, đặt lịch, giới thiệu, tin tức và đăng nhập quản trị. Cả năm trả về HTTP 200. Các trang khách không tràn ngang và đều có ba liên kết ngôn ngữ. Đây là kết quả trên trình duyệt máy tính mô phỏng chiều rộng điện thoại.
