import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "색깔 글자 테스트",
  description: "글자의 뜻이 아니라 글자 색을 고르는 집중력 테스트입니다",
  alternates: { canonical: "/tools/color-word/" },
  openGraph: {
    images: OG_IMAGES,
    title: "색깔 글자 테스트",
    description: "글자의 뜻이 아니라 글자 색을 고르는 집중력 테스트입니다",
    url: "/tools/color-word/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "색깔 글자 테스트 | AlphaK Tools",
    description: "글자의 뜻이 아니라 글자 색을 고르는 집중력 테스트입니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
