import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "QR 코드 리더",
  description: "이미지 업로드 또는 카메라로 QR 코드를 스캔합니다",
  alternates: { canonical: "/tools/qr-reader/" },
  openGraph: {
    images: OG_IMAGES,
    title: "QR 코드 리더",
    description: "이미지 업로드 또는 카메라로 QR 코드를 스캔합니다",
    url: "/tools/qr-reader/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "QR 코드 리더 | AlphaK Tools",
    description: "이미지 업로드 또는 카메라로 QR 코드를 스캔합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
