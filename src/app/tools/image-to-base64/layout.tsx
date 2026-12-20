import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "이미지 → Base64",
  description: "이미지 파일을 Base64 문자열로 변환합니다",
  alternates: { canonical: "/tools/image-to-base64/" },
  openGraph: {
    images: OG_IMAGES,
    title: "이미지 → Base64",
    description: "이미지 파일을 Base64 문자열로 변환합니다",
    url: "/tools/image-to-base64/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "이미지 → Base64 | AlphaK Tools",
    description: "이미지 파일을 Base64 문자열로 변환합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
