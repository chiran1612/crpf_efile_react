import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FormController from "../../../components/common/FormController/FormController";
import { getDataFormId } from "../config/dataFormSchemas";
import {
  getAllSubjectSubCategories,
  getLanguages,
  getSubjectCategoriesByFileType,
  generateFile,
} from "../../../api/api";
import "./css/FileCreate.css";
import "./css/FileCreateController.css";
/* Field names in the API responses (match your original page) */
const MAIN_KEYS = { value: "categoryCode", label: "categoryName" };
const SUB_KEYS = { value: "subCategoryCode", label: "subCategoryName" };
const LANGUAGE_KEYS = { value: "langCode", label: "langName" };
/* File type codes used by the API: E = Ordinary, D = Data Form */
const FILE_TYPE_OPTIONS = [
  { label: "Ordinary File", value: "E" },
  { label: "Data Form File", value: "D" },
];
const INITIAL_FORM = {
  fileType: "E",
  fileNo: "",
  mainCategory: "",
  subCategory: "",
  language: "",
  remarks: "",
  previousReferences: "",
  laterReferences: "",
};
/* Stable empty list so memoized options don't change identity on every render */
const EMPTY_LIST = [];
/* Some endpoints return an array, others { data: [...] } */
const toList = (res) => (Array.isArray(res) ? res : res?.data ?? []);
const toOptions = (items, keys) =>
  items.map((item) => ({
    value: String(item[keys.value]),
    label: String(item[keys.label] ?? ""),
  }));

export default function FileCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  // Each list remembers which selection it was loaded for
  const [mainState, setMainState] = useState({ key: "", list: EMPTY_LIST });
  const [subState, setSubState] = useState({ key: "", list: EMPTY_LIST });
  const [languages, setLanguages] = useState(EMPTY_LIST);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [generatedId, setGeneratedId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Only show a list when it belongs to the current selection
  const mainCategories = mainState.key === form.fileType ? mainState.list : EMPTY_LIST;
  const subCategories = subState.key === form.mainCategory ? subState.list : EMPTY_LIST;
  /* ---------- Load languages once, select the default ---------- */
  useEffect(() => {
    let ignore = false;
    getLanguages()
      .then((res) => {
        if (ignore) return;
        const list = toList(res);
        setLanguages(list);
        const def = list.find((l) => String(l.isDefault) === "1" || l.isDefault === true);
        if (def) {
          setForm((current) =>
            current.language
              ? current
              : { ...current, language: String(def[LANGUAGE_KEYS.value]) }
          );
        }
      })
      .catch(() => {
        if (!ignore) setError("Unable to load languages.");
      });
    return () => {
      ignore = true;
    };
  }, []);
  /* ---------- Main categories depend on file type ---------- */
  useEffect(() => {
    if (!form.fileType) return;
    let ignore = false;
    const requested = form.fileType;
    getSubjectCategoriesByFileType(requested)
      .then((res) => {
        if (!ignore) setMainState({ key: requested, list: toList(res) });
      })
      .catch(() => {
        if (!ignore) setError("Unable to load categories.");
      });
    return () => {
      ignore = true;
    };
  }, [form.fileType]);
  /* ---------- Sub categories depend on main category ---------- */
  useEffect(() => {
    if (!form.mainCategory) return;
    let ignore = false;
    const requested = form.mainCategory;
    getAllSubjectSubCategories(requested)
      .then((res) => {
        if (!ignore) setSubState({ key: requested, list: toList(res) });
      })
      .catch(() => {
        if (!ignore) setError("Unable to load sub categories.");
      });
    return () => {
      ignore = true;
    };
  }, [form.mainCategory]);
  /* ---------- Derived values ---------- */
  const mainOptions = useMemo(() => toOptions(mainCategories, MAIN_KEYS), [mainCategories]);
  const subOptions = useMemo(() => toOptions(subCategories, SUB_KEYS), [subCategories]);
  const langOptions = useMemo(() => toOptions(languages, LANGUAGE_KEYS), [languages]);
  const selectedMain = mainCategories.find(
    (item) => String(item[MAIN_KEYS.value]) === form.mainCategory
  );
  const selectedSub = subCategories.find(
    (item) => String(item[SUB_KEYS.value]) === form.subCategory
  );
  const selectedLang = languages.find(
    (item) => String(item[LANGUAGE_KEYS.value]) === form.language
  );
  const mainName = selectedMain?.[MAIN_KEYS.label] ?? "";
  const subjectName = selectedSub?.[SUB_KEYS.label] ?? "";
  const languageName = selectedLang?.[LANGUAGE_KEYS.label] ?? "";

  const fields = useMemo(
    () => [
      {
        name: "fileType",
        label: "File Type",
        type: "radio",
        required: true,
        clearOnChange: ["mainCategory", "subCategory"],
        options: FILE_TYPE_OPTIONS,
      },
      { name: "fileNo", label: "File No.", required: true, placeholder: "Enter file number..." },
      {
        name: "mainCategory",
        label: "Main Category",
        type: "searchable-select",
        required: true,
        clearOnChange: ["subCategory"],
        options: mainOptions,
      },
      {
        name: "subCategory",
        label: "Sub Category",
        type: "searchable-select",
        required: true,
        disabled: !form.mainCategory,
        options: subOptions,
      },
      {
        name: "language",
        label: "Language",
        type: "searchable-select",
        required: true,
        options: langOptions,
      },
      { name: "remarks", label: "Remarks", type: "textarea", minRows: 2 },
      { name: "previousReferences", label: "Previous References", type: "textarea", minRows: 3 },
      { name: "laterReferences", label: "Later References", type: "textarea", minRows: 3 },
    ],
    [mainOptions, subOptions, langOptions, form.mainCategory]
  );
  /* ---------- Submit handler ---------- */
  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (
      !form.fileType ||
      !form.fileNo.trim() ||
      !form.mainCategory ||
      !form.subCategory ||
      !form.language ||
      !subjectName.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }
    // TEMPORARY: hardcoded for testing only
    const sessionData = {
      empSeqNo: "001000093574",
      forceNo: "127410993",
      name: "VIRENDER KUMAR",
      nameWithDesc: "VIRENDER KUMAR BHANDARI",
      posts: "1111112774",
      postName: "PIS-IT-DG",
      branchId: "10",
      unitId: "999",
      delegated: "N",
    };
    // look up the display names for the selected codes
    const selectedMainCategory = mainCategories.find(
      (c) => String(c[MAIN_KEYS.value]) === String(form.mainCategory)
    );
    const selectedSubCategory = subCategories.find(
      (s) => String(s[SUB_KEYS.value]) === String(form.subCategory)
    );
    const selectedLanguage = languages.find(
      (l) => String(l[LANGUAGE_KEYS.value]) === String(form.language)
    );
    const payload = {
      file: {
        fileType: form.fileType,
        fileNumber: form.fileNo.trim(),
        state: "YETTOPUTUP",
      },
      fileMetaData: {
        category: form.mainCategory,
        subCategory: form.subCategory,
        language: form.language,
        subject: subjectName.trim(),
        remarks: form.remarks.trim(),
        previousReferences: form.previousReferences.trim(),
        laterReferences: form.laterReferences.trim(),
        categoryName: selectedMainCategory?.[MAIN_KEYS.label] || "",
        subCategoryName: selectedSubCategory?.[SUB_KEYS.label] || "",
        languageName: selectedLanguage?.[LANGUAGE_KEYS.label] || "",
      },
    };
    try {
      setSubmitting(true);
      const res = await generateFile(payload, sessionData);
      // Log the raw response before any checks
      console.log("RAW RESPONSE:", res);
      console.log("STATUS:", res?.status, "DATA:", res?.data, "ERRORS:", res?.errors);

      if (res?.status === 200 && !res?.errors) {
        console.log("DATA:-", res.data);
          alert(`File generated successfully. File ID: ${res.data}`);
          setGeneratedId(String(res.data ?? ""));
          // reset the form; keep file type and language so the dropdowns still work
          setForm((current) => ({
          ...INITIAL_FORM,
          fileType: current.fileType,
          language: current.language,
        }));
      } else {
        alert(res?.errors || res?.message || "Failed to generate file.");
      }
    } catch (err) {
      console.error("Generate file failed", err);
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="file-create-page" data-page="file-create">
      <header className="file-create-page-header">
        <div className="fc-breadcrumb">
          <span className="fc-breadcrumb-icon">▣</span>
          <strong>eFile</strong>
          <span className="fc-breadcrumb-separator">/</span>
          <strong className="fc-breadcrumb-current">Create New eFile</strong>
          <span className="fc-breadcrumb-dots">•••</span>
        </div>
        <span className="fc-live-indicator">
          <span className="fc-live-dot" /> Live Preview
        </span>
      </header>

      <main className="file-create-layout">
        <section className="file-create-form-panel" aria-label="New eFile Data">
          <div className="fc-panel-header">
            <div>
              <strong>New eFile Data</strong>
              <small>Enter file details to generate a new eFile</small>
            </div>
            <span className="fc-panel-counter">01 / 02</span>
          </div>

          <div className="file-create-form">
            <div className="file-create-form-body">
              <div className="fc-section-title">
                <span>▣</span> EFile Meta Data
              </div>

              <FormController
                fields={fields}
                initialValues={INITIAL_FORM}
                onValuesChange={(values) => {
                  setForm(values);
                  setError("");
                  setSuccess("");
                  setGeneratedId("");
                }}
                onSubmit={handleSubmit}
                submitLabel="▣ Generate"
                resetLabel="Clear"
                className="file-create-controller"
                formId="file-create-form"
                hideActions
              />

              {form.fileType === "D" && (
                <div className="fc-info-message">
                  <span>ⓘ</span>
                  {getDataFormId(subjectName)
                    ? `Order Details schema: ${getDataFormId(subjectName)}`
                    : "This Sub Category does not yet have a supplied Order Details schema. File can still be created."}
                </div>
              )}

              {error && (
                <div className="fc-feedback fc-feedback-error" role="alert">
                  {error}
                </div>
              )}
              {success && (
                <div className="fc-feedback fc-feedback-success" role="status">
                  {success}
                </div>
              )}
            </div>

            <footer className="file-create-form-footer">
              <span className="fc-required-note">* Required fields</span>
              <div className="fc-footer-actions">
                {generatedId && (
                  <button
                    type="button"
                    className="fc-open-button"
                    onClick={() => navigate(`/files/view/${generatedId}`)}
                  >
                    Open File →
                  </button>
                )}
                <button
                  type="submit"
                  form="file-create-form"
                  className="fc-generate-button"
                  disabled={submitting}
                >
                  {submitting ? "Generating..." : "▣ Generate"}
                </button>
              </div>
            </footer>
          </div>
        </section>

        <section className="file-create-preview-panel" aria-label="File Preview">
          <div className="fc-panel-header">
            <div>
              <strong>File Preview</strong>
              <small>Automatically updates as you fill the form</small>
            </div>
            <span className="fc-preview-badge">
              <span className="fc-live-dot" />
              LIVE
            </span>
          </div>

          <div className="file-create-preview-scroll">
            <article className="file-create-cover">
              <div className="fc-file-number-tag">
                <span>File No:</span>
                <strong>{form.fileNo.trim() || "—"}</strong>
              </div>

              <div className="fc-cover-identity">
                <div className="fc-cover-emblem" aria-label="CRPF emblem placeholder">
                  <span className="fc-emblem-star">✦</span>
                  <span className="fc-emblem-circle">CRPF</span>
                  <span className="fc-emblem-base">❧ ❧</span>
                </div>
                <h2>केंद्रीय रिजर्व पुलिस बल</h2>
                <h3>Central Reserve Police Force</h3>
                <p>गृह मंत्रालय, भारत सरकार</p>
                <p>Ministry of Home Affairs</p>
              </div>

              <div className="fc-preview-details">
                <div className="fc-preview-subject">
                  <strong>Subject</strong>
                  <span className={subjectName ? "" : "fc-preview-placeholder"}>
                    {subjectName || "Select a Sub Category to display Subject..."}
                  </span>
                </div>

                <div className="fc-preview-references">
                  <div>
                    <strong>पिछले संदर्भ / Previous References:</strong>
                    <p className={form.previousReferences ? "" : "fc-preview-placeholder"}>
                      {form.previousReferences || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <strong>बाद के संदर्भ / Later References:</strong>
                    <p className={form.laterReferences ? "" : "fc-preview-placeholder"}>
                      {form.laterReferences || "Not provided"}
                    </p>
                  </div>
                </div>

                {form.remarks.trim() && (
                  <div className="fc-preview-remarks">
                    <strong>Remarks:</strong>
                    <p>{form.remarks}</p>
                  </div>
                )}
              </div>

              <div className="fc-preview-meta">
                <span>{form.fileType === "E" ? "Ordinary File" : "Data Form File"}</span>
                <span>
                  {mainName || "Main Category"}
                  {subjectName ? ` / ${subjectName}` : ""}
                </span>
                <span>{languageName || "Language"}</span>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}