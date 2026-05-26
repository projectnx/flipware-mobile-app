import React from "react";

type Tone = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

const cx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

const toneClasses: Record<Tone, string> = {
  primary:
    "bg-app-primary text-white shadow-mobile active:scale-[0.98] disabled:opacity-60",
  secondary:
    "bg-app-surface text-app-text border border-app-line active:scale-[0.98] disabled:opacity-60",
  ghost:
    "bg-transparent text-app-text active:bg-app-primary-soft disabled:opacity-60",
  danger:
    "bg-app-danger text-white shadow-mobile active:scale-[0.98] disabled:opacity-60",
  success:
    "bg-app-success text-white shadow-mobile active:scale-[0.98] disabled:opacity-60",
};

const sizeClasses: Record<Size, string> = {
  sm: "min-h-10 px-3 text-xs",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-5 text-sm",
};

export const MobilePage = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => <div className={cx("app-page", className)}>{children}</div>;

export const MobileHeader = ({
  title,
  description,
  action,
  className = "",
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) => (
  <div className={cx("app-section-header", className)}>
    <div className="min-w-0">
      <h1 className="app-title">{title}</h1>
      {description && <p className="app-subtitle">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const MobileCard = ({
  children,
  className = "",
  interactive = false,
}: {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}) => (
  <div className={cx("app-card", interactive && "app-card-interactive", className)}>
    {children}
  </div>
);

export const MobileButton = ({
  children,
  className = "",
  tone = "primary",
  size = "md",
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: Tone;
  size?: Size;
}) => (
  <button
    type={type}
    className={cx(
      "inline-flex items-center justify-center gap-2 rounded-mobile-sm font-semibold transition duration-150 focus:outline-none focus:ring-4 focus:ring-blue-500/15",
      toneClasses[tone],
      sizeClasses[size],
      className,
    )}
    {...props}
  >
    {children}
  </button>
);

export const MobileField = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = "", ...props }, ref) => (
  <input ref={ref} className={cx("app-field", className)} {...props} />
));

MobileField.displayName = "MobileField";

export const MobileSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className = "", children, ...props }, ref) => (
  <select ref={ref} className={cx("app-field", className)} {...props}>
    {children}
  </select>
));

MobileSelect.displayName = "MobileSelect";

export const MobileSheet = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => <div className={cx("app-sheet", className)}>{children}</div>;
