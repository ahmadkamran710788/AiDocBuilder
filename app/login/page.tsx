import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/auth/LoginForm';
import { KbFooter } from '@/components/kb/KbFooter';
import { KbHeader } from '@/components/kb/KbHeader';
import { authConfigured, getUser } from '@/lib/auth';
import { getSettings } from '@/lib/content';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

/** Sign-in for customers (staff signing in here are sent on to the admin panel). */
export default async function Login() {
  const user = await getUser();
  if (user) redirect(user.role === 'customer' ? '/organization' : '/admin');
  const settings = await getSettings();
  return (
    <div className="kb">
      <KbHeader variant="help" user={null} />
      <main className="kb-main">
        <div className="login">
          {authConfigured() ? (
            <LoginForm title="Sign in" hint="Sign in to see your organization's requests and submit new ones. Your account is set up by AIDocBuilder support." />
          ) : (
            <form>
              <h1>Sign-in is not set up</h1>
              <p>The site administrator needs to finish the server configuration.</p>
            </form>
          )}
        </div>
      </main>
      <KbFooter settings={settings} />
    </div>
  );
}
