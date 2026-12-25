import { ItemForm } from "@/components/manager/item-form";
import { PageTitle } from "@/components/ui/page-title";
import { requireManager } from "@/server/auth/manager";
import { listCategories } from "@/server/cafe/manage";

export default async function NewItemPage() {
  const { supabase } = await requireManager();
  const categories = await listCategories(supabase);

  return (
    <>
      <PageTitle>Add an item</PageTitle>
      <div className="page-gutter flex flex-col gap-7 pt-2">
        <p className="max-w-2xl text-lg leading-normal">The item stays hidden until you choose to show it.</p>
        <ItemForm categories={categories} />
      </div>
    </>
  );
}
