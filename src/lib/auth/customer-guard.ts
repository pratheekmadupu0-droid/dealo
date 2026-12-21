import { cookies } from "next/headers";
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin";

if (typeof window !== "undefined") {
  throw new Error("customer-guard must never be imported in client code.");
}

export const CUSTOMER_SESSION_COOKIE = "dealo_user_session";

export interface VerifiedCustomer {
  uid: string;
  email: string | null;
  name: string | null;
  picture: string | null;
  emailVerified: boolean;
}

export async function verifyCustomerFromRequest(
  request?: Request
): Promise<VerifiedCustomer | null> {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  let idOrSessionToken: string | null = null;
  let isSessionCookie = false;

  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      idOrSessionToken = authHeader.slice(7).trim();
    }
  }

  if (!idOrSessionToken) {
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value;
    if (cookieToken) {
      idOrSessionToken = cookieToken;
      isSessionCookie = true;
    }
  }

  if (!idOrSessionToken) {
    return null;
  }

  try {
    const auth = getAdminAuth();
    const decoded = isSessionCookie
      ? await auth.verifySessionCookie(idOrSessionToken, true)
      : await auth.verifyIdToken(idOrSessionToken, true);

    return {
      uid: decoded.uid,
      email: decoded.email ?? null,
      name: typeof decoded.name === "string" ? decoded.name : null,
      picture: typeof decoded.picture === "string" ? decoded.picture : null,
      emailVerified: Boolean(decoded.email_verified),
    };
  } catch {
    return null;
  }
}
