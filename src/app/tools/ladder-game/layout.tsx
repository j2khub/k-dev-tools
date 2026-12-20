import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "사다리타기",
  description: "참가자와 결과를 넣고 사다리를 타서 공정하게 정합니다",
  alternates: { canonical: "/tools/ladder-game/" },
  openGraph: {
    images: OG_IMAGES,
    title: "사다리타기",
    description: "참가자와 결과를 넣고 사다리를 타서 공정하게 정합니다",
    url: "/tools/ladder-game/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "사다리타기 | AlphaK Tools",
    description: "참가자와 결과를 넣고 사다리를 타서 공정하게 정합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
