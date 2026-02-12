import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Robomaestro",
  description: "Your personal Spanish pronunciation coach.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
