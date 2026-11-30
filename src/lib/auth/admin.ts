export function isAdminEmail(email: string | null | undefined): boolean {
  const adminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "")
    .trim()
    .toLowerCase();
  if (!adminEmail || !email) return false;
  return email.trim().toLowerCase() === adminEmail;
}
