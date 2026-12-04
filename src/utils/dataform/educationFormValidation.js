export const SUBJECT_FIELDS = ["subject_1", "subject_2", "subject_3"];

const SUBJECT_LABELS = {
  subject_1: "Subject 1",
  subject_2: "Subject 2",
  subject_3: "Subject 3",
};

const normalizeCode = (value) => String(value ?? "").trim().toUpperCase();

/**
 * Subject 1, 2 and 3 must each be a different subject.
 * Empty subjects are ignored, so a record can have 1, 2 or 3 subjects.
 */
export const validateSubjects = (values) => {
  const errors = [];
  const seen = {};

  for (const field of SUBJECT_FIELDS) {
    const key = normalizeCode(values[field]);
    if (!key) continue;

    if (seen[key]) {
      errors.push(
        `${SUBJECT_LABELS[seen[key]]} and ${SUBJECT_LABELS[field]} cannot be the same subject.`
      );
    } else {
      seen[key] = field;
    }
  }

  return errors;
};

/**
 * Returns a list of error messages for an education record.
 * An empty list means the record is valid.
 */
export const validateEducationRecord = (values, existingRecords = [], editingId) => {
  const errors = [];

  // Subject rules first, so they are not hidden behind other messages
  errors.push(...validateSubjects(values));

  const school = String(values.school_university_name ?? "");
  if (school && school !== school.trim()) {
    errors.push("School / University Name cannot have leading or trailing spaces.");
  } else if (school.trim().length < 2 || school.length > 150) {
    errors.push("School / University Name must be between 2 and 150 characters.");
  } else if (!/^[a-zA-Z0-9 .]+$/.test(school)) {
    errors.push("Only alphanumeric, space, and dot allowed in School / University Name.");
  }

  if (!values.passing_year) {
    errors.push("Passing Year is mandatory.");
  } else {
    const year = parseInt(values.passing_year, 10);
    if (year < 1950) errors.push("Passing Year cannot be earlier than 1950.");
    if (year > new Date().getFullYear()) errors.push("Passing Year cannot be in the future.");
  }

  const remarks = String(values.remarks ?? "");
  if (remarks.length > 250) errors.push("Remarks cannot exceed 250 characters.");
  if (/<[^>]*>?/.test(remarks)) errors.push("HTML/Script tags are not allowed in Remarks.");

  const duplicate = existingRecords.some(
    (r) =>
      r.id !== editingId &&
      r.values?.education_type === values.education_type &&
      String(r.values?.passing_year) === String(values.passing_year)
  );
  if (duplicate) {
    errors.push("Duplicate Record. Same Education Type and Passing Year cannot be added twice.");
  }

  return errors;
};