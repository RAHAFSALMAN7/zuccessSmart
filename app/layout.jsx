import "./globals.css";
import { Cairo, DM_Sans } from "next/font/google";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata = {
  title: "Zuccess Smart Homes",
  description: "Zuccess Smart Homes landing page",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/styles/critical.css" as="style" />
        <link rel="stylesheet" href="/styles/critical.css" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              try {
                var doc = document.documentElement;
                var savedLang = localStorage.getItem("zuccess_lang");
                if (savedLang === "en" || savedLang === "ar") {
                  doc.lang = savedLang;
                  doc.dir = savedLang === "ar" ? "rtl" : "ltr";
                }
                var saved = localStorage.getItem("theme");
                if (saved === "light") {
                  doc.classList.remove("dark");
                  doc.classList.add("light");
                } else {
                  doc.classList.remove("light");
                  doc.classList.add("dark");
                }
              } catch (_) {
                document.documentElement.classList.add("dark");
              }
            })();`,
          }}
        />
      </head>
      <body className={`${cairo.variable} ${dmSans.variable}`}>{children}</body>
    </html>
  );
}
