import { AppExperience } from "@/components/AppExperience";
import { defaultProvider } from "@/lib/providers";
import { AppShell } from "@/components/shared/AppShell";
type HomePageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};
export default async function HomePage({ searchParams }: HomePageProps) {
  const params = (await searchParams) ?? {};
  const country =
    typeof params.country === "string" ? params.country.toUpperCase() : undefined;
  const itemId = typeof params.id === "string" ? params.id : undefined;
return (
    <AppShell
      intro="Select a country to explore what is trending there."
      statusItems={[
        {
          label: "Current country",
          value: country ?? "No country selected"
        },
        {
          label: "Selected item",
          value: itemId ?? "No item selected"
        },
        {
          label: "Default provider",
          value: defaultProvider.label
        }
      ]}
    >
      <AppExperience />
    </AppShell>
  );
}