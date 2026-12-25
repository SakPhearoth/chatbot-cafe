import { HoursForm } from "@/components/manager/hours-form";
import { PageTitle } from "@/components/ui/page-title";
import { requireManager } from "@/server/auth/manager";
import { listHours } from "@/server/cafe/manage";

export default async function ManagerHoursPage() {
  const { supabase } = await requireManager();

  return (
    <>
      <PageTitle>Opening hours</PageTitle>
      <div className="page-gutter pt-2">
        <HoursForm days={await listHours(supabase)} />
      </div>
    </>
  );
}
