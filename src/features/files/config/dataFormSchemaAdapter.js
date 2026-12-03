// Converts the API formFields response into the schema shape the Add Record form uses
const componentToFieldType = {
  Select: "dropdown",
  TextInput: "text",
  TextArea: "textarea",
  DatePicker: "date",
  DateInput: "date",
  NumberInput: "number",
  RadioGroup: "radio",
  FileUpload: "file",
};

/**
 * Builds the record (repeatable) schema from the API response.
 * Only the RepeatableSection children are used, because those are the record fields.
 */
export const apiToRecordSchema = (formFields = []) => {
  const repeatable = formFields.find((section) => section.component === "RepeatableSection");

  return (repeatable?.children ?? []).map((f, index) => ({
    fieldName: f.fieldId,
    label: f.label,
    fieldType: componentToFieldType[f.component] ?? "text",
    readonly: f.readOnly ? "Y" : "N",
    mandatory: f.required ? "Y" : "N",
    displayOrder: index + 1,
    options: f.props?.options ?? null,
    optionsSource: f.props?.optionsSource ?? null,
    showInleft: f.showInLeft ? "Y" : "N",
    visibleWhen: null,
  }));
};