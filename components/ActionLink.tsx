import Link from "next/link";

export function ActionLink({
  href,
  children,
  secondary = false
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        secondary
          ? "tap-target flex items-center justify-center rounded-md border border-black/15 bg-white px-4 py-3 text-center font-bold"
          : "tap-target flex items-center justify-center rounded-md bg-fairway px-4 py-3 text-center font-bold text-white"
      }
    >
      {children}
    </Link>
  );
}
