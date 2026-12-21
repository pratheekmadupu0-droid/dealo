import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  getConfiguredOwner,
  isAuthorizedOwnerClaims,
  verifyAdminSessionCookieValue,
} from "@/lib/auth/admin-guard";
import { GET as adminProductsGet, POST as adminProductsPost } from "@/app/api/admin/products/route";
import { GET as adminAffiliatesGet } from "@/app/api/admin/affiliates/route";

describe("Owner-Only Admin Authorization", () => {
  const origEmail = process.env.ADMIN_EMAIL;
  const origUid = process.env.ADMIN_UID;

  beforeEach(() => {
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_UID;
  });

  afterEach(() => {
    if (origEmail !== undefined) process.env.ADMIN_EMAIL = origEmail;
    else delete process.env.ADMIN_EMAIL;
    if (origUid !== undefined) process.env.ADMIN_UID = origUid;
    else delete process.env.ADMIN_UID;
  });

  it("fails closed when ADMIN_EMAIL or ADMIN_UID is missing", async () => {
    expect(getConfiguredOwner()).toBeNull();

    process.env.ADMIN_EMAIL = "owner@customdomain.test";
    expect(getConfiguredOwner()).toBeNull();

    const sessionRes = await verifyAdminSessionCookieValue("fake-cookie");
    expect(sessionRes.ok).toBe(false);
    if (!sessionRes.ok) {
      expect(sessionRes.status).toBe(503);
    }
  });

  it("rejects unverified email, wrong email, wrong UID, and non-owner customer accounts", () => {
    const owner = {
      adminEmail: "owner@verified.example",
      adminUid: "owner-uid-12345",
    };

    expect(
      isAuthorizedOwnerClaims(
        {
          uid: "owner-uid-12345",
          email: "owner@verified.example",
          email_verified: false,
        },
        owner
      ).authorized
    ).toBe(false);

    expect(
      isAuthorizedOwnerClaims(
        {
          uid: "customer-uid-999",
          email: "customer@example.com",
          email_verified: true,
        },
        owner
      ).authorized
    ).toBe(false);

    expect(
      isAuthorizedOwnerClaims(
        {
          uid: "owner-uid-12345",
          email: "attacker@example.com",
          email_verified: true,
        },
        owner
      ).authorized
    ).toBe(false);

    expect(
      isAuthorizedOwnerClaims(
        {
          uid: "other-uid",
          email: "owner@verified.example",
          email_verified: true,
        },
        owner
      ).authorized
    ).toBe(false);
  });

  it("authorizes only when verified email and UID both match owner config", () => {
    const owner = {
      adminEmail: "Owner@Verified.Example",
      adminUid: "owner-uid-12345",
    };

    const res = isAuthorizedOwnerClaims(
      {
        uid: "owner-uid-12345",
        email: "owner@verified.example",
        email_verified: true,
      },
      owner
    );

    expect(res.authorized).toBe(true);
  });

  it("blocks direct API requests to admin routes when unauthenticated or misconfigured", async () => {
    const req = new Request("http://localhost:3000/api/admin/products", {
      method: "GET",
    });
    const res = await adminProductsGet(req);
    expect([401, 403, 503]).toContain(res.status);

    const affReq = new Request("http://localhost:3000/api/admin/affiliates", {
      method: "GET",
    });
    const affRes = await adminAffiliatesGet(affReq);
    expect([401, 403, 503]).toContain(affRes.status);

    // Cross-site POST without valid origin/session is blocked
    const postReq = new Request("http://localhost:3000/api/admin/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://evil.example",
      },
      body: JSON.stringify({ name: "Test" }),
    });
    const postRes = await adminProductsPost(postReq);
    expect(postRes.status).toBe(403);
  });
});
