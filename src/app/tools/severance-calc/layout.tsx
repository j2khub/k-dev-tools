import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "퇴직금 계산기",
  description: "근로기준법에 따라 1년 이상 근무한 근로자의 퇴직금을 계산합니다",
  alternates: { canonical: "/tools/severance-calc/" },
  openGraph: {
    images: OG_IMAGES,
    title: "퇴직금 계산기",
    description: "근로기준법에 따라 1년 이상 근무한 근로자의 퇴직금을 계산합니다",
    url: "/tools/severance-calc/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "퇴직금 계산기 | AlphaK Tools",
    description: "근로기준법에 따라 1년 이상 근무한 근로자의 퇴직금을 계산합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
