import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { HINTS } from "../../constants/messages";
const AppSelect = ({ name, options, onChange, emptyLabel = HINTS.COMMON.DEFAULT_SELECT, showEmptyOption = true, className = "", sx, slotProps, ...props }) => {
  return (<TextField {...props} select name={name} fullWidth size="small" className={`app-select ${className}`.trim()} data-component="app-select" data-field={name} onChange={(event) => onChange?.(event.target.value)} slotProps={{
    ...slotProps,
    select: {
      ...slotProps?.select,
      // Empty value par bhi placeholder show karega
      displayEmpty: true,
      MenuProps: {
        disableScrollLock: true,
      },
      renderValue: (selected) => {
        const value = String(selected ?? "");
        if (value === "") {
          return (<span className="app-select-placeholder" style={{
            color: "var(--mui-palette-text-secondary, #6b7280)",
          }}>
            {emptyLabel}
          </span>);
        }
        const selectedOption = options.find((option) => option.value === value);
        return selectedOption?.label ?? value;
      },
    },
  }} sx={[
    {
      "& .MuiOutlinedInput-root": {
        bgcolor: "background.paper",
        color: "text.primary",
        "& fieldset": {
          borderColor: "divider",
        },
        "&:hover fieldset": {
          borderColor: "primary.main",
        },
        "&.Mui-focused fieldset": {
          borderColor: "primary.main",
        },
        "&.Mui-disabled": {
          bgcolor: (theme) => theme.palette.mode === "dark"
            ? "rgba(255,255,255,0.04)"
            : "rgba(0,0,0,0.03)",
        },
      },
      "& .MuiSelect-select": {
        color: "text.primary",
      },
      "& .app-select-placeholder": {
        color: "text.secondary",
        opacity: 0.8,
      },
      "& .MuiSvgIcon-root": {
        color: "text.secondary",
      },
      "& .MuiFormHelperText-root": {
        mx: 0,
      },
    },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ]}>
    {showEmptyOption && (<MenuItem value="">
      {emptyLabel}
    </MenuItem>)}

    {options.map((option) => (<MenuItem key={option.value} value={option.value} disabled={option.disabled}>
      {option.label}
    </MenuItem>))}
  </TextField>);
};
export default AppSelect;
