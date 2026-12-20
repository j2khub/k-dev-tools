// 링크 공유 미리보기 그림. Next.js 는 하위 페이지가 openGraph 를 새로 쓰면
// 상위 레이아웃의 images 를 물려주지 않으므로 페이지마다 이 값을 넣는다.
export const OG_IMAGES = [
  { url: "/og.jpg", width: 1200, height: 630, alt: "AlphaK Tools" },
];

export const TWITTER_IMAGE = {
  card: "summary_large_image" as const,
  images: ["/og.jpg"],
};
