import { BrandMark } from "@/components/marketing/logo";
import { Card } from "@airesume/ui";
import { GoogleSignIn } from "@/components/auth/oauth-buttons";
import { auth } from "@airesume/auth/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ next?: string; template?: string; error?: string }>;
}) {
  const { next, template, error } = await searchParams;
  const callbackURL = typeof next === "string" && /^\/resume\/[a-f0-9-]+$/.test(next)
    ? next
    : template ? "/dashboard?new=" + encodeURIComponent(template) : "/dashboard";
  async function signInWithGoogle() {
    "use server";
    let url: string | undefined;
    try {
      const result = await auth.api.signInSocial({
        headers: await headers(),
        body: {
          provider: "google",
          callbackURL,
          errorCallbackURL: "/sign-in",
          disableRedirect: true,
        },
      });
      url = result.url;
    } catch {
      redirect("/sign-in?error=start_failed");
    }
    redirect(url || "/sign-in?error=start_failed");
  }

  return (
    <Card className="auth-panel">
      <BrandMark className="mx-auto mb-6 size-12" />
      <h1>{template ? "Save your template" : "Sign in to AIResume"}</h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--ink-2)]">Continue with your Google account to create a resume or pick up where you left off.</p>
      {process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? (
        <form action={signInWithGoogle}>
          <GoogleSignIn />
          {error && (
            <p role="alert" className="mt-3 text-sm text-[var(--danger)]">
              {error === "access_denied"
                ? "Google sign-in was cancelled. Try again when ready."
                : error === "start_failed"
                  ? "Could not start Google sign-in. Please retry."
                  : "Google sign-in did not finish. Start again in this tab with cookies enabled."}
            </p>
          )}
        </form>
      ) : (
        <p className="mt-3 text-sm text-[var(--ink-2)]">
          {process.env.NODE_ENV === "development"
            ? "Configure Google OAuth in the local environment and restart the app."
            : "Google sign-in is temporarily unavailable."}
        </p>
      )}
    </Card>
  );
}
