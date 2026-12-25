import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Graph-Based Data Modeling and Query System",
  description: "Dodge AI Task",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
