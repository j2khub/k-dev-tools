import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "순서 기억",
  description: "차례로 켜지는 칸의 순서를 기억해 그대로 따라 누르는 기억력 게임입니다",
  alternates: { canonical: "/tools/sequence-memory/" },
  openGraph: {
    title: "순서 기억",
    description: "차례로 켜지는 칸의 순서를 기억해 그대로 따라 누르는 기억력 게임입니다",
    url: "/tools/sequence-memory/",
  },
  twitter: {
    title: "순서 기억 | AlphaK Tools",
    description: "차례로 켜지는 칸의 순서를 기억해 그대로 따라 누르는 기억력 게임입니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
