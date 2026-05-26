import RepoFullPage from "@/app/components/RepoFullPage";

export default async function Page({
  params,
}: {
  params: Promise<{ owner: string; name: string }>;
}) {
  const { owner, name } = await params;
  return <RepoFullPage owner={owner} name={name} />;
}
