import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "NoteSync Pro",
  description: "A fullstack notes application with tags, search, and autosave",
};

// PUBLIC_INTERFACE
/**
 * Root layout wrapping all pages with AuthProvider for authentication state.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
