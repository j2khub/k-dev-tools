import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "카드 짝맞추기",
  description: "뒤집힌 카드 중 같은 그림 두 장을 찾아 모두 짝지어 봅니다",
  alternates: { canonical: "/tools/memory-cards/" },
  openGraph: {
    images: OG_IMAGES,
    title: "카드 짝맞추기",
    description: "뒤집힌 카드 중 같은 그림 두 장을 찾아 모두 짝지어 봅니다",
    url: "/tools/memory-cards/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "카드 짝맞추기 | AlphaK Tools",
    description: "뒤집힌 카드 중 같은 그림 두 장을 찾아 모두 짝지어 봅니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
