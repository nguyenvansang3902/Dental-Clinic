# Phong Kham Nha Khoa · Ngân sách tham khảo

Ngày đối chiếu 20/12/2026. Chưa đặt mua dịch vụ hoặc tên miền. Bản trên máy hiện tại dùng hạ tầng sẵn có. Các khoản dưới đây là dự trù nếu sau này được phép mở website cho khách.

## Một phòng khám, hai người trực, một máy chủ

| Khoản | Cơ sở tính | Chi phí quy đổi mỗi tháng |
| --- | --- | ---: |
| Máy chủ ứng dụng và MySQL | [VNPT Cloud Server](https://cloud.vnpt.vn/dich-vu/cloud-server/) SMC04, 4 vCPU, RAM 4 GB, SSD 40 GB | 549.000 đ |
| Bản sao lưu ngoài máy | [VNPT Object Storage](https://cloud.vnpt.vn/dich-vu/object-storage-s3) General Object 01, 50 GB × 900 đ | 45.000 đ |
| Tên miền .vn | [Bảng giá Tenten](https://tenten.vn/vi/bang-gia-ten-mien), 558.000 đ năm đầu chia 12 | 46.500 đ |
| **Tổng cơ sở năm đầu** | **7.686.000 đ/năm** | **640.500 đ** |

Với giá gia hạn tên miền 458.000 đ/năm và hai khoản còn lại giữ nguyên, tổng năm sau khoảng 7.586.000 đ, bình quân 632.167 đ/tháng. Tên miền thanh toán theo năm, chưa kiểm tra khả năng đăng ký. Bảng tên miền đã tính thuế, dự toán chưa cộng VAT cho phần cloud. Xác nhận lại giá, thuế, khu vực và kỳ thanh toán trước khi đặt.

## Những khoản cần báo giá riêng

- Một máy chủ có thể gián đoạn khi bảo trì. Đo RAM với MySQL, chat, sao lưu và video trước khi chọn cấu hình. Nếu cần thêm một máy tương đương chạy liên tục để thử nghiệm, dự trù thêm 549.000 đ/tháng cho phần máy.
- Đo lượng dữ liệu sau mã hóa và số bản cần lưu. Ví dụ 30 bản, mỗi bản 2 GB, cần ít nhất 60 GB. Nếu mua theo bước 50 GB thì chọn 100 GB, thêm 45.000 đ/tháng so với bảng. Chưa tính lưu lượng tải ra, bản bổ sung và dự phòng ở nhà cung cấp khác.
- Chưa tính CDN/WAF hỗ trợ video 120 MB, băng thông phát video, dịch vụ gửi thư, giám sát, giữ khóa, quản trị máy chủ, hỗ trợ kỹ thuật, biên dịch, duyệt nội dung và thẩm định pháp lý. Cần chốt số lượt truy cập, dung lượng, cam kết phục hồi và cụ thể bên nào trực sự cố.
- Nhân viên chủ động nhắc lịch. Không dự trù SMS quảng cáo hoặc phí chạy chiến dịch. Chi phí hiển thị video trên website khác với chi phí mua quảng cáo.

[Điều kiện phát hành](TRIEN_KHAI.md) · [Mở trên Windows](../README.md)
