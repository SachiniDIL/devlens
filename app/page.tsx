import DevLensApp from "./components/DevLensApp";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const { user = "sachini-dev" } = await searchParams;
  return <DevLensApp initialUsername={user} />;
}
