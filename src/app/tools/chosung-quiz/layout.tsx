import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "초성 퀴즈",
  description: "초성만 보고 어떤 낱말인지 맞히는 퀴즈입니다",
  alternates: { canonical: "/tools/chosung-quiz/" },
  openGraph: {
    images: OG_IMAGES,
    title: "초성 퀴즈",
    description: "초성만 보고 어떤 낱말인지 맞히는 퀴즈입니다",
    url: "/tools/chosung-quiz/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "초성 퀴즈 | AlphaK Tools",
    description: "초성만 보고 어떤 낱말인지 맞히는 퀴즈입니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
