"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Languages, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <Link href="/" className={cn("flex items-center gap-2 font-black tracking-tight", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-foreground shadow-[0_3px_0_0_oklch(0.65_0.14_70)]">
        <Sparkles className="size-5" />
      </span>
      <span className="text-base whitespace-nowrap sm:text-lg">{t("appName")}</span>
    </Link>
  );
}

export function LangToggle({ className }: { className?: string }) {
  const { t, toggle } = useI18n();
  return (
    <button
      type="button"
      onClick={toggle}
      className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold transition hover:bg-white/15", className)}
    >
      <Languages className="size-4" />
      <span className="max-sm:sr-only">{t("language")}</span>
    </button>
  );
}

/** Full-screen gradient "game show" backdrop with a slim header. */
export function Stage({
  children,
  right,
  className,
  hideHeader,
}: {
  children: ReactNode;
  right?: ReactNode;
  className?: string;
  hideHeader?: boolean;
}) {
  return (
    <div className="stage relative flex min-h-dvh flex-col overflow-hidden">
      <div className="stage-pattern pointer-events-none absolute inset-0" />
      {!hideHeader && (
        <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            {right}
            <LangToggle />
          </div>
        </header>
      )}
      <main className={cn("relative z-10 flex flex-1 flex-col", className)}>{children}</main>
    </div>
  );
}
