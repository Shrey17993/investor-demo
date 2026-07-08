import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";

const inter = localFont({
  src: [
    { path: "../../public/fonts/Inter-400.ttf", weight: "400" },
    { path: "../../public/fonts/Inter-500.ttf", weight: "500" },
    { path: "../../public/fonts/Inter-600.ttf", weight: "600" },
    { path: "../../public/fonts/Inter-700.ttf", weight: "700" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: [
    { path: "../../public/fonts/JetBrainsMono-400.ttf", weight: "400" },
    { path: "../../public/fonts/JetBrainsMono-500.ttf", weight: "500" },
    { path: "../../public/fonts/JetBrainsMono-600.ttf", weight: "600" },
    { path: "../../public/fonts/JetBrainsMono-700.ttf", weight: "700" },
  ],
  variable: "--font-jetbrains",
  display: "swap",
});

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Phasor — Spatial Intelligence",
  description: "AI Decision Engine for Commercial Buildings",
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="%2308090a"/><text x="16" y="22" font-size="18" font-weight="800" text-anchor="middle" fill="%2300ff66" font-family="monospace">P</text></svg>',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      <body className="min-h-full flex flex-col">
        {process.env.NODE_ENV === 'production' && (
          <Script
            src="https://us-assets.i.posthog.com/static/array.js"
            strategy="afterInteractive"
            id="posthog-init"
            dangerouslySetInnerHTML={{
              __html: `
                !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.async=!0,p.src=s.api_host+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias register register_once unregister people.set people.set_once people.increase people.append people.union people.unregister people.clear_charges people.delete_user".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])}(document,window.posthog||[]);
                posthog.init('phc_demo', {api_host: 'https://us.i.posthog.com', autocapture: false, capture_pageview: true, persistence: 'memory'});
              `,
            }}
          />
        )}
        {children}
      </body>
    </html>
  );
}
