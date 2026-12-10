import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "게임",
  description:
    "반응속도 테스트, 타자 연습, 사다리타기, 돌림판, 오목, 구구단 퀴즈 등 설치 없이 바로 하는 브라우저 게임",
  alternates: { canonical: "/games/" },
  openGraph: {
    title: "게임",
    description: "설치 없이 바로 하는 브라우저 게임 모음",
    url: "/games/",
  },
  twitter: {
    title: "게임 | AlphaK Tools",
    description: "설치 없이 바로 하는 브라우저 게임 모음",
  },
};

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
