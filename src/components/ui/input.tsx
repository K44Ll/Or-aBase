import { cn } from "@/lib/utils";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function inputClasses(className?: string) {
  return cn(
    "h-9.5 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground shadow-sm",
    "placeholder:text-subtle",
    "transition-[border-color,box-shadow] duration-150",
    "focus:border-primary focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ring)_22%,transparent)]",
    "disabled:cursor-not-allowed disabled:opacity-60",
    "aria-invalid:border-danger aria-invalid:ring-danger/20",
    className
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={inputClasses(className)} {...props} />;
}

export function Textarea({
  className,
  rows = 4,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={rows}
      className={cn(inputClasses("h-auto min-h-20 py-2 leading-relaxed"), className)}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        inputClasses("appearance-none bg-[length:14px] bg-[right_10px_center] bg-no-repeat pr-9"),
        className
      )}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2391A197' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>\")",
      }}
      {...props}
    >
      {children}
    </select>
  );
}
