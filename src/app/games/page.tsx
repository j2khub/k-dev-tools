import { tools } from "@/lib/tools-list";
import { ToolCard } from "@/components/ToolCard";

const games = tools.filter((t) => t.category === "게임");

export default function GamesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">게임</h1>
        <p className="text-muted-foreground">
          설치·가입 없이 바로 시작하세요. 기록은 이 브라우저에만 남습니다.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {games.map((game) => (
          <ToolCard key={game.href} tool={game} />
        ))}
      </div>
    </div>
  );
}
