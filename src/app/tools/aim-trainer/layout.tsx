import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "에임 연습",
  description: "화면 곳곳에 나타나는 과녁을 빠르고 정확하게 누르는 연습을 합니다",
  alternates: { canonical: "/tools/aim-trainer/" },
  openGraph: {
    images: OG_IMAGES,
    title: "에임 연습",
    description: "화면 곳곳에 나타나는 과녁을 빠르고 정확하게 누르는 연습을 합니다",
    url: "/tools/aim-trainer/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "에임 연습 | AlphaK Tools",
    description: "화면 곳곳에 나타나는 과녁을 빠르고 정확하게 누르는 연습을 합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
