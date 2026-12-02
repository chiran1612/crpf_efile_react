import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ERRORS, HINTS } from "../../../constants/messages";
import {
  EMPTY_LIST,
  INITIAL_FORM,
  buildFields,
  buildGeneratePayload,
  buildLanguageOptions,
  buildMainOptions,
  buildSubOptions,
  createFile,
  fetchLanguages,
  fetchMainCategories,
  fetchSubCategories,
  getOrderDetailsMessage,
  resetFormKeepingDefaults,
  resolveNames,
  subjectForSubCategory,
  validateFileForm,
} from "../services/fileCreateService";

const useFileCreate = () => {
  const navigate = useNavigate();

  /* STATE */
  const [form, setForm] = useState(INITIAL_FORM);
  // Each list remembers which selection it was loaded for
  const [mainState, setMainState] = useState({ key: "", list: EMPTY_LIST });
  const [subState, setSubState] = useState({ key: "", list: EMPTY_LIST });
  const [languages, setLanguages] = useState(EMPTY_LIST);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [generatedId, setGeneratedId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [controllerKey, setControllerKey] = useState(0);

  const remountController = () => setControllerKey((key) => key + 1);

  // Only show a list when it belongs to the current selection
  const mainCategories = mainState.key === form.fileType ? mainState.list : EMPTY_LIST;
  const subCategories = subState.key === form.mainCategory ? subState.list : EMPTY_LIST;

  /* LOAD LANGUAGES ONCE, SELECT THE DEFAULT */
  useEffect(() => {
    let ignore = false;
    fetchLanguages()
      .then(({ list, defaultCode }) => {
        if (ignore) return;
        setLanguages(list);
        if (defaultCode) {
          setForm((current) =>
            current.language ? current : { ...current, language: defaultCode },
          );
          remountController();
        }
      })
      .catch(() => {
        if (!ignore) setError(ERRORS.FILE.LOAD_LANGUAGES_FAILED);
      });
    return () => {
      ignore = true;
    };
  }, []);

  /* MAIN CATEGORIES DEPEND ON FILE TYPE */
  useEffect(() => {
    if (!form.fileType) return;
    let ignore = false;
    const requested = form.fileType;
    fetchMainCategories(requested)
      .then((list) => {
        if (!ignore) setMainState({ key: requested, list });
      })
      .catch(() => {
        if (!ignore) setError(ERRORS.FILE.LOAD_CATEGORIES_FAILED);
      });
    return () => {
      ignore = true;
    };
  }, [form.fileType]);

  /* SUB CATEGORIES DEPEND ON MAIN CATEGORY */
  useEffect(() => {
    if (!form.mainCategory) return;
    let ignore = false;
    const requested = form.mainCategory;
    fetchSubCategories(requested)
      .then((list) => {
        if (!ignore) setSubState({ key: requested, list });
      })
      .catch(() => {
        if (!ignore) setError(ERRORS.FILE.LOAD_SUB_CATEGORIES_FAILED);
      });
    return () => {
      ignore = true;
    };
  }, [form.mainCategory]);

  /* DERIVED */
  const mainOptions = useMemo(() => buildMainOptions(mainCategories), [mainCategories]);
  const subOptions = useMemo(() => buildSubOptions(subCategories), [subCategories]);
  const langOptions = useMemo(() => buildLanguageOptions(languages), [languages]);

  const names = resolveNames(form, { mainCategories, subCategories, languages });
  const orderDetailsMessage = getOrderDetailsMessage(form.fileType, names.subjectName);

  const fields = useMemo(
    () =>
      buildFields({
        mainOptions,
        subOptions,
        langOptions,
        hasMainCategory: Boolean(form.mainCategory),
      }),
    [mainOptions, subOptions, langOptions, form.mainCategory],
  );

  /* FORM CHANGES */
  const handleValuesChange = (values) => {
    const next = { ...values };

    // Picking a sub category fills Subject with its name
    if (values.subCategory !== form.subCategory) {
      next.subject = subjectForSubCategory(subCategories, values.subCategory);
      remountController();
    }

    setForm(next);
    setError("");
    setSuccess("");
    setGeneratedId("");
  };

  /* SUBMIT */
  const handleSubmit = async (event) => {
    event?.preventDefault?.();

    const validationError = validateFileForm(form);
    if (validationError) {
      alert(validationError);
      return;
    }

    try {
      setSubmitting(true);
      const fileId = await createFile(buildGeneratePayload(form, names));
      alert(HINTS.FILE.CREATE_SUCCESS(fileId));
      setGeneratedId(fileId);
      setForm(resetFormKeepingDefaults);
      remountController();
    } catch (err) {
      alert(err?.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  /* NAVIGATION */
  const openGeneratedFile = () => navigate(`/files/view/${generatedId}`);

  return {
    // state
    form,
    controllerKey,
    fields,
    error,
    success,
    generatedId,
    submitting,
    orderDetailsMessage,
    // names for the live preview
    mainName: names.mainName,
    subjectName: names.subjectName,
    languageName: names.languageName,
    // handlers
    handleValuesChange,
    handleSubmit,
    openGeneratedFile,
  };
};

export default useFileCreate;