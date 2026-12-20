import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "CSV → JSON",
  description: "CSV 데이터를 JSON 형식으로 변환합니다",
  alternates: { canonical: "/tools/csv-to-json/" },
  openGraph: {
    images: OG_IMAGES,
    title: "CSV → JSON",
    description: "CSV 데이터를 JSON 형식으로 변환합니다",
    url: "/tools/csv-to-json/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "CSV → JSON | AlphaK Tools",
    description: "CSV 데이터를 JSON 형식으로 변환합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
