import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "단위 변환기",
  description: "길이, 무게, 온도, 속도 단위를 상호 변환합니다",
  alternates: { canonical: "/tools/unit-converter/" },
  openGraph: {
    images: OG_IMAGES,
    title: "단위 변환기",
    description: "길이, 무게, 온도, 속도 단위를 상호 변환합니다",
    url: "/tools/unit-converter/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "단위 변환기 | AlphaK Tools",
    description: "길이, 무게, 온도, 속도 단위를 상호 변환합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
