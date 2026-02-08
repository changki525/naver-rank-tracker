import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NaverRank - 네이버 블로그 순위 추적기",
  description:
    "키워드만 입력하면 3초 만에 내 블로그 순위를 확인하세요. 실시간 네이버 블로그 순위 추적 서비스.",
  keywords: [
    "네이버 블로그",
    "블로그 순위",
    "키워드 순위",
    "블로그 순위 추적",
    "네이버 검색",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-gray-900`}
      >
        {children}
      </body>
    </html>
  );
}
