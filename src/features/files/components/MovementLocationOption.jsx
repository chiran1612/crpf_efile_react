import { formatLocationAddress } from "../config/DTYPE00200";

export function renderLocationOption(props, option, { selected }) {
  const { key, onClick, ...liProps } = props;
  const loc = option.location;
  const companyName = loc?.companyName || option.label || "Company";
  const companyCode = loc?.companyCode || loc?.companyId || "";
  const cleanAddr = loc ? formatLocationAddress(loc.address, loc.pinCode) : "";

  return (
    <li key={key} {...liProps} className={`${liProps.className ?? ""} movement-location-option`.trim()}>
      <button type="button" className="movement-location-option-content" onClick={onClick}>
        <div className="movement-location-option-header">
          <span className="movement-location-option-name">{companyName}</span>
          <div className="movement-location-option-meta">
            {selected && (
              <svg className="movement-location-option-check" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
            {companyCode && <span className="movement-location-option-badge">{companyCode}</span>}
          </div>
        </div>
        {cleanAddr && (
          <div className="movement-location-option-address">
            <svg className="movement-location-option-pin" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            <span>{cleanAddr}</span>
          </div>
        )}
      </button>
    </li>
  );
}
