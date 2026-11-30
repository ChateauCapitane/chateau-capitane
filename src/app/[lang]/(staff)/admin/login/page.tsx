import { LoginForm } from "@/components/admin/auth-forms";
import { PageHeader } from "@/components/ui/page-header";

const reasons: Record<string, string> = {
  "signed-out": "Your session ended. Please sign in again.",
  "logged-out": "You are signed out.",
  unavailable: "Staff sign-in is unavailable right now. Please try again shortly.",
};

export default async function LoginPage({ searchParams }: PageProps<"/[lang]/admin/login">) {
  const { reason } = await searchParams;
  return (
    <div className="mx-auto w-full max-w-md border border-gold/25 bg-ink-900 p-6 sm:p-10 md:mt-6">
      <PageHeader eyebrow="Staff" title="Sign in"
        intro={(typeof reason === "string" && Object.hasOwn(reasons, reason) && reasons[reason]) || "For invited restaurant staff only."} />
      <div className="mt-10"><LoginForm /></div>
    </div>
  );
}
