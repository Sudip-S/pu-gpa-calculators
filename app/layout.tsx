import type { Metadata } from "next";
import "./globals.css";
import "./gradebook.css";

export const metadata: Metadata = {
  title: "Purbanchal University GPA Calculator | BE Computer",
  description:
    "Estimate semester GPA and cumulative GPA for Purbanchal University BE Computer students in the 2010–2020 batch. Save grades in your browser.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
