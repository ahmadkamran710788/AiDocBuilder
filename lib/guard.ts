import { redirect } from 'next/navigation';
import { getUser, isStaff, type Role, type User } from './auth';

/** For admin PAGES: the signed-in staff member, or a redirect to sign-in (customers go to their organisation). */
export async function staffPage(role?: Role): Promise<User> {
  const user = await getUser();
  if (!user) redirect('/admin/login');
  if (!isStaff(user)) redirect('/organization');
  if (role === 'reviewer' && user.role !== 'reviewer') redirect('/admin');
  return user;
}
