import { MapHeader } from "@/components/samsarah/map-header";

// Shared frame for the Team view, the all-capabilities view and each agent's own map.
export default function CapabilityMapLayout({ children }: LayoutProps<"/samsarah/capability-map">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <MapHeader />
      {children}
    </main>
  );
}
