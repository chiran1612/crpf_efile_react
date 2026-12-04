const f = (label, fieldName, fieldType, readonly, mandatory, displayOrder, options = null, showInleft = "N", visibleWhen) => ({ label, fieldName, fieldType, readonly, mandatory, displayOrder, options, showInleft, visibleWhen });
const yn = [{ value: "Y", label: "YES" }, { value: "N", label: "NO" }];
const employed = { field: "employed", value: "Y" };
export const DATA_FORM_SCHEMAS = {
  DTYPE00058: [
    f("Name of Dependent", "name_of_dependent", "text", "Y", "N", 1, null, "Y"),
    f("Date of Birth", "date_of_birth", "date", "N", "Y", 2, null, "Y"),
    f("Age", "age", "number", "Y", "A", 3, null, "Y"),
    f("Employed", "employed", "radio", "N", "Y", 4, yn),
    f("Department", "department", "dropdown", "N", "Y", 4.1, [{ value: "CRPF", label: "CRPF" }, { value: "OTHER CRPF", label: "OTHER CRPF" }, { value: "CENTRAL GOV", label: "CENTRAL GOV" }, { value: "STATE GOV", label: "STATE GOV" }, { value: "PSU", label: "PSU" }, { value: "Other", label: "Other" }], "N", employed),
    f("Force No.", "dep_forceNo", "text", "N", "Y", 4.2, null, "N", employed),
    f("Relationship", "relationship", "dropdown", "N", "Y", 5, null, "Y"),
    f("Relationship Status", "relationship_status", "dropdown", "N", "C", 6, [{ value: "D", label: "Divorced" }, { value: "M", label: "Married" }, { value: "U", label: "UnMarried" }, { value: "W", label: "Widow" }]),
    f("Member Type Status", "member_type_status", "dropdown", "N", "Y", 7, [{ value: "F", label: "Family Member" }, { value: "D", label: "Dependent" }]),
    f("Handicapped", "handicapped", "radio", "N", "Y", 8, yn),
    f("% of Disability", "percentage_of_disability", "number", "N", "C", 9),
    f("Autistic Member", "autistic_member", "radio", "N", "Y", 10, yn),
    f("Aadhaar No.", "aadhaar_no", "number", "N", "Y", 11, null, "Y"),
    f("PAN No.", "pan_no", "text", "N", "N", 12, null, "Y"),
    f("Mobile No.", "mobile_no", "number", "N", "N", 13, null, "Y"),
    f("Remark", "remark", "textarea", "N", "N", 14),
    f("Photo Upload", "photo_upload", "file", "N", "Y", 15, ["JPG", "PNG"]),
    f("Is Twins Child", "is_twins_child", "radio", "N", "C", 16, yn)
  ],
  DTYPE001501: [
    f("Education Type1", "education_type", "dropdown", "N", "Y", 5, ["Matriculation---", "Intermediate", "Graduation", "Post-Graduation", "Diploma", "PhD"], "Y"),
    f("School / University Name", "school_university_name", "text", "N", "Y", 6, null, "Y"),
    f("Passing Year", "passing_year", "dropdown", "N", "Y", 7, null, "Y"),
    f("Particular of Exam Passed", "particular_of_exam_passed", "dropdown", "N", "Y", 8, null, "Y"),
    f("Subject 1", "subject_1", "dropdown", "N", "Y", 9, null, "Y"),
    f("Subject 2", "subject_2", "dropdown", "N", "C", 10),
    f("Subject 3", "subject_3", "dropdown", "N", "C", 11),
    f("Remarks", "remarks", "text", "N", "N", 12),
    f("Tech/Basic", "is_tech_basic", "dropdown", "N", "Y", 13, [{ value: "T", label: "Tech" }, { value: "B", label: "Basic" }], "Y"),
    f("Service Cousre", "service_course", "dropdown", "N", "Y", 14, yn)
  ],
  DTYPE00138: [
    f("Nomination Type", "nomination_type", "dropdown", "N", "Y", 1, ["GPF", "DCRG", "Family Pension", "CGEGIS", "Risk Fund"]),
    f("Date of Nomination", "date_of_nomination", "date", "N", "Y", 2, null, "Y"),
    f("Place of Nomination", "place_of_nomination", "text", "N", "Y", 3, null, "Y"),
    f("Total Share Allocated", "total_share_allocated", "number", "Y", "A", 4),
    f("Witness 1", "witness_1_lookup", "search_lookup", "N", "Y", 5),
    f("Witness 2", "witness_2_lookup", "search_lookup", "N", "Y", 6)
  ],
  ATYPE00036: [
    f("CEA / Hostel Subsidy", "ceaHostel", "dropdown", "N", "Y", 1, ["CEA", "Hostel Subsidy"], "Y"),
    f("Child Name", "childName", "dropdown", "N", "Y", 2, ["Name1", "Name2", "Name3"], "Y"),
    f("Child DOB", "childDob", "date", "N", "Y", 3, null, "Y"),
    f("Class", "wardClass", "text", "N", "Y", 4, null, "Y"),
    f("Period From", "fromDate", "date", "N", "Y", 5, null, "Y"),
    f("Period To", "toDate", "date", "N", "Y", 6, null, "Y"),
    f("Name of School", "schoolName", "text", "N", "Y", 7, null, "Y"),
    f("Reg. No.", "regNo", "text", "N", "Y", 8, null, "Y"),
    f("Total Amount", "totalAmt", "number", "N", "Y", 9, null, "Y"),
    f("Remarks", "remark", "text", "N", "Y", 10, null, "Y")
  ],
  DTYPE00067: [
    f("Name", "name", "text", "N", "Y", 1, null, "Y"),
    f("Force No.", "fmForceSeqNo", "number", "N", "Y", 2, null, "Y"),
    f("Relation", "relation", "dropdown", "N", "Y", 3, [{ value: "F", label: "Father" }, { value: "M", label: "Mother" }, { value: "S", label: "Son" }, { value: "D", label: "Daughter" }, { value: "W", label: "Spouse" }], "Y"),
    f("Age", "age", "number", "N", "Y", 4, null, "Y"),
    f("From Station", "fromStation", "text", "N", "Y", 5, null, "Y"),
    f("To Station", "toStation", "text", "N", "Y", 6, null, "Y"),
    f("From Date", "fromDate", "date", "N", "Y", 7),
    f("To Date", "toDate", "date", "N", "Y", 8)
  ],
};
// Only verified mappings are assigned. Other Create File categories remain unmapped until their schema arrives.
export const DATA_FORM_IDS = {
  "Family Dependent": "DTYPE00058", "Education": "DTYPE00150", "Nomination": "DTYPE00138", "CEA": "ATYPE00036"
};
export const getDataFormId = (subcategory) => DATA_FORM_IDS[subcategory] ?? null;
/** A stored formId must not override a verified subcategory mapping. */
export const resolveConfirmedFormId = (subcategory, _storedFormId) => getDataFormId(subcategory) ?? "";
export const hasConfirmedRecordSchema = (subcategory) => {
  const id = getDataFormId(subcategory);
  return !!id && !!DATA_FORM_SCHEMAS[id];
};
export const schemaToControllerFields = (schema, masterOptions = {}) =>
  [...schema]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((field) => {
      const masterKey = field.optionsSource ?? field.fieldName;
      const options =
        field.options?.map((o) => (typeof o === "string" ? { value: o, label: o } : o)) ??
        masterOptions[masterKey] ??
        [];
      const hasMissingMaster = field.fieldType === "dropdown" && !options.length;
      return {
        name: field.fieldName,
        label: field.label,
        type: field.fieldType === "dropdown" ? "searchable-select" : field.fieldType,
        readOnly: field.readonly === "Y",
        disabled: hasMissingMaster,
        required: field.mandatory === "Y" && !hasMissingMaster,
        options,
        accept: field.fieldType === "file" ? ".jpg,.jpeg,.png" : undefined,
        visibleWhen: field.visibleWhen,
        placeholder: hasMissingMaster ? "Master data/API pending" : undefined,
      };
    });
export const emptySchemaValues = (schema) => Object.fromEntries(schema.map(field => [field.fieldName, ""]));


