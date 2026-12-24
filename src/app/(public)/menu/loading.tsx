import { PageTitle } from "@/components/ui/page-title";

export default function MenuLoading() {
  return (
    <>
      <PageTitle>Menu</PageTitle>
      <p role="status" className="sr-only">
        Loading the menu
      </p>
      <div aria-hidden="true" className="page-gutter grid gap-x-10 gap-y-6 pt-20 pb-24 md:grid-cols-[1fr_1.7fr] lg:gap-x-18">
        <div className="h-55 animate-pulse rounded-photo bg-line md:h-80 lg:h-105" />
        <div className="flex flex-col gap-6">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-photo bg-line" />
          ))}
        </div>
      </div>
    </>
  );
}
