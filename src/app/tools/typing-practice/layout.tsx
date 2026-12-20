import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "타자 연습",
  description: "한글·영문 문장을 따라 치며 타수와 정확도를 잽니다",
  alternates: { canonical: "/tools/typing-practice/" },
  openGraph: {
    images: OG_IMAGES,
    title: "타자 연습",
    description: "한글·영문 문장을 따라 치며 타수와 정확도를 잽니다",
    url: "/tools/typing-practice/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "타자 연습 | AlphaK Tools",
    description: "한글·영문 문장을 따라 치며 타수와 정확도를 잽니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
