import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/85",
        outline: "border border-border-strong bg-transparent text-foreground hover:border-foreground/50 hover:bg-accent",
        ghost: "text-muted-foreground hover:bg-accent hover:text-foreground",
        danger: "border border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        icon: "size-8",
      },
    },
    defaultVariants: { variant: "outline", size: "md" },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonStyles> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
  <button ref={ref} className={cn(buttonStyles({ variant, size }), className)} {...props} />
));
Button.displayName = "Button";

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  label?: string | undefined;
  code?: string | undefined;
  actions?: ReactNode | undefined;
}

/** Bordered instrument panel with an optional mono header strip. */
export function Panel({ label, code, actions, className, children, ...props }: PanelProps) {
  return (
    <section className={cn("rounded-md border border-border bg-surface", className)} {...props}>
      {(label || code || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            {code && <span className="font-mono text-[11px] text-signal">{code}</span>}
            {label && <span className="label-mono truncate">{label}</span>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ index, title, description, actions }: {
  index: string; title: string; description?: string | undefined; actions?: ReactNode | undefined;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between animate-rise">
      <div>
        <p className="label-mono mb-2"><span className="text-signal">{index}</span> / INFINITE</p>
        <h1 className="text-3xl font-semibold md:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Readout({ label, value, unit }: { label: string; value: ReactNode; unit?: string | undefined }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="label-mono">{label}</span>
      <span className="font-mono text-sm text-foreground">
        {value}
        {unit && <span className="ml-1 text-muted-foreground">{unit}</span>}
      </span>
    </div>
  );
}

export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "signal" | "data" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider",
        tone === "neutral" && "border-border-strong text-muted-foreground",
        tone === "signal" && "border-signal/40 text-signal",
        tone === "data" && "border-data/40 text-data",
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode | undefined }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="grid size-10 place-items-center rounded-sm border border-dashed border-border-strong font-mono text-xs text-subtle">∅</div>
      <p className="font-display text-base font-medium">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export const inputStyles =
  "w-full rounded-sm border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-subtle transition-colors hover:border-border-strong focus-visible:border-ring focus-visible:outline-none";
