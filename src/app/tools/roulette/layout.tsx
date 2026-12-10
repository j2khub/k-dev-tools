import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "돌림판",
  description: "항목을 넣고 돌림판을 돌려 하나를 뽑습니다. 가중치를 줄 수 있습니다",
  alternates: { canonical: "/tools/roulette/" },
  openGraph: {
    title: "돌림판",
    description: "항목을 넣고 돌림판을 돌려 하나를 뽑습니다. 가중치를 줄 수 있습니다",
    url: "/tools/roulette/",
  },
  twitter: {
    title: "돌림판 | AlphaK Tools",
    description: "항목을 넣고 돌림판을 돌려 하나를 뽑습니다. 가중치를 줄 수 있습니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
