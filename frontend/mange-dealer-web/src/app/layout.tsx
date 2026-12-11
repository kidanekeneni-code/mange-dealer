import type { Metadata, Viewport } from "next";
import FirstTimeClientGuide from "../components/FirstTimeClientGuide";
import FloatingHelpChat from "../components/FloatingHelpChat";
import OfflineBanner from "../components/OfflineBanner";
import PresenceHeartbeat from "../components/PresenceHeartbeat";
import ServiceWorkerRegister from "../components/ServiceWorkerRegister";
import ThemeLanguageSync from "../components/ThemeLanguageSync";
import { LanguageProvider } from "../lib/language";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Mengistu Dealer Platform",
  description:
    "A personal dealer platform for listings, requests, booking, and client contact.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black",
    title: "Mengistu",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

const themeInitScript = `
(function() {
  try {
    var root = document.documentElement;
    var allowed = [
      'mengistu-red',
      'graphite',
      'midnight-slate',
      'charcoal-grey',
      'rouge-cognac',
      'slate-white',
      'moonlight-blue'
    ];
    var saved = null;
    try { saved = localStorage.getItem('mange-dealer-theme'); } catch (e) {}
    var active = allowed.indexOf(saved) !== -1 ? saved : 'mengistu-red';
    root.dataset.theme = active;
    if (active === 'slate-white') {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    } else {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    }
    var lang = null;
    try { lang = localStorage.getItem('mengistuLanguage'); } catch (e) {}
    if (!lang) { try { lang = sessionStorage.getItem('mengistuLanguage'); } catch (e) {} }
    if (!lang && document.cookie) {
      var m = document.cookie.match(/(?:^|;\\s*)mengistuLanguage=([^;]+)/);
      if (m) { try { lang = decodeURIComponent(m[1]); } catch (e) {} }
    }
    if (!lang && window.name && window.name.indexOf('__mengistuLang__=') !== -1) {
      var part = window.name.split('__mengistuLang__=')[1].split(';')[0];
      try { lang = decodeURIComponent(part); } catch (e) {}
    }
    if (lang === 'Afaan Oromo') root.lang = 'om';
    else if (lang === 'አማርኛ') root.lang = 'am';
    else root.lang = 'en';
  } catch (e) {
    document.documentElement.dataset.theme = 'mengistu-red';
    document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = 'dark';
  }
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
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <LanguageProvider>
          <ThemeLanguageSync />
          <ServiceWorkerRegister />
          <OfflineBanner />
          {children}
          <FirstTimeClientGuide />
          <PresenceHeartbeat />
          <FloatingHelpChat />
        </LanguageProvider>
      </body>
    </html>
  );
}