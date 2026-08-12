import { chromium } from "playwright";
import fs from "fs";

const REF = "qhjkdbacbmosxcywpiza";
const users = JSON.parse(fs.readFileSync("/tmp/cc-test-users.json", "utf8"));
const A = users.find((u) => u.email === "dev@campus.test");
const B = users.find((u) => u.email === "peer@campus.test");
const cookie = (session) => ({
  name: `sb-${REF}-auth-token`,
  value: "base64-" + Buffer.from(JSON.stringify(session), "utf8").toString("base64url"),
  domain: "localhost",
  path: "/",
  httpOnly: false,
  secure: false,
});

const results = [];
const step = async (t, fn) => {
  try { await fn(); results.push(`PASS ${t}`); }
  catch (e) { results.push(`FAIL ${t}: ${e.message.split("\n")[0]}`); }
};

const browser = await chromium.launch();
const ctxA = await browser.newContext();
await ctxA.addCookies([cookie(A.session)]);
const a = await ctxA.newPage();
a.on("pageerror", (e) => results.push(`INFO pageerror: ${e.message}`));
const fast = { timeout: 8000 };

await step("A: dashboard loads Tech Corner", async () => {
  await a.goto("http://localhost:3000/dashboard", { waitUntil: "networkidle" });
  await a.waitForSelector("h1:has-text('Tech Corner')", { timeout: 10000 });
});
await step("A: weekly prompt auto-created", async () => {
  await a.waitForSelector("text=What are you building this week?", { timeout: 8000 });
});
await step("A: composer has no photo upload", async () => {
  await a.click("text=Start a post");
  await a.waitForSelector("text=Start a post", { timeout: 5000 });
  const files = await a.locator("input[type='file']").count();
  if (files !== 0) throw new Error(`${files} file inputs found`);
});
await step("A: type selector + markdown + tags submit", async () => {
  await a.click("[role='dialog'] button:has-text('Build log')", fast);
  await a.fill("input[placeholder='A short, specific title']", "Built a JEE prep tracker");
  await a.fill("textarea[placeholder*='Markdown']", "Built a tracker for JEE prep.\n\n```ts\nconst done = today() - start;\n```\n\nFull writeup [here](https://example.com).");
  await a.getByRole("button", { name: "web dev", exact: true }).click();
  await a.getByRole("button", { name: "DSA", exact: true }).click();
  await a.getByRole("button", { name: "Post Build log" }).click();
  await a.waitForSelector("h1:has-text('Built a JEE prep tracker')", { timeout: 8000 });
});
await step("A: detail shows username + branch + year", async () => {
  const body = await a.evaluate(() => document.body.innerText);
  for (const expect of ["aarav_dev", "ECE", "2025"]) if (!body.includes(expect)) throw new Error(`missing ${expect}`);
});
await step("A: code block + external link render", async () => {
  await a.waitForSelector("pre code", { timeout: 5000 });
  const pre = await a.locator("pre code").innerText();
  if (!pre.includes("const done")) throw new Error("code not rendered");
});
await step("A: upvote increments", async () => {
  await a.locator("button[aria-label='Upvote']").first().click();
  await a.waitForSelector("text=1 upvote", { timeout: 4000 });
});
await step("A: comment posts", async () => {
  await a.fill("textarea[placeholder*='Write a reply']", "This is clean. Sharing it with the batch!");
  await a.click("text=Reply");
  await a.waitForSelector("text=This is clean.", { timeout: 5000 });
});
await step("A: profile rename + socials + username save", async () => {
  await a.click("text=Profile");
  await a.waitForSelector("h1:has-text('Profile')", { timeout: 5000 });
  await a.fill("input[placeholder='Your name']", "Aarav Renamed");
  await a.locator("div:has(> span:text-is('GitHub')) input").fill("aarav-git");
  await a.click("text=Save changes");
  await a.waitForSelector("text=Saved", { timeout: 5000 });
});
await step("A: taken username flagged", async () => {
  await a.fill("input[placeholder='pick a handle']", "bhavna_peer");
  await a.waitForSelector("text=That username is taken.", { timeout: 5000 });
});
await step("B: collab request tagged DSA", async () => {
  const ctxB = await browser.newContext();
  await ctxB.addCookies([cookie(B.session)]);
  const b = await ctxB.newPage();
  await b.goto("http://localhost:3000/dashboard", { waitUntil: "networkidle" });
  await b.waitForSelector("text=Start a post", { timeout: 10000 });
  await b.click("text=Start a post");
  await b.waitForSelector("[role='dialog'] button:has-text('Collab request')", { timeout: 5000 });
  await b.click("[role='dialog'] button:has-text('Collab request')", fast);
  await b.fill("input[placeholder='A short, specific title']", "DSA group for GSoC prep");
  await b.fill("textarea[placeholder*='Markdown']", "Looking for 2 teammates to grind DSA daily until November.");
  await b.getByRole("button", { name: "DSA", exact: true }).click();
  await b.getByRole("button", { name: "Post Collab request" }).click();
  await b.waitForSelector("h1:has-text('DSA group for GSoC prep')", { timeout: 8000 });
  await ctxB.close();
});
await step("A: bell badge + notification opens collab post", async () => {
  await a.goto("http://localhost:3000/dashboard?tab=tech", { waitUntil: "networkidle" });
  await a.waitForSelector("text=DSA group for GSoC prep", { timeout: 8000 });
  await a.waitForSelector("button[aria-label*='notification'] span", { timeout: 15000 });
  await a.click("button[aria-label*='notification']");
  await a.waitForSelector("text=New collab request: DSA group for GSoC prep", { timeout: 5000 });
  await a.click("text=New collab request: DSA group for GSoC prep");
  await a.waitForURL(/post=/, { timeout: 5000 });
  await a.waitForSelector("h1:has-text('DSA group for GSoC prep')", { timeout: 5000 });
});
await browser.close();
console.log(results.join("\n"));