import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Office Attendance System",
  description: "AI-powered face recognition office attendance system",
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
