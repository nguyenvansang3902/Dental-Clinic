import { beforeEach, expect, test, vi } from "vitest";
import { createOwner } from "../src/auth/users";
import { verify } from "argon2";
const mock = vi.hoisted(() => ({
  findFirst: vi.fn(),
  updateMany: vi.fn(),
  create: vi.fn(),
  log: vi.fn(),
}));
vi.mock("../src/auth/db", () => ({
  atomic: (fn: (arg: unknown) => unknown) =>
    fn({ user: mock, auditLog: { create: mock.log } }),
}));
beforeEach(() => vi.clearAllMocks());
test("create-owner tạo một chủ với mật khẩu tạm băm, không đưa bí mật vào nhật ký", async () => {
  mock.findFirst.mockResolvedValue(null);
  mock.create.mockResolvedValue({ id: "fixture" });
  const owner = await createOwner();
  expect(owner?.handle).toBe("chu-phong-kham");
  const data = mock.create.mock.calls[0][0].data;
  expect(data.owner_key).toBe("PRIMARY");
  expect(data.role).toBe("OWNER");
  expect(await verify(data.password_hash, owner!.temporary)).toBe(true);
  expect(JSON.stringify(mock.log.mock.calls).includes(owner!.temporary)).toBe(
    false,
  );
});
test("Không cấp lại mật khẩu cho chủ đã kích hoạt hoặc còn lời mời hiệu lực", async () => {
  for (const user of [
    { active: true, totp_enc: new Uint8Array([1]) },
    { active: true, invite_until: new Date(Date.now() + 60000) },
  ]) {
    mock.findFirst.mockResolvedValue(user);
    expect(await createOwner()).toBeNull();
  }
  expect(mock.updateMany).not.toHaveBeenCalled();
  expect(mock.create).not.toHaveBeenCalled();
});
test("Chủ chưa xác thực và đã hết hạn có thể lấy mật khẩu tạm mới", async () => {
  mock.findFirst.mockResolvedValue({
    id: "fixture",
    handle: "owner",
    active: true,
    auth_version: 0,
    totp_enc: null,
    invite_until: new Date(0),
  });
  mock.updateMany.mockResolvedValue({ count: 1 });
  expect((await createOwner())?.handle).toBe("owner");
  expect(mock.updateMany.mock.calls[0][0].where).toMatchObject({
    auth_version: 0,
    totp_enc: null,
  });
  expect(mock.create).not.toHaveBeenCalled();
});
