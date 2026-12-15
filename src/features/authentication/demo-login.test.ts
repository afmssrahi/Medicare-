import { beforeEach, describe, expect, it } from "vitest";
import { mockTransport } from "@/api/mock-handlers";
import { resetDb } from "@/demo/db";
import { DEMO } from "@/lib/constants";
import { DEMO_ACCOUNTS } from "@/demo/seed";
import type { PublicUser } from "@/types";

/**
 * The demo sign-in tests.
 *
 * The login screen offers six demo accounts. Each one must sign in with the
 * shared demo password, because that is what the picker fills into the form.
 */
async function signIn(email: string, password: string) {
  return mockTransport.request<PublicUser>({
    method: "POST",
    path: "/auth/login",
    query: {},
    body: { email, password },
    userId: null,
  });
}

describe("the demo accounts", () => {
  beforeEach(() => {
    resetDb();
  });

  it("offers one account per role", () => {
    expect(DEMO_ACCOUNTS).toHaveLength(6);
  });

  it.each(DEMO_ACCOUNTS.map((account) => [account.label, account.email] as const))(
    "signs in as the %s account with the shared demo password",
    async (_label, email) => {
      const response = await signIn(email, DEMO.PASSWORD);

      expect(response.success).toBe(true);
      if (!response.success) return;
      expect(response.data.email).toBe(email);
    },
  );

  it("rejects a wrong password", async () => {
    const response = await signIn(DEMO_ACCOUNTS[0].email, "not-the-password");

    expect(response.success).toBe(false);
    if (response.success) return;
    expect(response.error.code).toBe("INVALID_CREDENTIALS");
  });

  it("reports the demo accounts to the login screen", async () => {
    const response = await mockTransport.request<
      { role: string; email: string; password: string }[]
    >({
      method: "GET",
      path: "/auth/demo-accounts",
      query: {},
      userId: null,
    });

    expect(response.success).toBe(true);
    if (!response.success) return;
    expect(response.data.map((account) => account.email).sort()).toEqual(
      DEMO_ACCOUNTS.map((account) => account.email).sort(),
    );
  });
});
