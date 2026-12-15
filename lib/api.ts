import { NextResponse } from 'next/server';
import { AuthError, getUser, isStaff, type Role, type User } from './auth';
import { ContentError } from './content';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Rejects writes that come from another website (the session cookie is SameSite=Strict as well). */
function blockCrossSite(req: Request) {
  if (req.method === 'GET') return;
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (origin && host && new URL(origin).host !== host) throw new HttpError(403, 'Cross-site request blocked.');
}

/**
 * Signed-in STAFF member for an /api/admin route. Customers are refused here,
 * so no admin route is ever reachable with a customer session.
 */
export async function requireUser(req: Request, role?: Role): Promise<User> {
  blockCrossSite(req);
  const user = await getUser();
  if (!user) throw new HttpError(401, 'Sign in to use the editor.');
  if (!isStaff(user)) throw new HttpError(403, 'This area is for AIDocBuilder staff.');
  if (role === 'reviewer' && user.role !== 'reviewer') throw new HttpError(403, 'Only a reviewer can do this.');
  return user;
}

/**
 * Signed-in customer for the organisation pages. The organisation id comes
 * from the account, never from the request, so one organisation's member
 * cannot name another organisation.
 */
export async function requireCustomer(req: Request): Promise<User & { orgId: string }> {
  blockCrossSite(req);
  const user = await getUser();
  if (!user) throw new HttpError(401, 'Sign in to see your organisation.');
  if (user.role !== 'customer' || !user.orgId) throw new HttpError(403, 'This area is for members of a customer organisation.');
  return { ...user, orgId: user.orgId };
}

export function handle<A extends unknown[]>(fn: (req: Request, ...rest: A) => Promise<Response>) {
  return async (req: Request, ...rest: A): Promise<Response> => {
    try {
      return await fn(req, ...rest);
    } catch (e) {
      if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: 400 });
      if (e instanceof HttpError || e instanceof ContentError) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: 'Something went wrong on the server.' }, { status: 500 });
    }
  };
}

export async function readJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, 'Invalid request body.');
  }
}
