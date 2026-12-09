import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hex",
  description:
    "Explore career tracks across every industry, match with verified peer mentors, schedule mock interviews, and access free campus career tools.",
  icons: {
    icon: "/brand/hex-icon.png",
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var isApp = window.location.pathname.startsWith('/app');
    if (isApp && localStorage.getItem('hex-theme') === 'dark') {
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
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] antialiased">
        {children}
      </body>
    </html>
  );
}
