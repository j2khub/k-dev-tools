import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "지뢰찾기",
  description: "숫자 힌트로 지뢰 위치를 추리하며 안전한 칸을 모두 엽니다",
  alternates: { canonical: "/tools/minesweeper/" },
  openGraph: {
    title: "지뢰찾기",
    description: "숫자 힌트로 지뢰 위치를 추리하며 안전한 칸을 모두 엽니다",
    url: "/tools/minesweeper/",
  },
  twitter: {
    title: "지뢰찾기 | AlphaK Tools",
    description: "숫자 힌트로 지뢰 위치를 추리하며 안전한 칸을 모두 엽니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
