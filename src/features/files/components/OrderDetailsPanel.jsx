import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { getUserContext } from "../../../api/httpClient";
import FormController from "../../../components/common/FormController/FormController";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
// import { emptySchemaValues, schemaToControllerFields } from "../config/dataFormSchemas";
import {
  getSubOrders,
  getFormFields,
  getFormMasterOptions,
  getEducationTypes,
  getEducationExams,
  getEducationSubjects,
  getPassingYears,
} from "../api/file_view";
import { validateEducationRecord } from "../../../utils/dataform/educationFormValidation";
import { newRecordId } from "../store/dataFormStorage";
import { getOrderDetailsApi } from "../store/orderDetailsApi";
import { dataFormPdfHeader, searchPersonnelApi, getDependentRecords } from "../services/dataFormService";
import { useDataFormDetails } from "../hooks/useDataFormDetails";

import { getOrderFormAdapter, useOrderFormAdapterFields } from "../config/DTYPE00200";
import "./style/OrderDetailsPanel.css";
import "./style/OrderDetailsPanelCreative.css";
import "./style/DTYPE00200.css";

// Start with the file subject and empty order, link, and personnel fields.
const emptyMasterOptions = {};
const emptyOptions = [];
const DEPENDENT_SUBJECTS = ["subject_1", "subject_2", "subject_3"];
const lookupQueryOptions = { staleTime: 5 * 60 * 1000, retry: false };
const blankHeader = (subject) => ({ subOrderType: "", linkOrderNo: "", linkedOrderId: "", subject, forceNo: "", empSeqNo: "", rank: "", unit: "", name: "" });
const display = (v) => v === null || v === undefined || v === "" ? "—" : String(v);


// Reads a value from either a local record (fieldId key) or an API row (legacy key)
const getRecordValue = (row, col) => row.values?.[col.fieldId] ?? row.values?.[col.legacyKey];

// API fieldId -> header key used in state and validation
const headerKeyMap = {
  subOrderType: "subOrderType",
  linkOrder: "linkOrderNo",
  DFASubject: "subject",
  forceNo: "forceNo",
  officerRank: "rank",
  officerUnit: "unit",
  officerName: "name",
};

// The API response has no options for Sub Order Type, so keep this list as a fallback
// const subOrderTypeOptions = ["New", "Ammendment", "Cancellation"].map((v) => ({ label: v, value: v }));

export default function OrderDetailsPanel({ file, dataFormId, orders, editingOrder, onSave, onCancelEdit, onPreviewChange }) {
  const { t } = useAppTranslation();
  const formId = dataFormId;
  // Select the optional form adapter once. Forms without one use the existing editor path.
  const formAdapter = getOrderFormAdapter(formId);
  const canSubmit = formAdapter?.submitEnabled ?? true;

  // Reload the React definition when the form ID changes.
  const { dataFormFields } = useDataFormDetails({
    orderType: dataFormId,
    orderSubType: "F",
    pdfType: "N",
  });



  // Flatten the groups for Order Details. The header field map selects the supported controls.
  const apiFieldList = useMemo(
    () => (dataFormFields ?? []).flatMap((section) => section.children ?? []),
    [dataFormFields]
  );

  // Overlay the saved header when editing. Revision keys let the form reload after a lookup selection.
  const sessionUnitCode = formAdapter?.initializeHeader ? String(getUserContext()?.unitId ?? "").trim() : "";
  const buildInitialHeader = useCallback(() => {
    const base = { ...blankHeader(file?.subject ?? ""), ...editingOrder?.header };
    return formAdapter?.initializeHeader?.(base, sessionUnitCode) ?? base;
  }, [file?.subject, editingOrder?.header, formAdapter, sessionUnitCode]);
  const [header, setHeader] = useState(buildInitialHeader);
  const [headerRevision, setHeaderRevision] = useState(0);
  // Keep the open lookup, result lists, and preview URL in panel state.
  const [modal, setModal] = useState(null);
  const [orderResults, setOrderResults] = useState([]);
  const [people, setPeople] = useState([]);
  // Master lists are shared by fields on this form and can be reused on reopen.
  // Rendering reads: cache existing dropdown API results by form ID.
  const masterOptionsQuery = useQuery({
    queryKey: ["data-form", "master-options", formId],
    queryFn: () => getFormMasterOptions(formId),
    enabled: Boolean(formId),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const masterOptions = masterOptionsQuery.data ?? emptyMasterOptions;
  const personnelRequest = useRef(0);
  useEffect(() => () => { ++personnelRequest.current; }, []);
  const [dependentRows, setDependentRows] = useState([]);
  const [dependentForceNo, setDependentForceNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  // Track the active row editor separately from the saved order.
  const [recordToEdit, setRecordToEdit] = useState(null);
  const [recordRevision, setRecordRevision] = useState(0);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [localOrder, setLocalOrder] = useState(editingOrder);
  const [previewText, setPreviewText] = useState("");
  const activeOrder = localOrder?.id === editingOrder?.id ? localOrder : editingOrder;

  // Load subtype choices for the active form and reuse them if the file is reopened.
  const { data: subOrderOptions = emptyOptions } = useQuery({
    ...lookupQueryOptions,
    queryKey: ["data-form", "suborders", formId],
    queryFn: () => getSubOrders(formId),
    enabled: Boolean(formId),
  });

  // The catalog-backed editor already has its fields in the form definition.
  const { data: legacyDefinition } = useQuery({
    ...lookupQueryOptions,
    // Scope legacy Add Record fields to the form ID so switching files cannot reuse another form?s fields.
    queryKey: ["data-form", "legacy-fields", formId],
    queryFn: () => getFormFields(formId),
    // Catalog-backed forms already receive their fields with the definition.
    enabled: Boolean(formId) && !formAdapter?.mapGroups,
  });
  const legacySchema = legacyDefinition?.fields ?? emptyOptions;
  // Bind the catalog fields to the form adapter?s dropdowns and lookup handlers.
  const { groups: catalogGroups, dutyOptionsQuery } = useOrderFormAdapterFields({
    adapter: formAdapter, header, showRecordForm, dataFormFields, masterOptions,
    subOrderOptions, setModal, setNotice,
  });
  // Use repeatable catalog fields in Add Record. Other forms keep their legacy field list.
  const schema = catalogGroups
    ? catalogGroups.filter(group => group.component === "RepeatableSection").flatMap(group => group.fields)
    : legacySchema;

  const [recordDraft, setRecordDraft] = useState({});
  const [draftRevision, setDraftRevision] = useState(0);
  const draftRef = useRef({});


  const educationType = recordDraft.education_type ?? "";
  const examCode = recordDraft.particular_of_exam_passed ?? "";
  // Only schemas with Education controls need these dependent option lists.
  const hasEducationFields = legacySchema.some(field => field.name === "education_type");
  const { data: educationTypeOptions = emptyOptions } = useQuery({
    ...lookupQueryOptions,
    // Reuse the common Education Type list across Education orders.
    queryKey: ["data-form", "education-types"],
    queryFn: getEducationTypes,
    enabled: hasEducationFields,
  });
  const { data: examOptions = emptyOptions } = useQuery({
    ...lookupQueryOptions,
    // Each Education Type has its own exam list. The request waits for a selected type.
    queryKey: ["data-form", "education-exams", educationType],
    queryFn: () => getEducationExams(educationType),
    enabled: hasEducationFields && Boolean(educationType),
  });
  const { data: subjectOptions = emptyOptions } = useQuery({
    ...lookupQueryOptions,
    // Each exam has its own subject list. Changing exams switches to a different cache entry.
    queryKey: ["data-form", "education-subjects", examCode],
    queryFn: () => getEducationSubjects(examCode),
    enabled: hasEducationFields && Boolean(examCode),
  });

const passingYearOptions = useMemo(() => getPassingYears(), []);



  // Keep a current draft snapshot for change handlers and state for rendering.
  const setDraft = (next) => {
    draftRef.current = next;
    setRecordDraft(next);
  };



  // Changing the Education type clears its exam and subjects. Changing only the exam clears its subjects.
  const onRecordChange = (values) => {
    const prev = draftRef.current;
    const eduChanged = values.education_type !== undefined && values.education_type !== prev.education_type;
    const examChanged = values.particular_of_exam_passed !== undefined && values.particular_of_exam_passed !== prev.particular_of_exam_passed;

    const next = { ...prev, ...values };
    if (eduChanged) next.particular_of_exam_passed = "";
    if (eduChanged || examChanged) DEPENDENT_SUBJECTS.forEach((k) => { next[k] = ""; });

    setDraft(next);
    if (eduChanged || examChanged) setDraftRevision((n) => n + 1);
  };

  // Open Add Record with empty schema values and remount the form.
  const startNewRecord = () => {
    setRecordToEdit(null);
    setDraft({ ...emptyValues });
    setRecordRevision((n) => n + 1);
    setDraftRevision((n) => n + 1);
    setShowRecordForm(true);
    setNotice("");
  };

  // Overlay the selected row on the schema defaults so older rows can still be opened.
  const startEditRecord = (row) => {
    setRecordToEdit(row);
    setDraft({ ...emptyValues, ...row.values });
    setRecordRevision((n) => n + 1);
    setDraftRevision((n) => n + 1);
    setShowRecordForm(true);
    setNotice("");
  };


const EDUCATION_EXAM_FIELD = "particular_of_exam_passed";

// Convert the legacy schema into Add Record controls, with dependent selects for Education.
const legacyRecordFields = useMemo(
  () =>
    schema.map((f) => {
      const base = { name: f.name, label: f.label, required: f.required, readOnly: f.readOnly };

      if (f.name === "education_type")
        return { ...base, type: "searchable-select", options: educationTypeOptions };
      if (f.name === "passing_year")
        return { ...base, type: "searchable-select", options: passingYearOptions };
      if (f.name === EDUCATION_EXAM_FIELD)
        return { ...base, type: "searchable-select", options: examOptions };
      if (DEPENDENT_SUBJECTS.includes(f.name))
        return { ...base, type: "searchable-select", options: subjectOptions };

      if (f.type !== "dropdown") return base;
      const options = f.options.length ? f.options : masterOptions[f.name] ?? [];
      return { ...base, type: "searchable-select", options };
    }),
  [schema, masterOptions, educationTypeOptions, passingYearOptions, examOptions, subjectOptions]
);


  // Movement UI: pass the personnel fields from the catalog to the existing Add Record editor.
  // Pass the selected fields to the existing shared Add Record editor.
  const recordFields = catalogGroups ? schema : legacyRecordFields;

  const emptyValues = Object.fromEntries(schema.map((field) => [field.name, ""]));


  // When the file or edited order changes, restore its header and clear the previous row editor.
  useEffect(() => {
    setHeader(buildInitialHeader());
    setLocalOrder(editingOrder);
    ++personnelRequest.current;
    if (formAdapter?.clearDependentRowsOnReset) setDependentRows([]);
    setShowRecordForm(false);
    setRecordToEdit(null);
    setHeaderRevision(n => n + 1);
    setNotice("");
  }, [editingOrder?.id, file?.id]);

  // A saved order already has a selected Force No.; restore its API records on Edit.
  useEffect(() => {
    const forceNo = String(editingOrder?.header?.forceNo ?? "");
    const empSeqNo = String(editingOrder?.header?.empSeqNo ?? "");
    if (!forceNo || !empSeqNo || !dataFormId) return;
    if (forceNo === dependentForceNo) return;

    const request = ++personnelRequest.current;
    setLoading(true);
    getDependentRecords({ formId: dataFormId, empSeqNo })
      .then(rows => {
        if (request === personnelRequest.current) {
          setDependentRows(rows);
          setDependentForceNo(forceNo);
        }
      })
      .catch(error => {
        if (request === personnelRequest.current)
          setNotice(error instanceof Error ? error.message : "Unable to restore dependent records.");
      })
      .finally(() => {
        if (request === personnelRequest.current) setLoading(false);
      });
  }, [editingOrder?.id, editingOrder?.header?.forceNo, dataFormId]);

// Bind the Fields from api response
const fields = useMemo(
  () =>
    apiFieldList
      .filter((f) => headerKeyMap[f.fieldId])
      .map((f) => {
        const isLinkOrder = f.fieldId === "linkOrder";
        const isNewOrder = header.subOrderType === "N";
        const isAmendmentOrCancellation = ["A", "C"].includes(header.subOrderType);
        const base = {
          name: headerKeyMap[f.fieldId],
          label: f.label,
          required: isLinkOrder ? isAmendmentOrCancellation : f.required,
          disabled: isLinkOrder ? isNewOrder : f.disabled,
        };
        switch (f.component) {
          case "Select": {
            const options =
              f.props?.options ??
              (f.fieldId === "subOrderType"
                ? subOrderOptions
                : masterOptions[f.props?.optionsSource] ?? []);

            return { ...base, type: "searchable-select", options };
          }

          case "TextArea":
            return {
              ...base,
              type: "textarea",
              minRows: f.props?.minRows ?? 2
            };

          case "OrderLookup":
            return {
              ...base,
              placeholder: "Search Link Order",
              action: {
                label: "Search Orders",
                onClick: () => {
                  setModal("orders");
                  setNotice("");
                }
              },
            };

          case "PersonnelLookup":
            return {
              ...base,
              placeholder: "Search Personnel",
              action: {
                label: "Search Personnel",
                onClick: () => {
                  setModal("personnel");
                  setNotice("");
                }
              },
            };

          default:
            return {
              ...base,
              placeholder: "Auto-filled from Force No."
            };
        }
      }),
  [apiFieldList, masterOptions, subOrderOptions, header.subOrderType]
);

  // Populate the existing shared header and record editor from the Movement catalog.
  const headerFields = catalogGroups
    ? catalogGroups.filter(group => group.component === "FormSection").flatMap(group => group.fields)
    : fields;
  const headerClassName = catalogGroups?.find(group => group.component === "FormSection")?.className
    ?? "order-details-form order-header-form";

  // Restore saved rows for the selected Force No. and support older drafts that store a single values object.
  const localRecords = activeOrder?.header?.forceNo && activeOrder.header.forceNo !== header.forceNo ? [] :
    (activeOrder?.records ?? (activeOrder?.values && Object.keys(activeOrder.values).length ? [{ id: activeOrder.id, values: activeOrder.values, source: "local" }] : []));
  const selectedForce = String(header.forceNo ?? "");
  
 const allRecords = useMemo(
  () => dependentRows.map(row => ({ id: `${row.id}`, values: row, source: "api" })),
  [dependentRows]
);
  const dependentColumns = useMemo(
    () => (dependentRows.length
      ? Object.keys(dependentRows[0])
          .filter(key => key !== "ID")
          .map(key => ({
            header: key,
            fieldId: key.toLowerCase(),
            legacyKey: key,
          }))
      : []),
    [dependentRows]
  );

  // Send preview text to the parent File View when it changes.
  useEffect(() => { onPreviewChange?.(previewText); }, [onPreviewChange, previewText]);

  // The shared dialog calls an injected adapter. AMO needs the signed Reporting order lookup.
  const searchOrders = async (values) => {
    if (!formAdapter) alert("ORDER API");
    const api = getOrderDetailsApi();
    if (!api) {
      setNotice("Order search API is not configured. Connect configureOrderDetailsApi first.");
      setOrderResults([]);
      return;
    }
    setLoading(true);
    setNotice("");
    try {
      setOrderResults(await api.searchOrders({ orderNumber: String(values.orderNumber ?? ""), linkOrder: String(values.linkOrder ?? "") }));
    }
    catch (e) {
      setNotice(e instanceof Error ? e.message : "Order search failed.");
      setOrderResults([]);
    }
    finally {
      setLoading(false);
    }
  };
  // The generic picker requests the first page. Reporting and AMO have dedicated eligibility lookups.
  const searchPersonnel = useCallback(async (values) => {
  setLoading(true);
  setNotice("");
  try {
    const payload = {
      formId: dataFormId,
      forceNo: String(values.forceNo ?? ""),
      name: String(values.name ?? ""),
      rankCode: String(values.rankCode ?? ""),
      unitCode: String(values.unitCode ?? ""),
      sameUnit: String(values.sameUnit ?? "false"),
      start: 0,
      length: 10,
      draw: 1,
    };
    const result = await searchPersonnelApi(payload);
    console.log("result", result);
    setPeople(result);
  } catch (error) {
    setPeople([]);
    setNotice(error instanceof Error ? error.message : "Personnel search failed.");
  } finally {
    setLoading(false);
  }
}, [dataFormId]);

  const selectPerson = useCallback(async(person)=>
  {
    // Movement fills the open personnel draft, leaving the shared journey in the header.
    if (formAdapter?.personnelDraft) {
      const next = { ...draftRef.current, ...formAdapter.personnelDraft(person) };
      draftRef.current = next;
      setRecordDraft(next);
      setDraftRevision(n => n + 1);
      setModal(null);
      setNotice("");
      return;
    }
    setHeader(current => ({ ...current, forceNo: person.irlaNo, empSeqNo: String(person.empSeqNo ?? ""), rank: person.rankDesc, unit: person.unitDesc, name: person.name }));
    setHeaderRevision(n => n + 1);
    setModal(null);
    setDependentRows([]);
    setNotice("");
    if (!dataFormId)
      return;
    setLoading(true);
  try {
    const payload = {formId: dataFormId,empSeqNo: String(person.empSeqNo ?? ""),};
    const rows = await getDependentRecords(payload);
    setDependentRows(rows);
setDependentForceNo(String(person.irlaNo ?? ""));
  } catch (error) {
    setPeople([]);
    setNotice(error instanceof Error ? error.message : "Dependent request failed.");
  } finally {
    setLoading(false);
  }
  },[dataFormId, formAdapter]);

  // Open or close the inline editor. A form without a record schema can still show Order Details.
  const openNewRecord = () => {
  if (!schema.length) {
    setNotice(`Add Record schema for ${file?.subCategory ?? "this category"} is not configured yet. Default Order Details can still be filled.`);
    return;
  }
  if (showRecordForm && !recordToEdit) {
    setShowRecordForm(false);
    return;
  }
  startNewRecord();
};
const validateHeader = () => {
  const requiredHeader = [
    ["subOrderType", "Sub Order Type"],
    ["subject", "Subject"],
    ["forceNo", "Force No."],
    ["rank", "Rank"],
    ["unit", "Unit"],
    ["name", "Name"]
  ];
  const missing = requiredHeader.find(
    ([key]) => !String(header[key] ?? "").trim()
  );
  if (missing) {
    setNotice(`Please complete ${missing[1]} in Order Details.`);
    return false;
  }
  // Link Order mandatory only for Amendment and Cancellation
  if (
    ["A", "C"].includes(header.subOrderType) &&
    !String(header.linkOrderNo ?? "").trim()
  ) {
    setNotice("Link Order No. is required for Amendment and Cancellation.");
    return false;
  }
  return true;
};

  // Save the draft to browser storage for Prepared List. Server DFA and detail saves are integration points.
  const persistOrder = (records, successMessage) => {
    if (!file)
      return false;
    const now = new Date().toISOString();
    const next = activeOrder ? {
      ...activeOrder, formId, header: { ...header }, records,
      values: records[0]?.values ?? {}, subject: header.subject, updatedOn: now
    } : {
      id: newRecordId(), fileId: file.id, formId,
      orderNo: `Draft-${orders.length + 1}-${file.fileNo}`,
      subject: header.subject, status: "Draft", approvedBy: "—", updatedOn: now,
      header: { ...header }, records, values: records[0]?.values ?? {}
    };
    if (!onSave(next)) {
      setNotice("Could not save Order Details. Please retry.");
      return false;
    }
    setLocalOrder(next);
    setNotice(successMessage);
    return true;
  };

  // Save the current header together with any existing local records.
  const saveHeader = () => {
    if (!validateHeader())
      return;
    // Saving an unmapped category stores only the verified common header.
    persistOrder(localRecords, "Order Details saved. You can find it in Prepared List.");
  };

  // Check schema-required values first, then apply the record validation below.
  const validateSchemaValues = (values) => {
  if (!schema.length)
    return null;
  for (const field of schema) {
    if (!field.required)
      continue;
    const value = values[field.name];
    if (value === "" || value === undefined || value === null) {
      setNotice(`${field.label} is required.`);
      return null;
    }
  }

  // This runs Education checks for every form today. Movement needs employee and duty checks
  // and must reject duplicate employee IDs while allowing optional remarks.
  const errors = validateEducationRecord(values, localRecords, recordToEdit?.id);
  if (errors.length) {
    setNotice(errors.join(" "));
    return null;
  }

  return { ...values };
};


  const saveRecord = (values) => {
    if (!file || !formId || !schema.length || !validateHeader())
      return;
    const cleaned = validateSchemaValues(values);
    if (!cleaned)
      return;
    const record = { id: recordToEdit?.id ?? newRecordId(), values: cleaned, source: "local" };
    // Edit replaces one row and Add Record appends one row. Movement can use this same flow
    // with one employee per row and the journey values held on the order.
    const records = recordToEdit
      ? localRecords.map(row => row.id === record.id ? record : row)
      : [...localRecords, record];
    if (!persistOrder(records, recordToEdit ? "Record updated." : "Record added to Order Details."))
      return;
    setShowRecordForm(false);
    setRecordToEdit(null);
  };

  const removeRecord = (record) => {
    if (!activeOrder || record.source !== "local" || !window.confirm("Delete this record?"))
      return;
    const records = localRecords.filter(r => r.id !== record.id);
    const next = { ...activeOrder, records, values: records[0]?.values ?? {}, updatedOn: new Date().toISOString() };
    if (onSave(next))
      setLocalOrder(next);
    else
      setNotice("Could not delete this record. Please retry.");
  };

const recordColumns = useMemo(() => [
  { id: "sl", header: "SL No", render: row => allRecords.findIndex(r => r.id === row.id) + 1 },
  ...dependentColumns.map((col) => ({
    id: col.legacyKey,
    header: col.header,
    searchValue: (row) => String(getRecordValue(row, col) ?? ""),
    render: (row) => display(getRecordValue(row, col)),
  })),
], [allRecords, dependentColumns]);


  if (!file)
    return <div className="order-details-empty">File not found in the generated-file store.</div>;
  if (file.fileType !== "D")
    return <div className="order-details-empty">Order Details applies to Data Form Files.</div>;
  return <div className="order-details-panel" data-component="OrderDetailsPanel">
    <div className="order-details-heading"><div><strong>{t("efile.tab.orderdetails")}</strong><small>{file.subCategory} {activeOrder ? `· ${activeOrder.orderNo}` : ""}</small></div>{editingOrder && <button type="button" onClick={onCancelEdit}>{t("ui.cancel_edit")}</button>}</div>
    {/* The header edits live panel state. Save Order and Add Records invoke separate handlers. */}
    <div className="order-details-section">
      {formAdapter && masterOptionsQuery.isError && (
        <div className="order-details-notice" role="status">{masterOptionsQuery.error.message}</div>
      )}
      {!schema.length && <div className="order-details-notice" role="status">Additional Add Record schema for {file.subCategory} is not confirmed. The default Order Details form remains available; Save Order stores the common header only.</div>}
      <FormController key={`base:${file.id}:${editingOrder?.id ?? "new"}:${headerRevision}`} formId="order-header-form" fields={headerFields} initialValues={{ ...header }} onValuesChange={v => setHeader(old => ({ ...old, ...v, ...(v.subOrderType === "N" ? { linkOrderNo: "", linkedOrderId: "" } : {}) }))} onSubmit={() => { }} hideActions className={headerClassName} />
      <div className="order-details-add">
        <Button type="button" variant="outlined" size="small" disabled={loading || !canSubmit} onClick={saveHeader}>{t("ui.save_order")}</Button>
        <Button type="button" variant="contained" color="success" size="small" onClick={openNewRecord}>{showRecordForm && !recordToEdit ? "− Add Record" : "+ Add Records"}</Button>
      </div>
      {/* The inline Add Record editor uses the same controls for add and edit. */}
      {showRecordForm && schema.length > 0 && <div className="order-inline-record" aria-label={formAdapter?.recordLabel ?? `${file.subCategory} record form`}>
        <div className="order-inline-record-heading"><strong>{recordToEdit ? "Edit Record" : "Add Record"}{file.subCategory ? ` ? ${file.subCategory}` : ""}</strong><button type="button" onClick={() =>
         { setShowRecordForm(false); setRecordToEdit(null); setNotice(""); }} aria-label={t("ui.close_record_form")}>×</button></div>
        {schema.some(f => f.type === "dropdown" && !f.options.length && !masterOptions[f.name]?.length) && <p className="order-details-notice order-record-master-notice">Some dropdown master options are not configured. Connect getFormOptions to enable those fields.</p>}
        {dutyOptionsQuery.isFetching && <p role="status">Loading duty types…</p>}
        {formAdapter?.loadRouteOptions && dutyOptionsQuery.isError && (
          <div className="order-details-notice" role="status">
            {dutyOptionsQuery.error.message}
            <Button size="small" onClick={() => void dutyOptionsQuery.refetch()}>Retry</Button>
          </div>
        )}
        <FormController
          key={`record:${recordRevision}:${draftRevision}:${recordToEdit?.id ?? "new"}`}
          fields={recordFields}
          initialValues={recordDraft}
          onValuesChange={onRecordChange}
          onSubmit={canSubmit ? saveRecord : undefined}
          hideActions={!canSubmit}
          submitLabel={recordToEdit ? "Update Record" : "Add Record"}
          resetLabel="Reset"
          className="order-inline-record-form"
        />
      </div>}
    </div>
    {/* The records table appears after a Force No. is selected and shows both API and local rows. */}
    {selectedForce.trim() !== "" && <>
      <div className="order-details-records-title"><strong>Dependent / {file.subCategory} Records · Force No. {selectedForce}</strong><small>{loading ? "Loading…" : `${allRecords.length} record(s)`}</small></div>
      <DataTableController rows={allRecords} columns={recordColumns} getRowId={row => row.id} enableSearch initialPageSize={10} emptyMessage="No records found for this Force No. Click Add Records to create one." className="order-dependent-table" />
    </>}
    {notice && <div className="order-details-notice" role="status">{notice}</div>}
    {/* Order selection stores the linked number and ID. The preview button uses the result PDF URL. */}
    <Dialog open={modal === "orders"} onClose={() => setModal(null)} fullWidth maxWidth="md"><DialogTitle>{t("efile.modal.searchorders")}</DialogTitle><DialogContent dividers className="order-lookup-dialog"><FormController key="order-search" fields={[{ name: "orderNumber", label: "Order Number" }, { name: "linkOrder", label: "Link Order" }]} initialValues={{ orderNumber: "", linkOrder: "" }} onSubmit={searchOrders} submitLabel="Search" resetLabel="Clear" loading={loading} /><DataTableController rows={orderResults} getRowId={r => r.id} columns={[{ id: "order", header: "Order No.", searchValue: r => r.orderNo, render: r => <button className="order-table-link" type="button" onClick={() => { setHeader(h => ({ ...h, linkOrderNo: r.orderNo, linkedOrderId: r.id })); setHeaderRevision(n => n + 1); setModal(null); }}>{r.orderNo}</button> }, { id: "link", header: "Link Order No.", render: r => r.linkOrderNo }, { id: "preview", header: "Preview", render: r => r.pdfUrl ? <button type="button" onClick={() => setPreviewUrl(r.pdfUrl)}>📄 PDF</button> : "Not available" }]} enableSearch={false} emptyMessage="Search to load orders. Blank search passes both filters empty to the API." />{notice && <p role="status">{notice}</p>}</DialogContent><DialogActions><Button onClick={() => setModal(null)}>{t("ui.close")}</Button></DialogActions></Dialog>
    {/* Personnel selection fills the header and starts the dependent-record request. */}
    <Dialog open={modal === "personnel"} onClose={() => setModal(null)} fullWidth maxWidth="md">
      <DialogTitle>{t("efile.modal.searchpersonnel")}</DialogTitle>
      <DialogContent dividers className="order-lookup-dialog">
        <FormController key="person-search" 
        fields={[{ name: "forceNo", label: "IRLA / Force No" },{ name: "name", label: "Officer Name" },{ name: "rankCode", label: "Officer Rank" },{ name: "unitCode", label: "Unit / Office" },]}
        initialValues={{forceNo: "",name: "",rankCode: "",unitCode: "",}}
        onSubmit={searchPersonnel} 
        submitLabel="Search" resetLabel="Clear" loading={loading} />
        <DataTableController rows={people} getRowId={r => r.irlaNo} 
        columns={[{ id: "forceNo", header: "IRLA / Force No", 
        searchValue: r => r.irlaNo, 
        render: r => <button type="button" className="order-table-link" onClick={() => { void selectPerson(r); }}>{r.irlaNo}</button> }, 
        { id: "name", header: "Name", render: r => r.name }, 
        { id: "rank", header: "Rank", render: r => r.rankDesc }, 
        { id: "unit", header: "Unit / Office", render: r => r.unitDesc }]} 
        enableSearch={false} 
        emptyMessage="Click Search to load personnel. Empty filters request all personnel from the API." />{notice && <p role="status">{notice}</p>}
        </DialogContent><DialogActions>
          <Button onClick={() => setModal(null)}>{t("ui.close")}</Button>
          </DialogActions>
    </Dialog>
    {/* Show the lookup result PDF in a separate dialog and clear its URL on close. */}
    <Dialog open={!!previewUrl} onClose={() => setPreviewUrl("")} fullWidth maxWidth="lg"><DialogTitle>{t("ui.order_pdf_preview")}</DialogTitle><DialogContent dividers>{previewUrl && <iframe title={t("ui.order_pdf")} src={previewUrl} className="order-pdf-preview" />}</DialogContent><DialogActions><Button onClick={() => setPreviewUrl("")}>{t("ui.close")}</Button></DialogActions></Dialog>
  </div>;
}