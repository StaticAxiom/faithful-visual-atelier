import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { Button } from "./primitives";
import { useStorageWarnings } from "@/lib/storage-recovery";

export const NAV = [
  { to: "/", label: "Home", code: "00" },
  { to: "/materials", label: "Materials", code: "01" },
  { to: "/lab", label: "Laboratory", code: "02" },
  { to: "/notebook", label: "Notebook", code: "03" },
  { to: "/settings", label: "Settings", code: "04" },
  { to: "/about", label: "About", code: "05" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { settings } = useSettings();
  const warnings = useStorageWarnings();

  return (
    <div className={cn("flex min-h-screen flex-col", settings.showGrid && "bg-blueprint")}>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto grid h-14 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-[var(--space-page)] lg:flex lg:justify-between">
          <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
            <Logo className="size-6 text-signal" />
            <span className="font-display text-sm font-semibold tracking-[0.25em]">INFINITE</span>
            <span className="hidden font-mono text-[10px] text-subtle sm:inline">v0.1 · PROTOTYPE</span>
          </Link>

          <nav className="hidden shrink-0 items-center gap-1 lg:flex" aria-label="Primary">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="group relative rounded-sm px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
              >
                <span className="mr-1.5 font-mono text-[10px] text-subtle group-data-[status=active]:text-signal">{item.code}</span>
                {item.label}
                <span className="absolute inset-x-3 -bottom-[11px] h-px scale-x-0 bg-signal transition-transform group-data-[status=active]:scale-x-100" />
              </Link>
            ))}
          </nav>

          <Button
            size="icon"
            className="size-9 shrink-0 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </Button>
        </div>

        {open && (
          <nav className="border-t border-border bg-background lg:hidden animate-rise" aria-label="Mobile">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 border-b border-border px-[var(--space-page)] py-3 text-sm text-muted-foreground data-[status=active]:text-foreground"
              >
                <span className="font-mono text-[10px] text-subtle">{item.code}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-[var(--space-page)] py-8 md:py-10">
        {warnings.length > 0 && <div role="status" className="mb-6 border-l-2 border-signal bg-surface px-4 py-3 text-sm text-muted-foreground">
          {warnings.map((warning) => <p key={warning.key}>
            Damaged saved {warning.key.includes("notes") ? "notes" : "settings"} detected. {warning.backupKey
              ? <>The original data was preserved in this browser under <span className="break-all font-mono text-xs">{warning.backupKey}</span>. Safe data is in use.</>
              : "A backup could not be saved. The original data has not been overwritten; changes are temporary."}
          </p>)}
        </div>}
        {children}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-[var(--space-page)] py-4 font-mono text-[11px] text-subtle sm:flex-row sm:justify-between">
          <span>INFINITE · Interface prototype · Phase 1</span>
          <span>No simulation engine is running in this build.</span>
        </div>
      </footer>
    </div>
  );
}
