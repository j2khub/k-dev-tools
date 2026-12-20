import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "순서 기억",
  description: "차례로 켜지는 칸의 순서를 기억해 그대로 따라 누르는 기억력 게임입니다",
  alternates: { canonical: "/tools/sequence-memory/" },
  openGraph: {
    images: OG_IMAGES,
    title: "순서 기억",
    description: "차례로 켜지는 칸의 순서를 기억해 그대로 따라 누르는 기억력 게임입니다",
    url: "/tools/sequence-memory/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "순서 기억 | AlphaK Tools",
    description: "차례로 켜지는 칸의 순서를 기억해 그대로 따라 누르는 기억력 게임입니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
