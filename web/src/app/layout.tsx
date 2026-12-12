import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Atkinson_Hyperlegible, Baloo_2 } from "next/font/google";
import { BarraSuperior } from "@/components/BarraSuperior";
import "./globals.css";

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Barrio Sin Dengue",
  description:
    "Reporta posibles criaderos del zancudo del dengue y ayuda a tu municipalidad a priorizar focos.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/brand/favicon-32.png",
    apple: "/brand/icono-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#031C3E",
  width: "device-width",
  initialScale: 1,
  // Nunca bloquear el zoom
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-PE"
      className={`${baloo.variable} ${atkinson.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cal text-navy">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-blanco focus:px-4 focus:py-2 focus:font-bold focus:shadow-sticker"
        >
          Saltar al contenido
        </a>
        <Suspense
          fallback={
            <header className="h-14 border-b border-navy/10 bg-navy" />
          }
        >
          <BarraSuperior />
        </Suspense>
        <main id="contenido" className="flex flex-1 flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
