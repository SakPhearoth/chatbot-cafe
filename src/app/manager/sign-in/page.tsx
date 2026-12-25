import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/manager/sign-in-form";
import { PageTitle } from "@/components/ui/page-title";
import { checkManager, connectAsVisitor } from "@/server/auth/manager";

export const metadata: Metadata = { title: "Manager sign-in" };

export default async function SignInPage() {
  const manager = await checkManager(await connectAsVisitor());
  if (manager.ok) redirect("/manager");

  return (
    <>
      <PageTitle>Sign in</PageTitle>
      <div className="page-gutter pt-4">
        <SignInForm />
      </div>
    </>
  );
}
