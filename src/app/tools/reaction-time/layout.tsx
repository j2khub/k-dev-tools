import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "반응속도 테스트",
  description: "화면이 초록색으로 바뀌는 순간 눌러 반응속도를 밀리초로 잽니다",
  alternates: { canonical: "/tools/reaction-time/" },
  openGraph: {
    images: OG_IMAGES,
    title: "반응속도 테스트",
    description: "화면이 초록색으로 바뀌는 순간 눌러 반응속도를 밀리초로 잽니다",
    url: "/tools/reaction-time/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "반응속도 테스트 | AlphaK Tools",
    description: "화면이 초록색으로 바뀌는 순간 눌러 반응속도를 밀리초로 잽니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
