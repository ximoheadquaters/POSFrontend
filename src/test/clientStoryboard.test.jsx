import { describe, test, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Website pages", () => {
  test("the website has no online payment", () => {
    const read = (file) =>
      fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");
    for (const file of [
      "pages/Pricing/PricingPage.jsx",
      "pages/Services/ServicesPage.jsx",
      "data/services.js",
      "data/faqs.js",
    ])
      expect(read(file)).not.toMatch(/\/mo\b|per month|price: \d|₱\d|\$\d/);
    expect(read("pages/Pricing/PricingPage.jsx")).toContain("Contact us for price");
    expect(fs.existsSync(path.resolve(__dirname, "../pages/Checkout"))).toBe(false);
    expect(read("layouts/ClientLayout.jsx")).not.toContain("billing");
  });

  test("7. Signup friendly error mapping converts raw errors", () => {
    const pageCode = fs.readFileSync(
      path.resolve(__dirname, "../pages/Signup/SignupPage.jsx"),
      "utf8",
    );
    expect(pageCode.includes("This email already has a Ximo account.")).toBe(
      true,
    );
  });

  test("8. Existing account is directed to sign in", () => {
    const pageCode = fs.readFileSync(
      path.resolve(__dirname, "../pages/Signup/SignupPage.jsx"),
      "utf8",
    );
    expect(pageCode.includes("Sign In to Continue")).toBe(true);
  });

  test("signup verification returns to the current website instead of the auth project default", () => {
    const pageCode = fs.readFileSync(
      path.resolve(__dirname, "../pages/Signup/SignupPage.jsx"),
      "utf8",
    );
    expect(pageCode.includes("emailRedirectTo: signupEmailRedirectTo()")).toBe(
      true,
    );
    expect(pageCode.includes("authenticatedSignupPath,")).toBe(true);
    expect(pageCode.includes("window.location.origin")).toBe(true);
  });

  test("signup confirmation can be resent with the same website redirect", () => {
    const pageCode = fs.readFileSync(
      path.resolve(__dirname, "../pages/Signup/SignupPage.jsx"),
      "utf8",
    );
    expect(pageCode.includes("supabase.auth.resend({")).toBe(true);
    expect(pageCode.includes('type: "signup"')).toBe(true);
    expect(
      pageCode.includes(
        "options: { emailRedirectTo: signupEmailRedirectTo() }",
      ),
    ).toBe(true);
    expect(pageCode.includes("Resend verification email")).toBe(true);
    expect(
      pageCode.includes(
        '/confirm your email address/i.test(visibleError || "")',
      ),
    ).toBe(true);
  });

  test("website signup is marked for the pending-client directory", () => {
    const pageCode = fs.readFileSync(
      path.resolve(__dirname, "../pages/Signup/SignupPage.jsx"),
      "utf8",
    );
    expect(pageCode.includes('ximo_account_type: "website_client"')).toBe(true);
  });

  test("client directory includes website-account confirmation status when available", () => {
    const apiCode = fs.readFileSync(
      path.resolve(__dirname, "../services/platformAdminApi.jsx"),
      "utf8",
    );
    expect(
      apiCode.includes(
        "client_auth_accounts(user_id, email, email_confirmed_at, source)",
      ),
    ).toBe(true);
    expect(apiCode.includes("client_auth_account: clientAuthAccount")).toBe(
      true,
    );
  });
});
