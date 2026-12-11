import { tools } from "@/lib/tools-list";
import { ToolCard } from "@/components/ToolCard";

const games = tools.filter((t) => t.category === "게임");

// 게임이 늘어나 종류별로 묶어 보여 준다. 여기 없는 게임은 "그 밖의 게임"에 모인다.
const GROUPS: { title: string; slugs: string[] }[] = [
  {
    title: "퍼즐·두뇌",
    slugs: ["gomoku", "sudoku", "minesweeper", "number-baseball", "memory-cards", "chosung-quiz", "times-table"],
  },
  {
    title: "순발력·측정",
    slugs: [
      "reaction-time",
      "typing-practice",
      "number-order",
      "click-speed",
      "aim-trainer",
      "color-word",
      "sequence-memory",
    ],
  },
  {
    title: "뽑기·정하기",
    slugs: [
      "ladder-game",
      "roulette",
      "menu-picker",
      "lotto-generator",
      "dice-coin",
      "rock-paper-scissors",
      "team-splitter",
      "bingo-maker",
    ],
  },
];

const slugOf = (href: string) => href.replace("/tools/", "");
const grouped = new Set(GROUPS.flatMap((g) => g.slugs));
const sections = [
  ...GROUPS.map((g) => ({
    title: g.title,
    items: g.slugs.map((s) => games.find((t) => slugOf(t.href) === s)).filter((t) => t !== undefined),
  })),
  { title: "그 밖의 게임", items: games.filter((t) => !grouped.has(slugOf(t.href))) },
].filter((s) => s.items.length > 0);

export default function GamesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">게임</h1>
        <p className="text-muted-foreground">
          설치·가입 없이 바로 시작하세요. 기록은 이 브라우저에만 남습니다.
        </p>
      </div>
      <div className="space-y-10">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-semibold mb-3">
              {section.title} <span className="text-sm font-normal text-muted-foreground">{section.items.length}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {section.items.map((game) => (
                <ToolCard key={game.href} tool={game} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
