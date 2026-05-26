import RepoSlideOver from "@/app/components/RepoSlideOver";

export default async function ModalPage({
  params,
}: {
  params: Promise<{ owner: string; name: string }>;
}) {
  const { owner, name } = await params;
  return <RepoSlideOver owner={owner} name={name} />;
}
