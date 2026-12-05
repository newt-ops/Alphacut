import { expect, test } from "@playwright/test";

test.describe("AlphaCut web E2E smoke & navigation", () => {
  test("renders Home, toggles Studio Cream / Dark Editing Suite theme, and navigates public routes", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await expect(page.getByRole("heading", { name: /HOOK\.\s*RETAIN\.\s*SCALE\./i })).toBeVisible();
    await expect(page.locator("#ac-grid-bg-stage canvas")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "cream");

    // Verify reusable glass header expands at top and collapses (minimizes, still visible) on scroll
    const header = page.locator("header");
    await expect(header).toHaveAttribute("data-collapsed", "false");
    await page.evaluate(() => window.scrollTo(0, 320));
    await expect(header).toHaveAttribute("data-collapsed", "true");
    await expect(header).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header).toHaveAttribute("data-collapsed", "false");

    // Watch Showreel modal interaction
    await page.getByLabel("Watch Showreel").click();
    await expect(page.getByText("Retention & Motion Showreel Preview")).toBeVisible();
    await page.getByLabel("Close modal").click();

    // Toggle theme to Dark Editing Suite and verify persistence across reload
    await page.getByLabel("Toggle Studio Cream and Dark Editing Suite theme").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // Portfolio filters
    await page.goto("/portfolio");
    await expect(page.getByRole("heading", { name: "Portfolio" })).toBeVisible();
    await page.getByRole("button", { name: "Short-Form (9:16)", exact: true }).click();
    await expect(page.getByText("SaaS Launch Breakdown")).toBeVisible();

    // About Us founder cards
    await page.goto("/about");
    await expect(page.getByRole("heading", { name: "Aymen" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Amir" })).toBeVisible();

    // Pricing tiers
    await page.goto("/pricing");
    await expect(page.getByRole("heading", { name: "Pricing" })).toBeVisible();
    await expect(page.getByText("Custom Retainer")).toBeVisible();

    // Legal compliance pages
    for (const [path, heading] of [
      ["/privacy", "Privacy Policy"],
      ["/terms", "Terms of Service"],
      ["/disclaimer", "Disclaimer"],
      ["/cookies", "Cookie Policy"],
    ] as const) {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    }

    expect(pageErrors).toEqual([]);
  });

  test("serves SEO sitemap.xml and robots.txt and protects /admin", async ({ page, request }) => {
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain("Disallow: /admin");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    expect(await sitemapRes.text()).toContain("/portfolio");

    await page.goto("/admin");
    await expect(page.getByText("Restricted to AlphaCut Co-Founders")).toBeVisible();

    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Join AlphaCut" })).toBeVisible();
  });
});
