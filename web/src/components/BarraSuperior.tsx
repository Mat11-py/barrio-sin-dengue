"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MODOS = [
  { href: "/", label: "Ciudadano", match: (p: string) => !p.startsWith("/autoridad") },
  {
    href: "/autoridad",
    label: "Autoridad",
    match: (p: string) => p.startsWith("/autoridad"),
  },
] as const;

export function BarraSuperior() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-navy/10 bg-navy text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-3 sm:px-4">
        <Link
          href="/"
          className="flex min-h-11 min-w-11 items-center gap-2 rounded-full focus-visible:ring-4 focus-visible:ring-azul/40"
          aria-label="Barrio Sin Dengue, ir al mapa"
        >
          <Image
            src="/brand/icono-192.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9"
            aria-hidden
            priority
          />
          <span
            translate="no"
            className="font-titulo text-lg leading-tight text-balance sm:text-xl"
          >
            Barrio Sin Dengue
          </span>
        </Link>

        <nav aria-label="Modo de uso" className="flex rounded-full border border-white/30 p-0.5">
          {MODOS.map((m) => {
            const activo = m.match(pathname);
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`min-h-11 rounded-full px-3 py-2 text-sm font-bold transition-colors focus-visible:ring-4 focus-visible:ring-azul/40 ${
                  activo
                    ? "bg-white text-navy"
                    : "text-white/90 hover:bg-white/10"
                }`}
                aria-current={activo ? "page" : undefined}
              >
                {m.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
