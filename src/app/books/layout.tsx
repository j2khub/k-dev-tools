import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "베스트셀러 도서",
  description:
    "예스24 종합·월간 베스트셀러와 주목할 신간 도서 목록을 확인하세요.",
  alternates: { canonical: "/books/" },
  openGraph: {
    images: OG_IMAGES,
    title: "베스트셀러 도서",
    description: "예스24 종합·월간 베스트셀러와 주목할 신간 도서 목록",
    url: "/books",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "베스트셀러 도서 | AlphaK Tools",
    description: "예스24 종합·월간 베스트셀러와 주목할 신간 도서 목록",
  },
};

export default function BooksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
