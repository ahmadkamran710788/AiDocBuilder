import Link from 'next/link';

/** Brand of the admin top bar: the same logo, rule and section name as the public header. */
export function Logo({ tag = 'Docs' }: { tag?: string }) {
  return (
    <Link className="logo" href="/" aria-label="AIDocBuilder Knowledge Base home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/aidocbuilder-logo.png" alt="AIDocBuilder" />
      <span className="rule" aria-hidden="true" />
      <span className="name">{tag}</span>
    </Link>
  );
}
