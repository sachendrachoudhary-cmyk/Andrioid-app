import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GYAVU — A clearer way to learn | Learn Smarter. Rise Higher.",
  description:
    "GYAVU is India's focused academic ecosystem for Class 11 & 12 PCMB, JEE, NEET, IISER IAT, NEST, and BSc-MSc Dual students — NCERT mastery, 500+ PYQs, AI doubt solving, personalized Sunday All-India live tests, and 1:1 mentorship.",
  icons: {
    icon: "/images/gyavu-logo.png",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = window.localStorage.getItem('gyavu-theme');
    if (stored === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-[#00B79E]/20">
        {children}
      </body>
    </html>
  );
}
