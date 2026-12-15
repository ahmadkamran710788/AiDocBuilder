import { NextResponse } from 'next/server';
import { handle, HttpError, readJson, requireUser } from '@/lib/api';
import { signUpload } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

/** Staff only: permission for the browser to upload one video or PDF straight to Cloudinary. */
export const POST = handle(async (req) => {
  await requireUser(req);
  const { kind } = await readJson<{ kind?: string }>(req);
  if (kind !== 'video' && kind !== 'pdf') throw new HttpError(400, 'Only videos and PDFs are uploaded this way.');
  return NextResponse.json(signUpload(kind));
});
