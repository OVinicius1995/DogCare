export type Portal = 'admin' | 'tutor';
export function portalAccess(requested: string, admin: boolean, complete: boolean) {
  if (!complete) return 'profile';
  if (requested === '/admin' && !admin) return 'denied';
  return admin && requested !== '/tutor' ? 'admin' : 'tutor';
}
export const normalizePhone = (phone: string) => phone.replace(/\D/g, '');
export const validProfile = (name: string, phone: string) =>
  name.trim().length >= 2 && name.trim().length <= 120 && /^\d{10,15}$/.test(normalizePhone(phone));
export const validPassword = (password: string) => password.length >= 12 && password.length <= 72;
