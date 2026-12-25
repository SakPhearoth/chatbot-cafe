import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/manager/sign-out-button";
import { PageTitle } from "@/components/ui/page-title";
import { checkManager, connectAsVisitor } from "@/server/auth/manager";

export default async function ManagerPage() {
  const manager = await checkManager(await connectAsVisitor());
  if (!manager.ok) redirect("/manager/sign-in");

  return (
    <>
      <PageTitle>Manager</PageTitle>
      <div className="page-gutter flex flex-col gap-6 pt-4">
        <p className="text-lg leading-normal wrap-anywhere">You’re signed in as {manager.email}.</p>
        <SignOutButton />
      </div>
    </>
  );
}
