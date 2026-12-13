import { describe, it, expect, vi } from "vitest";
import { listAllAuthUsers, findAuthUserByEmail } from "./authUsers";

function fakeAdmin(total: number) {
  const all = Array.from({ length: total }, (_, i) => ({ id: `u${i}`, email: `User${i}@x.com` }));
  const listUsers = vi.fn(async ({ page, perPage }: { page: number; perPage: number }) => ({
    data: { users: all.slice((page - 1) * perPage, page * perPage) },
    error: null,
  }));
  return { admin: { auth: { admin: { listUsers } } } as never, listUsers };
}

describe("auth user lookup", () => {
  it("reads every page, not just the first 50", async () => {
    const { admin } = fakeAdmin(2500);
    const { data, error } = await listAllAuthUsers(admin);
    expect(error).toBeNull();
    expect(data.users).toHaveLength(2500);
  });

  it("finds a user on a later page, ignoring case", async () => {
    const { admin } = fakeAdmin(1500);
    expect((await findAuthUserByEmail(admin, " user1400@X.com "))?.id).toBe("u1400");
  });

  it("returns null when nobody has that email", async () => {
    const { admin, listUsers } = fakeAdmin(10);
    expect(await findAuthUserByEmail(admin, "nobody@x.com")).toBeNull();
    expect(listUsers).toHaveBeenCalledTimes(1);
  });
});
