import Link from "next/link";

type Props = {
  variant?: "primary" | "secondary" | "paper" | "inverse" | "ghost-light";
  size?: "md" | "lg";
  href?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const VARIANT = {
  primary: "bg-trust text-paper hover:brightness-[0.94] active:translate-y-px",
  secondary: "border border-ink bg-transparent text-ink hover:bg-paper-2 active:translate-y-px",
  inverse: "bg-paper text-ink hover:brightness-[0.94] active:translate-y-px",
  "ghost-light": "border border-paper bg-transparent text-paper hover:bg-paper/10 active:translate-y-px",
  paper: "bg-paper text-signal hover:brightness-[0.94] active:translate-y-px",
} as const;

/** Square-ish 4px button, 56px high (72px on guard and verdict screens). */
export function Button({ variant = "primary", size = "md", href, className = "", children, ...rest }: Props) {
  const cls = `inline-flex items-center justify-center rounded-control px-6 font-semibold disabled:opacity-50 ${
    size === "lg" ? "h-[72px] text-[24px]" : "h-14 text-[19px]"
  } ${VARIANT[variant]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
