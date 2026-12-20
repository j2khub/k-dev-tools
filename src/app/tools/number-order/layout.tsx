import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "순서대로 누르기",
  description: "흩어진 숫자를 1부터 차례로 빠르게 누르는 집중력 게임입니다",
  alternates: { canonical: "/tools/number-order/" },
  openGraph: {
    images: OG_IMAGES,
    title: "순서대로 누르기",
    description: "흩어진 숫자를 1부터 차례로 빠르게 누르는 집중력 게임입니다",
    url: "/tools/number-order/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "순서대로 누르기 | AlphaK Tools",
    description: "흩어진 숫자를 1부터 차례로 빠르게 누르는 집중력 게임입니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
