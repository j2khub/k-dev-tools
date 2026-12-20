import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "주사위·동전 던지기",
  description: "주사위를 굴리거나 동전을 던져 무작위로 결과를 정합니다",
  alternates: { canonical: "/tools/dice-coin/" },
  openGraph: {
    images: OG_IMAGES,
    title: "주사위·동전 던지기",
    description: "주사위를 굴리거나 동전을 던져 무작위로 결과를 정합니다",
    url: "/tools/dice-coin/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "주사위·동전 던지기 | AlphaK Tools",
    description: "주사위를 굴리거나 동전을 던져 무작위로 결과를 정합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
