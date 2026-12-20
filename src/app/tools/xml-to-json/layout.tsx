import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "XML → JSON",
  description: "XML 데이터를 JSON 구조로 변환합니다",
  alternates: { canonical: "/tools/xml-to-json/" },
  openGraph: {
    images: OG_IMAGES,
    title: "XML → JSON",
    description: "XML 데이터를 JSON 구조로 변환합니다",
    url: "/tools/xml-to-json/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "XML → JSON | AlphaK Tools",
    description: "XML 데이터를 JSON 구조로 변환합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
