import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { RESCUE_SCRIPT } from "@/lib/live-update";
import { AppShell } from "@/components/app-shell";
import { SyncDialogs } from "@/components/account/adopt-dialog";
import { AuthGate } from "@/components/account/login-screen";
import { StoreProvider } from "@/components/providers/store-provider";
import { ToastProvider } from "@/components/providers/toast-provider";

/* Písmo se stáhne při buildu a jede z balíku, appka v telefonu na síť nečeká. */
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "MicroWins",
  description: "Stromová evidence denních rekordů. Každý den jeden malý rekord.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EBF1F5" },
    { media: "(prefers-color-scheme: dark)", color: "#08111D" },
  ],
  // Nativní appka: obsah až do rohů, žádné zoomování dvojklikem.
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

/**
 * Nastaví téma a barvu postupu před prvním paintem, aby neproblikl světlý
 * podklad ani výchozí zelená.
 */
const themeScript = `try{var d=document.documentElement;var t=localStorage.getItem("microwins:theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))d.classList.add("dark");var a=localStorage.getItem("microwins:accent");if(a)d.setAttribute("data-accent",a)}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: RESCUE_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">
        <StoreProvider>
          <ToastProvider>
            {/* Bez účtu se dál nejde - data žijí v databázi. */}
            <AuthGate>
              <AppShell>{children}</AppShell>
              <SyncDialogs />
            </AuthGate>
          </ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
