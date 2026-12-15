import "dotenv/config";
import { createOwner } from "../src/auth/users";
import { disconnect, origin, testing } from "../src/auth/db";
async function start() {
  if (!process.stdout.isTTY || !process.stdin.isTTY || testing())
    throw Error("Interactive terminal required");
  const owner = await createOwner();
  if (!owner) {
    console.log(
      "Đã có chủ phòng khám hoặc mã còn hạn. Nếu chưa kích hoạt và mất mã, chờ 15 phút rồi mở lại.",
    );
    return;
  }
  console.clear();
  console.log(
    "VƯƠN TẦM SMILE • Chỉ chủ phòng khám xem màn hình này. Không gửi mã vào chat.",
  );
  console.log("Mở " + origin() + "/quan-tri/dang-nhap");
  console.log("Tên tài khoản    " + owner.handle);
  console.log("Mật khẩu tạm     " + owner.temporary);
  console.log(
    "Dùng trong 15 phút. Đặt mật khẩu riêng, quét QR bằng ứng dụng xác thực và lưu mã khôi phục. Đóng cửa sổ sau khi hoàn tất.",
  );
}
start()
  .catch(() => {
    console.error(
      "Hãy mở PowerShell riêng trên máy phòng khám và kiểm tra thiết lập MySQL. Không tạo được tài khoản.",
    );
    process.exitCode = 1;
  })
  .finally(disconnect);
