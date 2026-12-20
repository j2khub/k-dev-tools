import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "Base64 → 이미지",
  description: "Base64 문자열을 이미지로 변환하여 미리보기합니다",
  alternates: { canonical: "/tools/base64-to-image/" },
  openGraph: {
    images: OG_IMAGES,
    title: "Base64 → 이미지",
    description: "Base64 문자열을 이미지로 변환하여 미리보기합니다",
    url: "/tools/base64-to-image/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "Base64 → 이미지 | AlphaK Tools",
    description: "Base64 문자열을 이미지로 변환하여 미리보기합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
