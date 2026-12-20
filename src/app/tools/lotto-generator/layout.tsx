import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "로또 번호 생성기",
  description: "1부터 45까지 숫자 중 6개를 무작위로 뽑습니다. 고정·제외 번호를 정할 수 있습니다",
  alternates: { canonical: "/tools/lotto-generator/" },
  openGraph: {
    images: OG_IMAGES,
    title: "로또 번호 생성기",
    description: "1부터 45까지 숫자 중 6개를 무작위로 뽑습니다. 고정·제외 번호를 정할 수 있습니다",
    url: "/tools/lotto-generator/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "로또 번호 생성기 | AlphaK Tools",
    description: "1부터 45까지 숫자 중 6개를 무작위로 뽑습니다. 고정·제외 번호를 정할 수 있습니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
