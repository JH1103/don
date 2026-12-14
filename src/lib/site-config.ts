export const ADMIN_COOKIE_NAME = "apex_admin_session";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "";
}

export function getWhatsappNumber(): string {
  // Digits only, international format without '+', e.g. 60123456789
  return (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "60123456789").replace(/[^\d]/g, "");
}

export function getWhatsappUrl(message: string): string {
  const number = getWhatsappNumber();
  const text = encodeURIComponent(message);
  return `https://wa.me/${number}?text=${text}`;
}
