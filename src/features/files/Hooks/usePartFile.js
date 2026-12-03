import { useEffect, useState } from "react";
import { HINTS } from "../../../constants/messages";
import { extractApiErrorMessage } from "../../../api/files/partFileApi";
import {
  INITIAL_FORM,
  createPart,
  fetchCandidates,
  fetchPartFile,
  paginate,
  validatePartForm,
} from "../services/partFileService";

const EMPTY_PICKER_RESULT = { key: "", rows: [], total: 0, error: "" };

const usePartFile = () => {
  /* STATE */
  const [selectedFileId, setSelectedFileId] = useState(null);
  const [selectedFileNo, setSelectedFileNo] = useState("");
  const [details, setDetails] = useState({});
  const [form, setForm] = useState(INITIAL_FORM);
  const [history, setHistory] = useState([]);
  const [histPage, setHistPage] = useState(0);
  const [histSize, setHistSize] = useState(10);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }

  /* PICKER STATE */
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectError, setSelectError] = useState("");
  const [pickerPage, setPickerPage] = useState(0);
  const [pickerSize, setPickerSize] = useState(10);
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerQuery, setPickerQuery] = useState("");
  const [pickerTick, setPickerTick] = useState(0); 
  const [pickerResult, setPickerResult] = useState(EMPTY_PICKER_RESULT);

  /* PICKER: debounce search */
  useEffect(() => {
    const t = setTimeout(() => {
      setPickerQuery(pickerSearch);
      setPickerPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [pickerSearch]);

 
  const pickerRequestKey = `${pickerTick}|${pickerPage}|${pickerSize}|${pickerQuery}`;

  useEffect(() => {
    if (!pickerOpen) {
      return;
    }
    let cancelled = false;
    fetchCandidates({ page: pickerPage, pageSize: pickerSize, query: pickerQuery })
      .then(({ rows, total }) => {
        if (!cancelled) {
          setPickerResult({ key: pickerRequestKey, rows, total, error: "" });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setPickerResult({
            key: pickerRequestKey,
            rows: [],
            total: 0,
            error: extractApiErrorMessage(error),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [pickerOpen, pickerPage, pickerSize, pickerQuery, pickerRequestKey]);

  /* PICKER DERIVED */
  const hasCurrentPickerResult = pickerResult.key === pickerRequestKey;
  const pickerLoading = pickerOpen && !hasCurrentPickerResult;
  const pickerRows = pickerResult.rows;
  const pickerTotal = pickerResult.total;
  const pickerError =
    selectError || (hasCurrentPickerResult ? pickerResult.error : "");

  /* DERIVED */
  const hasFile = Boolean(selectedFileId);
  const pagedHistory = paginate(history, histPage, histSize);

  /* FORM UPDATES */
  const setField = (name) => (event) =>
    setForm((current) => ({ ...current, [name]: event.target.value }));

  /* LOAD FILE */
  const loadFile = async (fileId, fileNo = selectedFileNo) => {
    setBusy(true);
    try {
      const result = await fetchPartFile(fileId, fileNo);
      setSelectedFileId(fileId);
      setSelectedFileNo(fileNo);
      setDetails(result.details);
      setForm(result.form);
      setHistory(result.history);
      setHistPage(0);
      setPickerOpen(false);
    } catch (error) {
      const text = extractApiErrorMessage(error);
      setMessage({ type: "error", text });
      setSelectError(text);
    } finally {
      setBusy(false);
    }
  };

  /* SUBMIT */
  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validatePartForm(form, hasFile);
    if (validationError) {
      setMessage({ type: "error", text: validationError });
      return;
    }
    setBusy(true);
    try {
      await createPart({ fileId: selectedFileId, form });
      setMessage({ type: "success", text: HINTS.FILE.PART_CREATED_SUCCESS });
      await loadFile(selectedFileId);
    } catch (error) {
      setMessage({ type: "error", text: extractApiErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  /* PICKER HANDLERS */
  const openPicker = () => {
    setSelectError("");
    setPickerTick((tick) => tick + 1);
    setPickerOpen(true);
  };
  const closePicker = () => setPickerOpen(false);
  const handleSelectFile = (row) => loadFile(row.encryptedDocumentId, row.fileNo);
  const changePickerSize = (size) => {
    setPickerSize(Number(size));
    setPickerPage(0);
  };

  /* HISTORY HANDLERS */
  const changeHistSize = (size) => {
    setHistSize(Number(size));
    setHistPage(0);
  };

  return {
    // state
    form,
    details,
    pagedHistory,
    historyCount: history.length,
    histPage,
    histSize,
    hasFile,
    busy,
    message,
    // picker
    pickerOpen,
    pickerError,
    pickerRows,
    pickerTotal,
    pickerPage,
    pickerSize,
    pickerSearch,
    pickerLoading,
    // setters
    setMessage,
    setHistPage,
    setPickerPage,
    setPickerSearch,
    // handlers
    setField,
    handleSubmit,
    openPicker,
    closePicker,
    handleSelectFile,
    changePickerSize,
    changeHistSize,
  };
};

export default usePartFile;