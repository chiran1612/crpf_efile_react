import { useId, useState } from "react";
import { Button, Popover, TextField } from "@mui/material";
import { ChevronDown } from "lucide-react";
import "./style/LocationPicker.css";

export default function LocationPicker({ field, value, onChange, disabled, error }) {
  const [anchor, setAnchor] = useState(null);
  const [search, setSearch] = useState("");
  const id = useId();
  const options = field.options ?? [];
  const selected = options.find(option => String(option.value) === String(field.displayValue ?? value));
  const visibleOptions = field.filterOptions?.(options, { inputValue: search }) ?? options;

  const close = () => {
    setAnchor(null);
    setSearch("");
    field.onInputChange?.(null, "", "clear");
  };

  const select = option => {
    onChange(option?.value ?? "");
    close();
  };

  return (
    <div className="location-picker">
      <label id={`${id}-label`} htmlFor={id}>{field.label}{field.required ? " *" : ""}</label>
      <Button
        id={id}
        type="button"
        variant="outlined"
        className="location-picker-trigger"
        disabled={disabled || field.disabled || field.readOnly}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="dialog"
        aria-expanded={Boolean(anchor)}
        onClick={event => setAnchor(event.currentTarget)}
        endIcon={<ChevronDown size={14} />}
      >
        <span id={`${id}-value`}>{selected?.label || field.placeholder || "--Select--"}</span>
      </Button>
      {(error || field.helperText) && <span role="status">{error || field.helperText}</span>}
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        slotProps={{ paper: {
          role: "dialog",
          "aria-labelledby": `${id}-label`,
          className: "location-picker-menu",
          style: { width: anchor?.getBoundingClientRect().width },
        } }}
      >
        <TextField
          autoFocus
          fullWidth
          size="small"
          value={search}
          placeholder={field.searchPlaceholder}
          slotProps={{ htmlInput: { "aria-label": field.searchPlaceholder } }}
          onChange={event => {
            setSearch(event.target.value);
            field.onInputChange?.(event, event.target.value, "input");
          }}
        />
        <ul className="location-picker-options" onScroll={field.slotProps?.listbox?.onScroll}>
          {selected && <li><button type="button" onClick={() => select(null)}>Clear selection</button></li>}
          {visibleOptions.map(option => {
            const isSelected = String(option.value) === String(value);
            const props = { key: option.value, onClick: () => select(option), "aria-current": isSelected };
            return field.renderOption
              ? field.renderOption(props, option, { selected: isSelected })
              : <li key={option.value} aria-current={isSelected}><button type="button" onClick={props.onClick}>{option.label}</button></li>;
          })}
          {!visibleOptions.length && (
            <li role="status">{field.loading ? field.loadingText : field.noOptionsText}</li>
          )}
        </ul>
      </Popover>
    </div>
  );
}
