import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "오목",
  description: "컴퓨터나 친구와 15×15 판에서 오목을 둡니다",
  alternates: { canonical: "/tools/gomoku/" },
  openGraph: {
    images: OG_IMAGES,
    title: "오목",
    description: "컴퓨터나 친구와 15×15 판에서 오목을 둡니다",
    url: "/tools/gomoku/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "오목 | AlphaK Tools",
    description: "컴퓨터나 친구와 15×15 판에서 오목을 둡니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
