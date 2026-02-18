import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "재택근무 시간 트래커",
  description: "재택근무자를 위한 심플한 업무 시간 트래킹"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="dark">
      <body>{children}</body>
    </html>
  );
}
