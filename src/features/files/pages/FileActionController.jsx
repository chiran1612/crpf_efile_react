const actions = [
  { id: "movement", label: "Movement", icon: "⇄", title: "View file movement" },
  { id: "details", label: "Details", icon: "ⓘ", title: "View file details" },
  { id: "send", label: "Send", icon: "➤", title: "Send file" },
  { id: "sendBack", label: "Send Back", icon: "↩", title: "Send file back" },
  { id: "linkFile", label: "Link File", icon: "🔗", title: "Link another file" },
  { id: "putInReceipt", label: "Put in Receipt", icon: "↳", title: "Put file in receipt" },
  { id: "park", label: "Park", icon: "▣", title: "Park file" },
  { id: "close", label: "Close", icon: "×", title: "Close file" },
];
export function FileActionController({ onAction, parked = false, disabledActions = {} }) {
  return (<nav className="file-view-actions" aria-label="File actions" data-component="file-action-controller">
    {actions.map(({ id, label, icon, title }) => (<button key={id} type="button" title={disabledActions[id] ? `${label} is not available for this file at the current desk` : id === "park" && parked ? "Unpark file" : title} aria-label={id === "park" && parked ? "Unpark" : label} className={`file-view-action file-view-action-${id}`} disabled={!!disabledActions[id]} onClick={() => onAction(id)}>
      <span className="file-view-action-icon" aria-hidden="true">{icon}</span>
      <span>{id === "park" && parked ? "Unpark" : label}</span>
    </button>))}
  </nav>);
}
