import { DATA_FORM_SCHEMAS } from "../config/dataFormSchemas";
/** Plain-text, editable draft preview. No HTML from API/user values is injected. */
export function formatOrderPreview(header, records, formId, subCategory) {
  const lines = [
    `ORDER DETAILS — ${subCategory}`,
    `Sub Order Type: ${header.subOrderType || "—"}`,
    `Link Order No.: ${header.linkOrderNo || "—"}`,
    `Subject: ${header.subject || "—"}`,
    `Force No.: ${header.forceNo || "—"}`,
    `Rank: ${header.rank || "—"}`,
    `Unit: ${header.unit || "—"}`,
    `Name: ${header.name || "—"}`,
  ];
  const schema = DATA_FORM_SCHEMAS[formId] ?? [];
  if (records.length) {
    lines.push("", `${subCategory.toUpperCase()} RECORDS (${records.length})`);
    records.forEach((record, index) => {
      lines.push(`Record ${index + 1}`);
      schema.forEach(field => {
        const value = record.values[field.fieldName];
        if (value === undefined || value === null || value === "")
          return;
        const option = field.options?.find(item => typeof item !== "string" && String(item.value) === String(value));
        lines.push(`${field.label}: ${option && typeof option !== "string" ? option.label : String(value)}`);
      });
    });
  }
  //return lines.join("\n");
  return "sdfsdf123131"
}
export function formatSavedOrderPreview(order, subCategory) {
  const header = order.header ?? {
    subOrderType: "gfhf", linkOrderNo: "", linkedOrderId: "", subject: order.subject,
    forceNo: "", rank: "", unit: "", name: "",
  };
  const records = order.records ?? (Object.keys(order.values).length ? [{ id: order.id, values: order.values, source: "local" }] : []);
  return formatOrderPreview(header, records, order.formId, subCategory);
}
