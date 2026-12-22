import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { port: 4184, strictPort: true } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const role of ["employee", "customer"]) {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(8000);
    p.on("pageerror", (e) => console.log(e.message));
    let calls = [];
    const user = {
        id: "1",
        role,
        name: "Alex Shah",
        email: "alex@example.org",
      },
      lead = {
        id: "abc",
        name: "Oak Interiors",
        phone: "9999999999",
        company: "Interior design",
        priority: "warm",
        status: "new",
      };
    await p.route("**/api/mobile/**", (r) => {
      let req = r.request(),
        path = new URL(req.url()).pathname.slice(12);
      assert.equal(new URL(req.url()).origin, "https://standoutdev.com");
      if (req.postData()) calls.push([path, req.postDataJSON()]);
      return r.fulfill({
        json: {
          login: { token: "test", user },
          me: { user },
          team: {
            team: { name: "Design", code: "TEST" },
            members: [{ id: "m", name: "Max", active: true }],
          },
          summary: {
            total: 477,
            statuses: { new: 476 },
            wonValue: 0,
            hot: 1,
            overdue: 2,
            today: 3,
            doneToday: 5,
          },
          leads: { items: [lead], total: 1, pages: 1 },
          "leads/abc": { lead, activities: [] },
        }[path] || { updated: 1 },
      });
    });
    const base = "http://localhost:4184";
    await p.goto(
      base + (role === "employee" ? "/dashboard" : "/leads/index.html"),
    );
    await p.waitForURL(base + "/login");
    await p.reload();
    await p.waitForSelector(".login");
    const icons = await p.evaluate(async () => {
      const manifest = document.querySelector("link[rel=manifest]").href;
      const data = await (await fetch(manifest)).json();
      const apple = document.querySelector("link[rel=apple-touch-icon]");
      return Promise.all(
        [
          ...data.icons,
          { src: apple.href, sizes: apple.sizes.value, purpose: "apple" },
        ].map(async (i) => {
          const image = new Image();
          image.src = new URL(i.src, manifest);
          await image.decode();
          return [
            i.purpose,
            i.sizes === image.naturalWidth + "x" + image.naturalHeight,
          ];
        }),
      );
    });
    assert.deepEqual(icons, [
      ["any", true],
      ["any", true],
      ["maskable", true],
      ["apple", true],
    ]);
    async function checkLayout(screen) {
      if (role !== "employee") return;
      for (const [width, font] of [
        [320, 14],
        [390, 20],
        [360, 24],
        [320, 32],
        [844, 18],
        [390, 16],
      ]) {
        await p.setViewportSize({ width, height: width === 844 ? 390 : 844 });
        const problems = await p.evaluate(async (size) => {
          document.documentElement.style.fontSize = size + "px";
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
          return [
            ...document.querySelectorAll(
              "html, main, nav, dialog, article, button, .row, .tabs, .field, .intro, .brand, .pair, .quick, .stats, .hero, form, label",
            ),
          ]
            .filter(
              (el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2,
            )
            .map((el) => [
              el.tagName,
              el.className,
              el.scrollWidth,
              el.clientWidth,
            ]);
        }, font);
        assert.deepEqual(
          problems,
          [],
          screen +
            " " +
            width +
            "px font " +
            font +
            "px " +
            JSON.stringify(problems),
        );
        if (font === 24 || font === 16)
          await p.screenshot({ path: "/tmp/so-" + screen + font + ".png" });
      }
      await p.evaluate(() =>
        document.documentElement.style.removeProperty("font-size"),
      );
    }
    await checkLayout("login");
    const click = (s) => p.getByText(s, { exact: true }).first().click();
    await click(role);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(510);
    const motion = await p.evaluate(() =>
      Array.from(document.querySelectorAll(".reel"), (row) => {
        const [one, two] = row.children;
        return (
          one.offsetWidth === two.offsetWidth &&
          row.getAnimations()[0]?.effect.getTiming().iterations === Infinity
        );
      }),
    );
    assert.deepEqual(motion, [true, true]);
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await p
        .locator(".reel")
        .first()
        .evaluate((el) => getComputedStyle(el).animationName),
      "none",
    );
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.waitForTimeout(520);
    await p.screenshot({ path: "/tmp/" + role + ".png" });
    for (let width of [320, 1280, 390]) {
      await p.setViewportSize({ width, height: 844 });
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    }
    await click("Install app");
    if (await p.locator("dialog").count()) await p.getByLabel("Close").click();
    await p.waitForSelector("dialog", { state: "detached" });
    await p.fill("[name=email]", user.email);
    await p.fill("[name=password]", "test");
    await click("Sign in as " + role);
    await p.waitForSelector(".hero");
    await p.waitForURL(base + "/dashboard");
    assert.equal(calls[0][1].role, role);
    await p.waitForTimeout(400);
    await p.screenshot({ path: "/tmp/dashboard.png" });
    await checkLayout("home");
    await click("Customise");
    await click("Done");
    await click("My leads");
    await p.waitForURL(base + "/dashboard/leads");
    await p.reload();
    await p.waitForSelector(".card");
    await p.goBack();
    await p.waitForSelector(".hero");
    await p.goForward();
    await p.waitForSelector(".card");
    await checkLayout("leads");
    await click(lead.name);
    await p.selectOption("[name=status]", "interested");
    await checkLayout("editor");
    await p.fill("[name=followDate]", "2030-01-01");
    await p.fill("[name=followTime]", "15:30");
    await click("Save changes");
    await p.waitForSelector("dialog", { state: "detached" });
    assert.equal(calls.at(-1)[1].status, "interested");
    assert(calls.at(-1)[1].nextFollowUpAt.endsWith("Z"));
    if (role === "customer") {
      await click(lead.name);
      await p.selectOption("[name=member]", "m");
      await click("Update assignment");
      await p.waitForSelector("dialog", { state: "detached" });
      assert.deepEqual(calls.at(-1)[1].memberIds, ["m"]);
    }
    await p.locator("nav .add").click();
    await p.fill("[name=name]", "Sample");
    await p.locator("dialog form button.primary").click();
    await p.waitForSelector("dialog", { state: "detached" });
    await click("Follow-ups");
    await p.waitForURL(base + "/dashboard/follow-ups");
    await checkLayout("follow");
    await click("upcoming");
    await click("Profile");
    await p.waitForURL(base + "/dashboard/profile");
    await checkLayout("profile");
    await click("Sign out");
    await p.waitForURL(base + "/login");
    await p.waitForSelector(".login");
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await p.context().setOffline(true);
    await p.reload();
    await p.getByText("You’re offline").waitFor();
    await p.close();
    console.log(role, "passed");
  }
} finally {
  await browser.close();
  await server.close();
}
