// Configuração Meta, env e troubleshooting: README.md
import type { TokenSet } from "@auth/core/types";
import NextAuth from "next-auth";
import Instagram from "next-auth/providers/instagram";

type InstagramMe = {
  id?: string;
  user_id?: string;
  username?: string;
  account_type?: string;
  name?: string;
  profile_picture_url?: string;
};

/** Escopos separados por vírgula (como no URL gerado no painel da Meta). */
const instagramScope =
  process.env.AUTH_INSTAGRAM_SCOPE ??
  [
    "instagram_business_basic",
    "instagram_business_manage_messages",
    "instagram_business_manage_comments",
    "instagram_business_content_publish",
    "instagram_business_manage_insights",
  ].join(",");

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    Instagram({
      clientId: process.env.AUTH_INSTAGRAM_ID,
      clientSecret: process.env.AUTH_INSTAGRAM_SECRET,
      // Mesmo fluxo do URL de teste do painel: www.instagram.com + escopos instagram_business_*.
      authorization: {
        url: "https://www.instagram.com/oauth/authorize",
        params: {
          scope: instagramScope,
          force_reauth: "true",
        },
      },
      // Instagram não envia token_type; oauth4webapi exige string (RFC 6749).
      token: {
        url: "https://api.instagram.com/oauth/access_token",
        conform: async (response: Response) => {
          if (!response.ok) return response;
          const body = (await response.json()) as Record<string, unknown>;
          return new Response(
            JSON.stringify({ ...body, token_type: "bearer" }),
            {
              status: response.status,
              headers: { "content-type": "application/json" },
            },
          );
        },
      },
      // GET /me com access_token na query (Graph API).
      userinfo: {
        async request({ tokens }: { tokens: TokenSet }) {
          const accessToken = tokens.access_token;
          if (!accessToken) {
            throw new TypeError("Instagram OAuth: resposta sem access_token");
          }
          const u = new URL("https://graph.instagram.com/v21.0/me");
          u.searchParams.set(
            "fields",
            "id,user_id,username,account_type,name,profile_picture_url",
          );
          u.searchParams.set("access_token", String(accessToken));
          const res = await fetch(u);
          if (!res.ok) {
            const body = await res.text();
            throw new Error(`Instagram /me ${res.status}: ${body}`);
          }
          return res.json() as Promise<InstagramMe>;
        },
      },
      profile(p) {
        const profile = p as InstagramMe;
        const id = String(profile.user_id ?? profile.id ?? "");
        return {
          id,
          name: profile.username ?? profile.name ?? id,
          email: null,
          image: profile.profile_picture_url ?? null,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, account, profile }) {
      if (account?.provider === "instagram" && profile) {
        const p = profile as InstagramMe;
        token.instagramId = String(p.user_id ?? p.id ?? token.sub ?? "");
        token.username = p.username;
        token.accountType = p.account_type;
        token.fullName = p.name ?? null;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.sub ?? token.instagramId) as string;
        session.user.username = token.username as string | undefined;
        session.user.accountType = token.accountType as string | undefined;
        session.user.fullName = token.fullName as string | null | undefined;
      }
      return session;
    },
  },
});
