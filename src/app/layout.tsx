import type { Metadata } from "next";
import "@fontsource-variable/lexend"; // the font files are installed with npm, so no download at build time
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Management System",
  description: "Manage students, courses and enrollments",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
