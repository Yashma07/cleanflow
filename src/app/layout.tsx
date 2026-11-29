import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "CLEANFLOW | River Cleaning & Restoration Platform",
  description:
    "Community-driven physical river cleaning supported by digital pollution reporting, volunteer coordination, and transparent restoration tracking.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const currentUser = await getCurrentUser();
  const navUser = currentUser
    ? {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
      }
    : null;

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col font-sans">
        <Navbar initialUser={navUser} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
