import type { Metadata } from "next";
import { Audiowide, Black_Ops_One, Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const audiowide = Audiowide({
  variable: "--font-audiowide",
  subsets: ["latin"],
  weight: "400",
});

const blackOpsOne = Black_Ops_One({
  variable: "--font-black-ops-one",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "DX Travel by Fred | Take the scenic route",
  description:
    "A personal travel journal of stories, photographs, and little detours from a life spent exploring.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${audiowide.variable} ${blackOpsOne.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <footer className="site-footer">
          <p>
            © 2026{" "}
            <span className="site-footer-f">F</span><span className="site-footer-four">4</span><span className="site-footer-hec">HEC</span>
          </p>
        </footer>
      </body>
    </html>
  );
}
