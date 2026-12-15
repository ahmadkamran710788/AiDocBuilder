type Member = { id: string; name: string; email: string };

/** Everyone in the organisation. Accounts are added by AIDocBuilder staff. */
export function MembersModal({ orgName, members, onClose }: { orgName: string; members: Member[]; onClose: () => void }) {
  return (
    <>
      <h2>Members of {orgName}</h2>
      <p className="help">These people can see and comment on all of this organization&apos;s requests. To add or remove someone, contact AIDocBuilder support.</p>
      <ul className="user-list">
        {members.map((m) => (
          <li key={m.id}>
            <span>
              <b>{m.name}</b>
              <small>{m.email}</small>
            </span>
          </li>
        ))}
      </ul>
      <div className="row">
        <button className="btn" type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </>
  );
}
