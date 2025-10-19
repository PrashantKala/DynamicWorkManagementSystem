import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "JewelFlow Dashboard",
  description: "Manage your jewelry business with ease.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      {/* The suppressHydrationWarning prop is added directly to the <body> tag.
        This is a targeted fix for a common issue where browser extensions (like Grammarly)
        inject attributes into the DOM before React can hydrate the page. This causes a mismatch
        between the server-rendered HTML and the client-side HTML, triggering a warning.
        Adding this prop tells React to ignore attribute mismatches on this specific element.
      */}
      <body className={inter.className} suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  );
}

