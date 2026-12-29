import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "vite";

test("Phase 1 backend contracts", async (t) => {
  const vite = await createServer({
    mode: "backend",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const api = await vite.ssrLoadModule("/src/features/records/api.ts");
  const { hasPermission } = await vite.ssrLoadModule(
    "/src/features/auth/utils/permissions.ts",
  );
  assert.equal(api.base, "/api/v1");
  const store = new Map();
  for (const key of ["sessionStorage", "localStorage"]) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: { getItem: (k) => store.get(k) },
    });
  }
  let request,
    response,
    status = 200;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    request = {
      url,
      ...options,
      body: options.body && JSON.parse(options.body),
    };
    return Response.json(
      typeof response === "function" ? response(url) : response,
      { status },
    );
  });

  await t.test(
    "login includes company code and rejects invalid credentials",
    async () => {
      response = { message: "Invalid credentials" };
      status = 401;
      await assert.rejects(
        api.authenticate("a@example.com", "bad", "DEMO001"),
        /Invalid credentials/,
      );
      status = 200;
      response = { accessToken: "fixture-token" };
      store.set(
        api.tokenKey,
        await api.authenticate("a@example.com", "test", "DEMO001"),
      );
      assert.equal(request.url, "/api/v1/auth/login");
      assert.deepEqual(request.body, {
        companyCode: "DEMO001",
        email: "a@example.com",
        password: "test",
      });
    },
  );
  await t.test(
    "profile maps roles and grants for accountant and buyer",
    async () => {
      for (const role of ["Accountant", "Buyer"]) {
        response = {
          id: "1",
          company: { name: "Example" },
          firstName: "Test",
          lastName: "User",
          roles: [role],
          permissions: [
            "master:read",
            "master:write",
            role === "Buyer" ? "purchase:operate" : "finance:post",
          ],
        };
        const user = await api.currentUser();
        assert.equal(request.headers.Authorization, "Bearer fixture-token");
        assert.equal(user.name, "Test User");
        assert.equal(user.role, role);
        assert.equal(hasPermission(user, "purchase:operate"), role === "Buyer");
        assert.equal(hasPermission(user, "settings:manage"), false);
      }
    },
  );
  await t.test("customer cursor and vendor address formats", async () => {
    response = (url) =>
      url.endsWith("&cursor=a%2Fb")
        ? { data: [{ id: "2" }], page: { nextCursor: null } }
        : { data: [{ id: "1" }], page: { nextCursor: "a/b" } };
    const first = await api.customerPage("A & B", "");
    assert.equal(request.url, "/api/v1/customers?limit=25&q=A+%26+B");
    assert.equal(first.rows.length, 1);
    assert.equal(first.nextCursor, "a/b");
    const second = await api.customerPage("A & B", first.nextCursor);
    assert.equal(second.rows[0].id, "2");
    assert.equal(second.nextCursor, null);
    response = [
      {
        billingAddress: { street: "Main", state: "KA" },
        paymentTerm: { name: "Net 30" },
      },
    ];
    const [vendor] = await api.list("vendors");
    assert.equal(vendor.line1, "Main");
    assert.equal(vendor.region, "KA");
    assert.equal(vendor.termName, "Net 30");
  });
  await t.test("customer and vendor create, edit and validation", async () => {
    response = {};
    for (const path of ["customers", "vendors"]) {
      const key =
        path === "vendors" ? "payableAccountId" : "receivableAccountId";
      const values = {
        legalName: "Test",
        line1: "Main",
        paymentTermId: "T",
        currency: "INR",
        [key]: "A",
      };
      await api.save(path, values);
      assert.equal(request.method, "POST");
      assert.equal(request.body.billingAddress.line1, "Main");
      assert.equal(request.body[key], "A");
      await api.save(path, values, "123");
      assert.equal(request.method, "PATCH");
      assert.equal(request.url, "/api/v1/" + path + "/123");
    }
    response = { message: ["email must be an email"], error: "Bad Request" };
    status = 400;
    await assert.rejects(api.save("vendors", {}), {
      fields: { email: "email must be an email" },
    });
  });
});
