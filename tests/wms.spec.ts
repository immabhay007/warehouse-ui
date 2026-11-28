import { test, expect, Page, APIRequestContext } from "@playwright/test";

const API_BASE = (process.env.API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

async function login(page: Page, username: string, password: string) {
  await page.goto("/");
  await expect(page.getByLabel("Username")).toBeVisible({ timeout: 20000 });
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("current-user")).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId("cell-A1")).toBeVisible({ timeout: 20000 });
}

async function apiLogin(
  request: APIRequestContext,
  username: string,
  password: string,
): Promise<string> {
  const resp = await request.post(`${API_BASE}/api/auth/login/`, { data: { username, password } });
  expect(resp.ok(), `apiLogin failed: ${resp.status()}`).toBeTruthy();
  return (await resp.json()).access as string;
}

async function ensureEmpty(request: APIRequestContext, token: string, code: string) {
  const resp = await request.post(`${API_BASE}/api/unload/`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { location: code },
  });
  // 200 = removed, 400 = already empty. Any other status is a real failure.
  expect([200, 400], `unload prep failed: ${resp.status()}`).toContain(resp.status());
}

test.describe("Warehouse Management — end to end", () => {
  test("admin: login exposes full navigation", async ({ page }) => {
    await login(page, env("EVAL_ADMIN_USERNAME"), env("EVAL_ADMIN_PASSWORD"));
    await expect(page.getByTestId("current-role")).toHaveText(/admin/i);
    await expect(page.getByRole("link", { name: "Warehouse map" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Shuttle" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Users" })).toBeVisible();
  });

  test("auditor: read-only — no load UI, API rejects load", async ({ page, request }) => {
    await login(page, env("EVAL_AUDITOR_USERNAME"), env("EVAL_AUDITOR_PASSWORD"));
    await expect(page.getByTestId("current-role")).toHaveText(/auditor/i);
    await expect(page.getByRole("link", { name: "Users" })).toHaveCount(0);
    await expect(page.getByTestId("open-load")).toHaveCount(0);

    const token = await apiLogin(request, env("EVAL_AUDITOR_USERNAME"), env("EVAL_AUDITOR_PASSWORD"));
    const resp = await request.post(`${API_BASE}/api/load/`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        pallet_number: "X-AUD",
        barcode: "Y-AUD",
        item_name: "Z",
        quantity: 1,
        destination: "B2",
      },
    });
    expect(resp.status()).toBe(403);
  });

  test("technician: load → map shows occupied → unload → map shows free", async ({ page, request }) => {
    const token = await apiLogin(request, env("EVAL_TECHNICIAN_USERNAME"), env("EVAL_TECHNICIAN_PASSWORD"));
    await ensureEmpty(request, token, "B2");

    await login(page, env("EVAL_TECHNICIAN_USERNAME"), env("EVAL_TECHNICIAN_PASSWORD"));

    const stamp = Date.now();
    const pnum = `P-E2E-${stamp}`;
    const barcode = `BC-E2E-${stamp}`;
    const cell = page.getByTestId("cell-B2");

    // Precondition: B2 shows free
    await expect(cell).toHaveAttribute("data-occupied", "false");

    // Load
    await page.getByTestId("open-load").click();
    await page.getByTestId("load-pallet-number").fill(pnum);
    await page.getByTestId("load-barcode").fill(barcode);
    await page.getByTestId("load-item-name").fill("E2E Widget");
    await page.getByTestId("load-quantity").fill("7");
    await page.getByRole("combobox", { name: /destination/i }).click();
    await page.getByRole("option", { name: /^B2$/ }).click();
    await page.getByTestId("load-submit").click();

    // B2 now occupied with our pallet number
    await expect(cell).toHaveAttribute("data-occupied", "true");
    await expect(cell).toContainText(pnum);

    // Details dialog → unload
    await cell.click();
    await expect(page.getByText("Pallet details")).toBeVisible();
    await page.getByTestId("open-unload").click();
    await page.getByTestId("unload-confirm").click();

    await expect(cell).toHaveAttribute("data-occupied", "false");
  });

  test("shuttle page shows identifier, status and battery", async ({ page }) => {
    await login(page, env("EVAL_TECHNICIAN_USERNAME"), env("EVAL_TECHNICIAN_PASSWORD"));
    await page.getByRole("link", { name: "Shuttle" }).click();
    await expect(page.getByTestId("shuttle-identifier")).toHaveText(/.+/);
    await expect(page.getByTestId("shuttle-status")).toHaveText(/.+/);
    await expect(page.getByTestId("shuttle-battery")).toHaveText(/%/);
  });
});