import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "The CodeBreakers Club · Breaking Codes, Creating Minds",
  description:
    "The CodeBreakers Club (TCB) showcase, Ramdeobaba University, Nagpur. Hackathons, workshops, competitive programming, design, achievements and our crew.",
  openGraph: {
    title: "The CodeBreakers Club",
    description: "Breaking Codes, Creating Minds. Explore TCB's domains, race through our events, and meet our builders.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080c12",
};

/**
 * Applies the saved theme before first paint so a returning visitor never sees the wrong
 * colours flash. The key matches THEME_KEY in lib/theme.ts.
 */
const themeBoot = `try{if(localStorage.getItem("tcb-theme")==="ink")document.documentElement.dataset.theme="ink"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrains.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
