import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "해시 생성기",
  description: "SHA-256, SHA-512, MD5 해시를 생성합니다",
  alternates: { canonical: "/tools/hash-generator/" },
  openGraph: {
    images: OG_IMAGES,
    title: "해시 생성기",
    description: "SHA-256, SHA-512, MD5 해시를 생성합니다",
    url: "/tools/hash-generator/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "해시 생성기 | AlphaK Tools",
    description: "SHA-256, SHA-512, MD5 해시를 생성합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
