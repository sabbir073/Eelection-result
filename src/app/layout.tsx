import type { Metadata } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";

const banglaSans = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-bangla",
});

export const metadata: Metadata = {
  title: "নির্বাচনী ফলাফল - ঢাকা ১৮",
  description: "১১৩তম জাতীয় সংসদ নির্বাচন ২০২৬ - রিয়েল টাইম ভোট ফলাফল",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body className={`${banglaSans.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
