import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "가위바위보",
  description: "컴퓨터와 가위바위보를 하며 연승 기록에 도전합니다",
  alternates: { canonical: "/tools/rock-paper-scissors/" },
  openGraph: {
    title: "가위바위보",
    description: "컴퓨터와 가위바위보를 하며 연승 기록에 도전합니다",
    url: "/tools/rock-paper-scissors/",
  },
  twitter: {
    title: "가위바위보 | AlphaK Tools",
    description: "컴퓨터와 가위바위보를 하며 연승 기록에 도전합니다",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
