const action = process.argv[2];
console.error(
  action === "owner"
    ? "Tạo tài khoản chủ thuộc GĐ3. Chưa tạo tài khoản."
    : "Sao lưu và phục hồi mã hóa thuộc GĐ8. Chưa thực hiện thao tác dữ liệu.",
);
process.exitCode = 1;
