import { useEffect, useMemo, useRef, useState } from "react";
import { extractApiErrorMessage } from "../../../api/files/draftApi";
import {
  DEFAULTS,
  EMPTY_MASTER_OPTIONS,
  approveAndReload,
  blankDetails,
  discardDraft,
  fetchDraft,
  fetchDrafts,
  getActiveVersion,
  getDisplayedDetails,
  loadMasterOptions,
  loadPrefixOptions,
  loadSubCategoryOptions,
  normalizeDraftStatus,
  normalizeNatureForUI,
  renderDraftPdfBlob,
  saveDraftRecord,
  saveSignedPdf,
  validateDraft,
  validateUploadedPdf,
} from "../services/draftService";

const EMPTY_LIST = [];

/* Renders a PDF for `source` and gives back an object URL (state is set only in .then) */
const useRenderedPdfUrl = ({ source, enabled, onError, errorLabel = "" }) => {
  const [state, setState] = useState({ source: null, url: "" });
  const urlRef = useRef("");

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!enabled || !source) return;
    let cancelled = false;
    renderDraftPdfBlob(source)
      .then((blob) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        setState({ source, url });
      })
      .catch((e) => {
        if (!cancelled) onError(`${errorLabel}${String(e)}`);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, source, onError, errorLabel]);

  return enabled && state.source === source ? state.url : "";
};

/* ---------- Draft workspace (create / preview / approve) ---------- */
export const useOrdinaryDraftWorkspace = ({
  fileId,
  draftId,
  category,
  subCategory,
  currentUser,
  options: extraOptions,
  onBack,
  onChanged,
}) => {
  const [draft, setDraft] = useState(null);
  const [mode, setMode] = useState(draftId ? "preview" : "edit");
  const [body, setBody] = useState("");
  const [details, setDetails] = useState(() =>
    blankDetails({ category, subCategory }),
  );
  const [versionNumber, setVersionNumber] = useState(1);
  const [masterOptions, setMasterOptions] = useState(EMPTY_MASTER_OPTIONS);
  const [prefixOptions, setPrefixOptions] = useState(EMPTY_LIST);
  const [subState, setSubState] = useState({ key: "", list: EMPTY_LIST });
  const [upload, setUpload] = useState(null); // { file, url }
  const [compareOpen, setCompareOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const uploadUrlRef = useRef("");

  const version = useMemo(
    () =>
      draft?.versions.find((item) => item.number === versionNumber) ??
      (draft ? getActiveVersion(draft) : null),
    [draft, versionNumber],
  );

  /* DROPDOWN OPTIONS */
  useEffect(() => {
    let cancelled = false;
    loadMasterOptions()
      .then((loaded) => {
        if (!cancelled)
          setMasterOptions((previous) => ({ ...previous, ...loaded }));
      })
      .catch((e) => {
        if (!cancelled)
          setError(e.message || "Unable to load dropdown options.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadPrefixOptions()
      .then((list) => {
        if (!cancelled) setPrefixOptions(list);
      })
      .catch(() => {
        if (!cancelled) {
          setPrefixOptions(EMPTY_LIST);
          setError("Unable to load prefixes.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sub categories depend on the selected category
  useEffect(() => {
    if (!details.category) return;
    let cancelled = false;
    const requested = details.category;
    loadSubCategoryOptions(requested)
      .then((list) => {
        if (!cancelled) setSubState({ key: requested, list });
      })
      .catch(() => {
        if (!cancelled) {
          setSubState({ key: requested, list: EMPTY_LIST });
          setError("Unable to load subcategories.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [details.category]);

  const subCategoryOptions =
    subState.key === details.category ? subState.list : EMPTY_LIST;

  /* LOAD AN EXISTING DRAFT (the page remounts per draft, so no reset is needed) */
  useEffect(() => {
    if (!draftId) return;
    let cancelled = false;
    fetchDraft(draftId)
      .then((record) => {
        if (cancelled) return;
        if (!record?.id) {
          setError("Draft not found.");
          return;
        }
        const current = getActiveVersion(record);
        setDraft(record);
        setVersionNumber(record.activeVersion);
        setMode("preview");
        setDetails({
          ...current.details,
          nature: normalizeNatureForUI(current.details?.nature),
        });
        setBody(current.bodyHtml);
      })
      .catch((e) => {
        if (!cancelled) setError(extractApiErrorMessage(e));
      });
    return () => {
      cancelled = true;
    };
  }, [draftId]);

  /* PDF PREVIEW + "BEFORE SIGN" PDF */
  const pdfUrl = useRenderedPdfUrl({
    source: version,
    enabled: mode === "preview",
    onError: setError,
    errorLabel: "PDF preview error: ",
  });

  const originalPdf = useMemo(
    () => (version && version.status === "approved" ? version : null),
    [version],
  );
  const originalUrl = useRenderedPdfUrl({
    source: originalPdf,
    enabled: compareOpen,
    onError: setError,
  });

  /* UPLOADED (SIGNED) PDF URL */
  useEffect(
    () => () => {
      if (uploadUrlRef.current) URL.revokeObjectURL(uploadUrlRef.current);
    },
    [],
  );

  const releaseUploadUrl = () => {
    if (uploadUrlRef.current) {
      URL.revokeObjectURL(uploadUrlRef.current);
      uploadUrlRef.current = "";
    }
  };

  /* DERIVED */
  const options = {
    ...DEFAULTS,
    ...extraOptions,
    ...masterOptions,
    prefixes: prefixOptions,
    subCategories: subCategoryOptions,
  };
  const displayedDetails = getDisplayedDetails({
    mode,
    version,
    draft,
    details,
  });
  const draftStatus = normalizeDraftStatus(draft);

  /* ACTIONS */
  const execute = async (fn) => {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(extractApiErrorMessage(e, "Unable to update draft."));
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    execute(async () => {
      const invalid = validateDraft(body, details);
      if (invalid) {
        setError(invalid);
        return;
      }
      await saveDraftRecord({ draft, fileId, body, details, currentUser });
      onChanged?.();
      onBack();
    });

  const remove = () =>
    execute(async () => {
      if (
        !draft ||
        !window.confirm(
          `Discard draft ${draft.draftNo}? This deletes its versions too.`,
        )
      ) {
        return;
      }
      await discardDraft(draft.id);
      onChanged?.();
      onBack();
    });

  const edit = () => {
  if (!version) return;

  const savedDetails = version.details ?? {};

  // Match saved prefix with the loaded dropdown options.
  const savedPrefix = String(savedDetails.prefix ?? "");

  const matchingPrefix = prefixOptions.find(
    (item) =>
      String(item.value) === savedPrefix ||
      String(item.label).trim().toLowerCase() ===
        savedPrefix.trim().toLowerCase()
  );

  setBody(version.bodyHtml);

  setDetails({
    ...savedDetails,
    prefix: matchingPrefix
      ? String(matchingPrefix.value)
      : savedPrefix,
    nature: normalizeNatureForUI(savedDetails.nature),
  });

  setMode("edit");
  setMessage("");
};

  const approve = () =>
    execute(async () => {
      if (!draft || !version) return;
      const updated = await approveAndReload(draft, version.number);
      const current = getActiveVersion(updated);
      setDraft(updated);
      setVersionNumber(updated.activeVersion);
      setDetails(current.details);
      setBody(current.bodyHtml);
      setMessage("Draft approved successfully.");
      onChanged?.();
    });

  /* INK SIGN */
  const openPdfPicker = () => inputRef.current?.click();

  const choosePdf = (file) => {
    if (!file) return;
    const pdfError = validateUploadedPdf(file);
    if (pdfError) {
      setError(pdfError);
      return;
    }
    setError("");
    releaseUploadUrl();
    const url = URL.createObjectURL(file);
    uploadUrlRef.current = url;
    setUpload({ file, url });
    setCompareOpen(true);
  };

  const handleFileInput = (event) => {
    choosePdf(event.target.files?.[0]);
    event.target.value = "";
  };

  const discardUpload = () => {
    releaseUploadUrl();
    setUpload(null);
    setCompareOpen(false);
  };

  const confirmSignedPdf = () =>
    execute(async () => {
      if (!draft || !version || !upload || version.status !== "approved")
        return;
      const record = await saveSignedPdf({
        draft,
        version,
        file: upload.file,
        currentUser,
      });
      setDraft(record);
      discardUpload();
      onChanged?.();
      setMessage(
        "Signed PDF saved successfully. (Ink-sign upload; cryptographic signature not verified.)",
      );
    });

  return {
    // state
    draft,
    version,
    mode,
    body,
    displayedDetails,
    options,
    draftStatus,
    busy,
    message,
    error,
    pdfUrl,
    originalUrl,
    uploadUrl: upload?.url ?? "",
    hasUpload: Boolean(upload),
    compareOpen,
    inputRef,
    // setters
    setBody,
    setDetails,
    setVersionNumber,
    setMessage,
    setError,
    // handlers
    save,
    remove,
    edit,
    approve,
    openPdfPicker,
    handleFileInput,
    discardUpload,
    confirmSignedPdf,
  };
};

/* ---------- Draft list ---------- */
export const useOrdinaryDraftList = ({ fileId }) => {
  const [result, setResult] = useState({
    key: "",
    records: EMPTY_LIST,
    error: "",
  });
  const [reloadTick, setReloadTick] = useState(0);
  const [expanded, setExpanded] = useState(null);

  const requestKey = `${fileId}|${reloadTick}`;

  useEffect(() => {
    let cancelled = false;
    fetchDrafts(fileId)
      .then((records) => {
        if (!cancelled) setResult({ key: requestKey, records, error: "" });
      })
      .catch((e) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            records: EMPTY_LIST,
            error: extractApiErrorMessage(e),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [fileId, requestKey]);

  useEffect(() => {
    const handler = (event) => {
      if (event.detail?.fileId === fileId) setReloadTick((tick) => tick + 1);
    };
    window.addEventListener("selo-ordinary-drafts-updated", handler);
    return () =>
      window.removeEventListener("selo-ordinary-drafts-updated", handler);
  }, [fileId]);

  const loaded = result.key === requestKey;
  const records = result.records;
  const selected = records.find((row) => row.id === expanded) ?? null;

  const toggleExpanded = (id) =>
    setExpanded((current) => (current === id ? null : id));
  const refresh = () => setReloadTick((tick) => tick + 1);

  return {
    records,
    selected,
    expanded,
    isLoading: !loaded,
    error: loaded ? result.error : "",
    toggleExpanded,
    refresh,
  };
};
