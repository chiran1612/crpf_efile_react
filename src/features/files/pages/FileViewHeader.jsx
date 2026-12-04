import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { HINTS } from "../../../constants/messages";
const actions = [
  { id: "movement", label: "Movement", icon: "⇄", title: "View movement history" },
  { id: "details", label: "Details", icon: "ⓘ", title: "View file details" },
  { id: "send", label: "Send", icon: "➤", title: "Send file" },
  { id: "sendBack", label: "Send Back", icon: "↩", title: "Send file back" },
  { id: "linkFile", label: "Link File", icon: "🔗", title: "Link another file" },
  { id: "putInReceipt", label: "Put in Receipt", icon: "↳", title: "Put file in receipt" },
  { id: "park", label: "Park", icon: "▣", title: "Park or unpark file" },
  { id: "close", label: "Close", icon: "×", title: "Close file" }
];
// A parked file is restricted to viewing its history/details, linking, and un-parking.
// Swap is intentionally rendered by FileView.tsx, outside this action list.
const parkedActions = new Set(["movement", "details", "linkFile", "park"]);
export function FileViewHeader({ fileId, subject, onAction, parked = false, disabledActions = {}, fileState, isClosed = false, canPutInReceipt }) {
  const { t } = useAppTranslation();
  //const visibleActions = parked ? actions.filter(action => parkedActions.has(action.id)) : actions;
  const visibleActions = actions.filter(action => {
   if (action.id === "putInReceipt" && !canPutInReceipt) return false;
   if (isClosed && !["movement", "details"].includes(action.id)) {
  return false;
}
  // Hide Send Back when file state is YETTOPUTUP
  if (action.id === "sendBack" && fileState?.trim().toUpperCase() === "YETTOPUTUP")
  {
    return false;
  }
  // Existing parked-file restriction
  if (parked && !parkedActions.has(action.id))
  {
    return false;
  }
  return true;
});
  return <header className="file-view-header" data-component="file-view-header">
    <div className="file-view-breadcrumb" style={{ flexWrap: "wrap", rowGap: 4 }}>
      <strong>{t("ui.efile_view")}</strong>
      {/* <span title={fileId} style={{ maxWidth: "none", opacity: 1, fontWeight: 700 }}>File: {fileId || "Unknown"}</span> */}
      {subject?.trim() && <span title={subject} style={{ maxWidth: 420, opacity: 1, fontWeight: 700, whiteSpace: "normal", overflowWrap: "anywhere" }}>Subject: {subject}</span>}
    </div>
    <nav className="file-view-actions" aria-label={t("ui.file_actions")} data-component="file-action-controller">
      {visibleActions.map(({ id, label, icon, title }) => <button key={id} type="button" title={disabledActions[id] ? HINTS.FILE_VIEW.ACTION_DISABLED_TOOLTIP(label) : id === "park" && parked ? "Unpark file" : title} aria-label={id === "park" && parked ? "Unpark" : label} className={`file-view-action file-view-action-${id}${id === "park" && parked ? " file-view-action-unpark" : ""}`} disabled={!!disabledActions[id]} onClick={() => onAction(id)}>
        <span className="file-view-action-icon" aria-hidden="true">{icon}</span>
        <span>{id === "park" && parked ? "Unpark" : label}</span>
      </button>)}
    </nav>
  </header>;
}
