import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "클릭 속도 테스트",
  description: "정해진 시간 동안 몇 번 클릭하는지 세어 초당 클릭 수를 잽니다",
  alternates: { canonical: "/tools/click-speed/" },
  openGraph: {
    title: "클릭 속도 테스트",
    description: "정해진 시간 동안 몇 번 클릭하는지 세어 초당 클릭 수를 잽니다",
    url: "/tools/click-speed/",
  },
  twitter: {
    title: "클릭 속도 테스트 | AlphaK Tools",
    description: "정해진 시간 동안 몇 번 클릭하는지 세어 초당 클릭 수를 잽니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
