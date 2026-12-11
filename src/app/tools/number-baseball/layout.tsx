import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "숫자야구",
  description: "스트라이크와 볼 힌트로 컴퓨터가 정한 숫자를 맞힙니다",
  alternates: { canonical: "/tools/number-baseball/" },
  openGraph: {
    title: "숫자야구",
    description: "스트라이크와 볼 힌트로 컴퓨터가 정한 숫자를 맞힙니다",
    url: "/tools/number-baseball/",
  },
  twitter: {
    title: "숫자야구 | AlphaK Tools",
    description: "스트라이크와 볼 힌트로 컴퓨터가 정한 숫자를 맞힙니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
