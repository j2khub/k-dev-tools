import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "스도쿠",
  description: "가로·세로·3×3 칸에 1~9가 한 번씩 들어가도록 빈칸을 채웁니다",
  alternates: { canonical: "/tools/sudoku/" },
  openGraph: {
    images: OG_IMAGES,
    title: "스도쿠",
    description: "가로·세로·3×3 칸에 1~9가 한 번씩 들어가도록 빈칸을 채웁니다",
    url: "/tools/sudoku/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "스도쿠 | AlphaK Tools",
    description: "가로·세로·3×3 칸에 1~9가 한 번씩 들어가도록 빈칸을 채웁니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
