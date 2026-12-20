import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "CSS 단위 변환",
  description: "px과 rem 단위를 상호 변환합니다",
  alternates: { canonical: "/tools/css-units/" },
  openGraph: {
    images: OG_IMAGES,
    title: "CSS 단위 변환",
    description: "px과 rem 단위를 상호 변환합니다",
    url: "/tools/css-units/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "CSS 단위 변환 | AlphaK Tools",
    description: "px과 rem 단위를 상호 변환합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
