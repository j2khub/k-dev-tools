import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "진법 변환기",
  description: "2진수, 8진수, 10진수, 16진수를 상호 변환합니다",
  alternates: { canonical: "/tools/number-base/" },
  openGraph: {
    images: OG_IMAGES,
    title: "진법 변환기",
    description: "2진수, 8진수, 10진수, 16진수를 상호 변환합니다",
    url: "/tools/number-base/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "진법 변환기 | AlphaK Tools",
    description: "2진수, 8진수, 10진수, 16진수를 상호 변환합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
