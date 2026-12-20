import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "PDF 분할",
  description: "PDF 파일을 원하는 페이지 범위로 분할합니다",
  alternates: { canonical: "/tools/pdf-split/" },
  openGraph: {
    images: OG_IMAGES,
    title: "PDF 분할",
    description: "PDF 파일을 원하는 페이지 범위로 분할합니다",
    url: "/tools/pdf-split/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "PDF 분할 | AlphaK Tools",
    description: "PDF 파일을 원하는 페이지 범위로 분할합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
