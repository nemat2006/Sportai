import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SportAI | Your intelligent sports companion",
  description: "A personal AI assistant for training, nutrition, sports science and match analysis."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
