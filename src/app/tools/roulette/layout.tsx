import type { Metadata } from "next";
import { OG_IMAGES, TWITTER_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "돌림판",
  description: "항목을 넣고 돌림판을 돌려 하나를 뽑습니다. 가중치를 줄 수 있습니다",
  alternates: { canonical: "/tools/roulette/" },
  openGraph: {
    images: OG_IMAGES,
    title: "돌림판",
    description: "항목을 넣고 돌림판을 돌려 하나를 뽑습니다. 가중치를 줄 수 있습니다",
    url: "/tools/roulette/",
  },
  twitter: {
    ...TWITTER_IMAGE,
    title: "돌림판 | AlphaK Tools",
    description: "항목을 넣고 돌림판을 돌려 하나를 뽑습니다. 가중치를 줄 수 있습니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
