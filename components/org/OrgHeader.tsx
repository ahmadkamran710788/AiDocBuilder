import type { Org } from '@/lib/orgs';
import { initials } from '../kb/initials';

type Props = { org: Org; onExport: () => void; onMembers: () => void; onSignOut: () => void };

/** Organisation name, plan and members, with the page's actions. */
export function OrgHeader({ org, onExport, onMembers, onSignOut }: Props) {
  const facts = [org.plan && `${org.plan} plan`, `${org.members} member${org.members === 1 ? '' : 's'}`, org.supportContact && `Support contact: ${org.supportContact}`].filter(Boolean);
  return (
    <div className="org-head">
      <div className="who">
        <span className="org-logo">{initials(org.name)}</span>
        <div>
          <p className="eyebrow">Your organization</p>
          <h1>{org.name}</h1>
          <p className="facts">{facts.join(' · ')}</p>
        </div>
      </div>
      <div className="actions">
        <button type="button" className="org-btn" onClick={onExport}>
          Export CSV
        </button>
        <button type="button" className="org-btn" onClick={onMembers}>
          Members
        </button>
        <button type="button" className="org-btn" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}
