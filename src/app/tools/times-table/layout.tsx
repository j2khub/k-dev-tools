import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "구구단 퀴즈",
  description: "원하는 단을 골라 구구단 문제를 풀고 점수와 틀린 문제를 확인합니다",
  alternates: { canonical: "/tools/times-table/" },
  openGraph: {
    images: OG_IMAGES,
    title: "구구단 퀴즈",
    description: "원하는 단을 골라 구구단 문제를 풀고 점수와 틀린 문제를 확인합니다",
    url: "/tools/times-table/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "구구단 퀴즈 | AlphaK Tools",
    description: "원하는 단을 골라 구구단 문제를 풀고 점수와 틀린 문제를 확인합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
