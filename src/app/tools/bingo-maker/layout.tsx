import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "빙고판 만들기",
  description: "숫자나 낱말로 무작위 빙고판을 만들고 칸을 눌러 표시합니다",
  alternates: { canonical: "/tools/bingo-maker/" },
  openGraph: {
    images: OG_IMAGES,
    title: "빙고판 만들기",
    description: "숫자나 낱말로 무작위 빙고판을 만들고 칸을 눌러 표시합니다",
    url: "/tools/bingo-maker/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "빙고판 만들기 | AlphaK Tools",
    description: "숫자나 낱말로 무작위 빙고판을 만들고 칸을 눌러 표시합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
