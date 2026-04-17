import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      username?: string;
      accountType?: string;
      fullName?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    instagramId?: string;
    username?: string;
    accountType?: string;
    fullName?: string | null;
  }
}

