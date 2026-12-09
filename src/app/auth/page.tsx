import { redirect } from "next/navigation";
import { getCurrentUser, isGoogleOAuthConfigured } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect("/app");
  }

  const params = await searchParams;
  const errorMap: Record<string, string> = {
    oauth_failed: "Google sign-in failed. Please try again.",
    oauth_unavailable: "Google sign-in is not configured yet.",
  };

  return (
    <AuthForm
      googleOAuthEnabled={isGoogleOAuthConfigured()}
      initialError={params.error ? errorMap[params.error] : undefined}
    />
  );
}
