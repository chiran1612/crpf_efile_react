import { useState } from "react";
import { Autocomplete, Button, Checkbox, IconButton, InputAdornment, FormControl, FormControlLabel, FormHelperText, FormLabel, MenuItem, Radio, RadioGroup, TextField } from "@mui/material";
import { SearchRounded } from "@mui/icons-material";
import { ERRORS, HINTS } from "../../../constants/messages";
import "./FormController.css";
export default function FormController({ fields, initialValues, onSubmit, onValuesChange, onReset, submitLabel = "Submit", resetLabel = "Reset", loading = false, className = "", formId, hideActions = false }) {
  const [values, setValues] = useState(() => ({ ...initialValues }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const busy = loading || submitting;
  const change = (name, value) => {
    const next = { ...values, [name]: value };
    fields.find(field => field.name === name)?.clearOnChange?.forEach(key => { next[key] = ""; });
    fields.filter(field => field.deriveFrom === name).forEach(field => { next[field.name] = value; });
    // Clear hidden dependent values when their controlling value changes.
    fields.forEach(field => {
      if (field.visibleWhen?.field === name && value !== field.visibleWhen.value)
        next[field.name] = "";
    });
    setValues(next);
    setErrors(old => ({ ...old, [name]: "" }));
    onValuesChange?.(next);
  };
  const visible = (field) => !field.visibleWhen || values[field.visibleWhen.field] === field.visibleWhen.value;
  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    for (const field of fields) {
      if (!visible(field))
        continue;
      const value = values[field.name] ?? "";
      if (field.required && (value === "" || value === false || value === null || value === undefined))
        next[field.name] = ERRORS.COMMON.REQUIRED_FIELD(field.label);
      else if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)))
        next[field.name] = ERRORS.COMMON.INVALID_EMAIL;
      else if (field.validate)
        next[field.name] = field.validate(value, values) ?? "";
    }
    setErrors(next);
    if (Object.values(next).some(Boolean))
      return;
    setSubmitting(true);
    try {
      await onSubmit(values);
    }
    finally {
      setSubmitting(false);
    }
  };
  const reset = () => { const next = { ...initialValues }; setValues(next); setErrors({}); onValuesChange?.(next); onReset?.(); };
  return <form id={formId} className={`form-controller ${className}`} data-component="FormController" onSubmit={event => { void submit(event); }} noValidate>
    <div className="form-controller-fields">
      {fields.filter(visible).map(field => {
        const value = values[field.name] ?? (field.type === "checkbox" ? false : "");
        const error = errors[field.name] ?? "";
        if (field.type === "checkbox")
          return <FormControl key={field.name} error={!!error}>
            <FormControlLabel control={<Checkbox checked={Boolean(value)} disabled={busy || field.disabled || field.readOnly} onChange={e => change(field.name, e.target.checked)} />} label={field.label} />
            {!!error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>;
        if (field.type === "radio")
          return <FormControl key={field.name} error={!!error} disabled={busy || field.disabled || field.readOnly}>
            <FormLabel required={field.required}>{field.label}</FormLabel>
            <RadioGroup row value={String(value)} onChange={e => change(field.name, e.target.value)}>
              {(field.options ?? []).map(option => <FormControlLabel key={String(option.value)} value={String(option.value)} control={<Radio />} label={option.label} />)}
            </RadioGroup>
            {!!error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>;
        if (field.type === "searchable-select") {
          const options = field.options ?? [];
          return <Autocomplete key={field.name} options={options} getOptionLabel={option => option.label} value={options.find(option => String(option.value) === String(value)) ?? null} disabled={busy || field.disabled || field.readOnly} onChange={(_, option) => change(field.name, option?.value ?? "")} isOptionEqualToValue={(a, b) => a.value === b.value} renderInput={params => <TextField {...params} label={field.label} placeholder={field.placeholder} required={field.required} size="small" error={!!error} helperText={error || " "} />} />;
        }
        if (field.type === "file")
          return <div key={field.name} className="form-controller-file"><label htmlFor={`fc-${field.name}`}>{field.label}{field.required ? " *" : ""}</label><input id={`fc-${field.name}`} type="file" accept={field.accept} disabled={busy || field.disabled || field.readOnly} onChange={e => change(field.name, e.target.files?.[0]?.name ?? "")} /><small>{error || (value ? HINTS.COMMON.SELECTED_FILE_MOCK(String(value)) : HINTS.COMMON.FILE_UPLOAD_NOT_CONNECTED)}</small></div>;
        return <TextField key={field.name} fullWidth size="small" name={field.name} label={field.label} required={field.required} disabled={busy || field.disabled} placeholder={field.placeholder} type={field.type === "email" || field.type === "number" || field.type === "date" ? field.type : "text"} select={field.type === "select"} multiline={field.type === "textarea"} minRows={field.minRows ?? 3} value={value} error={!!error} helperText={error || " "} onChange={e => change(field.name, field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)} slotProps={{ inputLabel: field.type === "date" ? { shrink: true } : undefined, htmlInput: { readOnly: field.readOnly }, input: field.action ? { endAdornment: <InputAdornment position="end"><IconButton size="small" title={field.action.label} aria-label={field.action.label} onClick={field.action.onClick} disabled={busy}><SearchRounded fontSize="small" /></IconButton></InputAdornment> } : undefined }}>
          {field.type === "select" ? (field.options ?? []).map(option => <MenuItem key={String(option.value)} value={option.value}>{option.label}</MenuItem>) : undefined}
        </TextField>;
      })}
    </div>
    {!hideActions && <div className="form-controller-actions">
      <Button type="button" variant="outlined" onClick={reset} disabled={busy}>{resetLabel}</Button>
      <Button type="submit" variant="contained" disabled={busy}>{busy ? HINTS.COMMON.PLEASE_WAIT : submitLabel}</Button>
    </div>}
  </form>;
}
