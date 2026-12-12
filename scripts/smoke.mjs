/**
 * Runtime smoke test against a running dev server.
 * Usage: node scripts/smoke.mjs [baseUrl]
 */
const base = process.argv[2] ?? "http://localhost:3000";

async function waitForServer(timeoutMs = 90_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(base, { redirect: "manual" });
      if (res.status < 500) return;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("Server did not become ready in time");
}

const results = [];
function check(name, condition, detail = "") {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}

await waitForServer();

// 1. Auth health endpoint
const ok = await fetch(`${base}/api/auth/ok`);
const okBody = await ok.text();
check("auth /ok responds", ok.ok, `${ok.status} ${okBody.slice(0, 80)}`);

// 2. Login page renders
const login = await fetch(`${base}/login`);
const loginHtml = await login.text();
check("login page renders", login.ok && loginHtml.includes("Entrar"), `${login.status}`);

// 3. Visitor is redirected from the app root
const root = await fetch(`${base}/dashboard`, { redirect: "manual" });
check(
  "unauthenticated /dashboard redirects",
  root.status === 307 || root.status === 302,
  `${root.status} -> ${root.headers.get("location")}`
);

// 4. Sign up a fresh account
const email = `smoke+${Date.now()}@orcabase.test`;
const signUp = await fetch(`${base}/api/auth/sign-up/email`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: base },
  body: JSON.stringify({ name: "Smoke Test", email, password: "senha-forte-123" }),
});
const signUpBody = await signUp.text();
const cookie = (signUp.headers.getSetCookie?.() ?? []).map((value) => value.split(";")[0]).join("; ");
check("sign-up succeeds", signUp.ok, `${signUp.status} ${signUpBody.slice(0, 120)}`);
check("sign-up returns session cookie", cookie.length > 0);

// 5. Authenticated dashboard renders
const dashboard = await fetch(`${base}/dashboard`, { headers: { cookie } });
const dashboardHtml = await dashboard.text();
check(
  "authenticated /dashboard renders",
  dashboard.ok && dashboardHtml.includes("Dashboard"),
  `${dashboard.status}`
);

// 6. Sign out
const signOut = await fetch(`${base}/api/auth/sign-out`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: base, cookie },
  body: "{}",
});
check("sign-out succeeds", signOut.ok, `${signOut.status}`);

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
