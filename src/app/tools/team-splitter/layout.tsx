import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "팀 나누기",
  description: "이름을 넣으면 무작위로 섞어 인원이 고르게 팀을 나눕니다",
  alternates: { canonical: "/tools/team-splitter/" },
  openGraph: {
    images: OG_IMAGES,
    title: "팀 나누기",
    description: "이름을 넣으면 무작위로 섞어 인원이 고르게 팀을 나눕니다",
    url: "/tools/team-splitter/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "팀 나누기 | AlphaK Tools",
    description: "이름을 넣으면 무작위로 섞어 인원이 고르게 팀을 나눕니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
