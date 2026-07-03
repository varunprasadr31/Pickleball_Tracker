import { LogGameView } from "@/components/forms/log-game-view";

export default async function EditLogGamePage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;

  return <LogGameView gameId={gameId} />;
}
