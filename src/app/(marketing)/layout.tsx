/**
 * Marketing layout — wraps public-facing pages (landing, about, etc.).
 * No auth requirement. Statically rendered.
 */
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
