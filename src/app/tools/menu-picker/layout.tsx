import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "점심 메뉴 고르기",
  description: "오늘 뭐 먹을지 종류별 메뉴 중에서 무작위로 골라 줍니다",
  alternates: { canonical: "/tools/menu-picker/" },
  openGraph: {
    images: OG_IMAGES,
    title: "점심 메뉴 고르기",
    description: "오늘 뭐 먹을지 종류별 메뉴 중에서 무작위로 골라 줍니다",
    url: "/tools/menu-picker/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "점심 메뉴 고르기 | AlphaK Tools",
    description: "오늘 뭐 먹을지 종류별 메뉴 중에서 무작위로 골라 줍니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
