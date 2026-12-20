import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "JSON → CSV",
  description: "JSON 데이터를 CSV 형식으로 변환합니다",
  alternates: { canonical: "/tools/json-to-csv/" },
  openGraph: {
    images: OG_IMAGES,
    title: "JSON → CSV",
    description: "JSON 데이터를 CSV 형식으로 변환합니다",
    url: "/tools/json-to-csv/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "JSON → CSV | AlphaK Tools",
    description: "JSON 데이터를 CSV 형식으로 변환합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
