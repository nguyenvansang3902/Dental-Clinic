# Bấm thử GĐ7 · Duyệt bản dịch

Dùng dữ liệu giả trên máy phát triển. Không nhập thông tin cá nhân hay nội dung chưa được phép công bố. Các ảnh ở [hồ sơ thiết kế](THIET_KE.md#đối-chiếu-gđ7) chụp từ kho kiểm thử riêng.

## Ba bước kiểm tra

1. Mở [Tin tức tiếng Anh](http://127.0.0.1:3105/en/tin-tuc?loai=offer). Chọn quốc kỳ Trung Quốc và 简体中文. Trang vẫn ở mục ưu đãi. Nếu chưa duyệt, phần nội dung đó giữ tiếng Việt kèm thông báo ngắn ở đầu trang.
2. Vào [Quản trị](http://127.0.0.1:3105/quan-tri) bằng tài khoản chủ phòng khám đã thiết lập trên máy. Mở **Dịch vụ và giá**, chọn **Bản dịch**. Chọn 简体中文, nhóm **Danh mục**, tìm “Nha khoa Vươn Tầm Smile”. Kiểm hai cột. Với nội dung đã xác nhận, bấm **Duyệt bản dịch**. Kiểm người duyệt, thời điểm và tải lại [Giới thiệu](http://127.0.0.1:3105/zh/gioi-thieu). Bấm **Lưu nháp** để đưa phần đó về tiếng Việt. Khi bản tiếng Việt được chỉnh, nội dung sang **Cần duyệt lại**. Chỉ duyệt từng mục sau khi đối chiếu.
3. Trong trang **Bản dịch**, chọn **Xuất CSV**, nhập mật khẩu và mã xác thực mới ngay trên máy. Tệp có từng mục, phiên bản, nội dung gốc, bản dịch của ngôn ngữ đang chọn, trạng thái và người duyệt. Không chuyển tệp nếu chưa được phép. Bác sĩ phụ không có quyền duyệt hoặc xuất.

## Bằng chứng kỹ thuật

- Đối chiếu mọi đường dẫn của 437 chuỗi giao diện, gồm cả danh sách, với từng tệp nháp. Dùng [thuật ngữ](THUAT_NGU.md) cho danh mục mẫu. Các bản dịch do hệ thống soạn sẵn giữ trạng thái nháp. Nội dung động đi theo từng trường của dịch vụ, gói giá, bài viết, khối trang và mô tả quảng cáo. Bảng giá lấy số tiền, loại và ngày hiệu lực từ bộ dữ liệu chung.
- Trong kiểm thử riêng, đã lưu nháp, kiểm tra HTML và dữ liệu điều hướng không chứa câu nháp, duyệt qua giao diện, đối chiếu chữ Trung và tên người duyệt, đưa về nháp rồi kiểm lại. Đã thử chặn khách và bác sĩ phụ, chặn lưu khi dữ liệu thay đổi, chặn mất biến định dạng, thử xuất bảng và chặn mã xác thực dùng lại.
- BR-10 kiểm riêng khối Điều khoản bằng tiếng Anh. Bản dịch đã duyệt xuất hiện. Sửa bản gốc làm tăng số phiên bản, chuyển bản dịch sang OUTDATED và dùng lại nguyên văn tiếng Việt. Hoàn tác văn bản gốc cũng không tự khôi phục trạng thái duyệt cũ.
- Dữ liệu kiểm thử ở vts_checks, tách khỏi kho bấm thử vts_demo. Duyệt trong kiểm thử chỉ để xác minh luồng. Kho vận hành cần người biết tiếng và bác sĩ kiểm nội dung trước khi đưa vào sử dụng.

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
