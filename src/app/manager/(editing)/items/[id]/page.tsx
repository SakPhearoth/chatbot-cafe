import { notFound } from "next/navigation";
import { ItemForm } from "@/components/manager/item-form";
import { PageTitle } from "@/components/ui/page-title";
import { requireManager } from "@/server/auth/manager";
import { findItem, listCategories } from "@/server/cafe/manage";

export default async function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireManager();
  const { id } = await params;
  const [item, categories] = await Promise.all([findItem(supabase, id), listCategories(supabase)]);
  if (!item) notFound();

  return (
    <>
      <PageTitle>Edit {item.name}</PageTitle>
      <div className="page-gutter pt-2">
        <ItemForm item={item} categories={categories} />
      </div>
    </>
  );
}
