import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import FormController from "../../../components/common/FormController/FormController";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { emptySchemaValues, schemaToControllerFields } from "../config/dataFormSchemas";
import { apiToRecordSchema } from "../config/dataFormSchemaAdapter";
import { newRecordId } from "../store/dataFormStorage";
import { getOrderDetailsApi } from "../store/orderDetailsApi";
import { dataFormPdfHeader } from "../services/dataFormService";
import { useDataFormDetails } from "../hooks/useDataFormDetails";

import "./OrderDetailsPanel.css";
import "./OrderDetailsPanelCreative.css";

const blankHeader = (subject) => ({ subOrderType: "", linkOrderNo: "", linkedOrderId: "", subject, forceNo: "", rank: "", unit: "", name: "" });
const display = (v) => v === null || v === undefined || v === "" ? "—" : String(v);


// Columns for the records table, matching the screenshot.
// Dependent rows from the API use legacy keys (EXAM_NAME...).
// Locally saved records use the API fieldIds.
const RECORD_COLUMNS = [
  { header: "EXAM_NAME", fieldId: "particular_of_exam_passed", legacyKey: "EXAM_NAME" },
  { header: "SCHOOL_UNIVERSITY_NAME", fieldId: "school_university_name", legacyKey: "SCHOOL_UNIVERSITY_NAME" },
  { header: "PASSING_YEAR", fieldId: "passing_year", legacyKey: "PASSING_YEAR" },
  { header: "REMARKS", fieldId: "remarks", legacyKey: "REMARKS" },
  { header: "EDUCATION_TYPE", fieldId: "education_type", legacyKey: "EDUCATION_TYPE" },
  { header: "TECH_BASIC", fieldId: "is_tech_basic", legacyKey: "TECH_BASIC" },
  { header: "SUBJECT1", fieldId: "subject_1", legacyKey: "SUBJECT1" },
  { header: "SUBJECT2", fieldId: "subject_2", legacyKey: "SUBJECT2" },
  { header: "SUBJECT3", fieldId: "subject_3", legacyKey: "SUBJECT3" },
  { header: "STATUS", fieldId: "status", legacyKey: "STATUS" },
  { header: "IN_SERVICE_FLAG", fieldId: "in_service_flag", legacyKey: "IN_SERVICE_FLAG" },
];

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
const subOrderTypeOptions = ["New", "Ammendment", "Cancellation"].map((v) => ({ label: v, value: v }));

export default function OrderDetailsPanel({ file, dataFormId, orders, editingOrder, onSave, onCancelEdit, onPreviewChange }) {
  const { t } = useAppTranslation();
  const formId = dataFormId;

  // Form definition from the API (called once)
  const { dataFormFields } = useDataFormDetails({
    orderType: dataFormId,
    orderSubType: "F",
    pdfType: "N",
  });

  // Record schema derived from the API's RepeatableSection
  const schema = useMemo(() => apiToRecordSchema(dataFormFields), [dataFormFields]);

  // Flatten sections into one list of fields
  const apiFieldList = useMemo(
    () => (dataFormFields ?? []).flatMap((section) => section.children ?? []),
    [dataFormFields]
  );

  const [header, setHeader] = useState(() => ({ ...blankHeader(file?.subject ?? ""), ...editingOrder?.header }));
  const [headerRevision, setHeaderRevision] = useState(0);
  const [modal, setModal] = useState(null);
  const [orderResults, setOrderResults] = useState([]);
  const [people, setPeople] = useState([]);
  const [masterOptions, setMasterOptions] = useState({});
  const personnelRequest = useRef(0);
  useEffect(() => () => { ++personnelRequest.current; }, []);
  const [dependentRows, setDependentRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [recordToEdit, setRecordToEdit] = useState(null);
  const [recordRevision, setRecordRevision] = useState(0);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [localOrder, setLocalOrder] = useState(editingOrder);
  const [previewText, setPreviewText] = useState("");
  const activeOrder = localOrder?.id === editingOrder?.id ? localOrder : editingOrder;

  useEffect(() => {
    setHeader({ ...blankHeader(file?.subject ?? ""), ...editingOrder?.header });
    setLocalOrder(editingOrder);
    ++personnelRequest.current;
    setDependentRows([]);
    setShowRecordForm(false);
    setRecordToEdit(null);
    setHeaderRevision(n => n + 1);
    setNotice("");
  }, [editingOrder?.id, file?.id]);

  // A saved order already has a selected Force No.; restore its API records on Edit.
  useEffect(() => {
    const forceNo = editingOrder?.header?.forceNo;
    const api = getOrderDetailsApi();
    if (!forceNo || !formId || !api)
      return;
    const request = ++personnelRequest.current;
    setLoading(true);
    void api.getDependentRecords(forceNo, formId)
      .then(rows => {
        if (request === personnelRequest.current)
          setDependentRows(rows);
      })
      .catch(error => {
        if (request === personnelRequest.current)
          setNotice(error instanceof Error ? error.message : "Unable to restore dependent records.");
      })
      .finally(() => {
        if (request === personnelRequest.current)
          setLoading(false);
      });
    return () => { ++personnelRequest.current; };
  }, [editingOrder?.id, file?.id, formId]);

  // Header form fields built from the API
  const fields = useMemo(
    () =>
      apiFieldList
        .filter((f) => headerKeyMap[f.fieldId])
        .map((f) => {
          const base = {
            name: headerKeyMap[f.fieldId],
            label: f.label,
            required: f.required,
            readOnly: f.readOnly,
          };

          switch (f.component) {
            case "Select": {
              const options =
                f.props?.options ??
                (f.fieldId === "subOrderType"
                  ? subOrderTypeOptions
                  : masterOptions[f.props?.optionsSource] ?? []);
              return { ...base, type: "searchable-select", options };
            }
            case "TextArea":
              return { ...base, type: "textarea", minRows: f.props?.minRows ?? 2 };
            case "OrderLookup":
              return {
                ...base,
                placeholder: "Search Link Order",
                action: { label: "Search Orders", onClick: () => { setModal("orders"); setNotice(""); } },
              };
            case "PersonnelLookup":
              return {
                ...base,
                placeholder: "Search Personnel",
                action: { label: "Search Personnel", onClick: () => { setModal("personnel"); setNotice(""); } },
              };
            default:
              return { ...base, placeholder: "Auto-filled from Force No." };
          }
        }),
    [apiFieldList, masterOptions]
  );

  useEffect(() => {
    let cancelled = false;
    setMasterOptions({});
    const api = getOrderDetailsApi();
    if (formId && api?.getFormOptions) {
      void api.getFormOptions(formId).then(options => {
        if (!cancelled)
          setMasterOptions(options);
      })
        .catch(error => {
          if (!cancelled)
            setNotice(error instanceof Error ? error.message : "Master options could not be loaded.");
        });
    }
    return () => { cancelled = true; };
  }, [formId]);

  const recordFields = useMemo(() => schema ? schemaToControllerFields(schema, masterOptions) : [], [schema, masterOptions]);
  const localRecords = activeOrder?.header?.forceNo && activeOrder.header.forceNo !== header.forceNo ? [] :
    (activeOrder?.records ?? (activeOrder?.values && Object.keys(activeOrder.values).length ? [{ id: activeOrder.id, values: activeOrder.values, source: "local" }] : []));
  const selectedForce = String(header.forceNo ?? "");
  const allRecords = useMemo(() => [
    ...dependentRows.map(row => ({ id: `api:${row.id}`, values: row, source: "api" })),
    ...localRecords.filter(row => !dependentRows.some(api => String(api.id) === String(row.id)))
  ], [dependentRows, localRecords]);

  // Preview comes from the server, fetched once.
  useEffect(() => {
    let cancelled = false;
    dataFormPdfHeader({ orderType: "DTYPE00150", orderSubType: "F", pdfType: "N" })
      .then((data) => {
        if (!cancelled) setPreviewText(data?.headerDesc ?? "");
      })
      .catch((error) => {
        console.error("Data form PDF request failed:", error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => { onPreviewChange?.(previewText); }, [onPreviewChange, previewText]);

  const searchOrders = async (values) => {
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

  const searchPersonnel = async (values) => {
    const api = getOrderDetailsApi();
    if (!api) {
      setNotice("Personnel API is not configured. Connect configureOrderDetailsApi first.");
      setPeople([]);
      return;
    }
    setLoading(true);
    setNotice("");
    try {
      setPeople(await api.searchPersonnel({ forceNo: String(values.forceNo ?? ""), officerName: String(values.officerName ?? ""), officerRank: String(values.officerRank ?? ""), unitOffice: String(values.unitOffice ?? "") }));
    }
    catch (e) {
      setNotice(e instanceof Error ? e.message : "Personnel search failed.");
      setPeople([]);
    }
    finally {
      setLoading(false);
    }
  };

  const selectPerson = async (person) => {
    if (header.forceNo && header.forceNo !== person.forceNo && localRecords.length &&
      !window.confirm("Changing Force No. will separate the current saved records from this selection. Continue?"))
      return;
    const request = ++personnelRequest.current;
    setHeader(current => ({ ...current, forceNo: person.forceNo, rank: person.rank, unit: person.unit, name: person.name }));
    setHeaderRevision(n => n + 1);
    setModal(null);
    setDependentRows([]);
    setNotice("");
    const api = getOrderDetailsApi();
    if (!api || !formId)
      return;
    setLoading(true);
    try {
      const rows = await api.getDependentRecords(person.forceNo, formId);
      if (request === personnelRequest.current)
        setDependentRows(rows);
    }
    catch (e) {
      if (request === personnelRequest.current)
        setNotice(e instanceof Error ? e.message : "Unable to load dependent records.");
    }
    finally {
      if (request === personnelRequest.current)
        setLoading(false);
    }
  };

  const openNewRecord = () => {
    if (!schema.length) {
      setNotice(`Add Record schema for ${file?.subCategory ?? "this category"} is not configured yet. Default Order Details can still be filled.`);
      return;
    }
    if (showRecordForm && !recordToEdit) {
      setShowRecordForm(false);
      return;
    }
    setRecordToEdit(null);
    setRecordRevision(n => n + 1);
    setShowRecordForm(true);
    setNotice("");
  };

  const validateHeader = () => {
    const requiredHeader = [
      ["subOrderType", "Sub Order Type"], ["linkOrderNo", "Link Order No."],
      ["subject", "Subject"], ["forceNo", "Force No."], ["rank", "Rank"],
      ["unit", "Unit"], ["name", "Name"]
    ];
    const missing = requiredHeader.find(([key]) => !String(header[key] ?? "").trim());
    if (missing) {
      setNotice(`Please complete ${missing[1]} in Order Details.`);
      return false;
    }
    return true;
  };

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

  const saveHeader = () => {
    if (!validateHeader())
      return;
    // Saving an unmapped category stores only the verified common header.
    persistOrder(localRecords, "Order Details saved. You can find it in Prepared List.");
  };

  const validateSchemaValues = (values) => {
    if (!schema.length)
      return null;
    const cleaned = { ...values };
    for (const field of schema) {
      if (field.visibleWhen && String(values[field.visibleWhen.field] ?? "") !== field.visibleWhen.value) {
        cleaned[field.fieldName] = "";
        continue;
      }
      const value = values[field.fieldName];
      if (field.mandatory !== "Y")
        continue;
      const options = masterOptions[field.optionsSource ?? field.fieldName] ?? field.options;
      if (field.fieldType === "dropdown" && !options?.length) {
        setNotice(`${field.label}: master options are unavailable. Connect getFormOptions before saving.`);
        return null;
      }
      if (value === "" || value === undefined || value === null || value === false) {
        setNotice(`${field.label} is required.`);
        return null;
      }
    }
    return cleaned;
  };

  const saveRecord = (values) => {
    if (!file || !formId || !schema.length || !validateHeader())
      return;
    const cleaned = validateSchemaValues(values);
    if (!cleaned)
      return;
    const record = { id: recordToEdit?.id ?? newRecordId(), values: cleaned, source: "local" };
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

  // Record table columns come from the API (fields marked showInLeft)
const recordColumns = useMemo(() => [
  { id: "sl", header: "SL No", render: row => allRecords.findIndex(r => r.id === row.id) + 1 },
  ...RECORD_COLUMNS.map((col) => ({
    id: col.legacyKey,
    header: col.header,
    searchValue: (row) => String(getRecordValue(row, col) ?? ""),
    render: (row) => display(getRecordValue(row, col)),
  })),
  { id: "action", header: "Action", render: row => row.source === "local" ? <div className="order-table-actions"><button type="button" onClick={() => { setRecordToEdit(row); setRecordRevision(n => n + 1); setShowRecordForm(true); setNotice(""); }}>{t("ui.edit")}</button><button type="button" onClick={() => removeRecord(row)}>{t("efile.btn.delete")}</button></div> : <span>{t("ui.api_record")}</span> }
], [allRecords, activeOrder, localRecords]);


  if (!file)
    return <div className="order-details-empty">File not found in the generated-file store.</div>;
  if (file.fileType !== "D")
    return <div className="order-details-empty">Order Details applies to Data Form Files.</div>;
  return <div className="order-details-panel" data-component="OrderDetailsPanel">
    <div className="order-details-heading"><div><strong>{t("efile.tab.orderdetails")}</strong><small>{file.subCategory} · {formId} {activeOrder ? `· ${activeOrder.orderNo}` : ""}</small></div>{editingOrder && <button type="button" onClick={onCancelEdit}>{t("ui.cancel_edit")}</button>}</div>
    <div className="order-details-section">
      {!schema.length && <div className="order-details-notice" role="status">Additional Add Record schema for {file.subCategory} is not confirmed. The default Order Details form remains available; Save Order stores the common header only.</div>}
      <FormController key={`base:${file.id}:${editingOrder?.id ?? "new"}:${headerRevision}`} formId="order-header-form" fields={fields} initialValues={{ ...header }} onValuesChange={v => setHeader(old => ({ ...old, ...v }))} onSubmit={() => { }} hideActions className="order-details-form order-header-form" />
      <div className="order-details-add">
        <Button type="button" variant="outlined" size="small" disabled={loading} onClick={saveHeader}>{t("ui.save_order")}</Button>
        <Button type="button" variant="contained" color="success" size="small" onClick={openNewRecord}>{showRecordForm && !recordToEdit ? "− Add Record" : "+ Add Records"}</Button>
      </div>
      {showRecordForm && schema.length > 0 && <div className="order-inline-record" aria-label={`${file.subCategory} record form`}>
        <div className="order-inline-record-heading"><strong>{recordToEdit ? `Edit Record · ${file.subCategory}` : `Add Record · ${file.subCategory}`}</strong><button type="button" onClick={() => { setShowRecordForm(false); setRecordToEdit(null); setNotice(""); }} aria-label={t("ui.close_record_form")}>×</button></div>
        {schema.some(f => f.fieldType === "dropdown" && !f.options?.length && !masterOptions[f.optionsSource ?? f.fieldName]?.length) && <p className="order-details-notice order-record-master-notice">Some dropdown master options are not configured. Connect getFormOptions to enable those fields.</p>}
        <FormController key={`record:${recordRevision}:${recordToEdit?.id ?? "new"}`} fields={recordFields} initialValues={{ ...emptySchemaValues(schema), ...recordToEdit?.values }} onSubmit={saveRecord} submitLabel={recordToEdit ? "Update Record" : "Add Record"} resetLabel="Reset" className="order-inline-record-form" />
      </div>}
    </div>
    {selectedForce.trim() !== "" && <>
      <div className="order-details-records-title"><strong>Dependent / {file.subCategory} Records · Force No. {selectedForce}</strong><small>{loading ? "Loading…" : `${allRecords.length} record(s)`}</small></div>
      <DataTableController rows={allRecords} columns={recordColumns} getRowId={row => row.id} enableSearch initialPageSize={10} emptyMessage="No records found for this Force No. Click Add Records to create one." className="order-dependent-table" />
    </>}
    {notice && <div className="order-details-notice" role="status">{notice}</div>}
    <Dialog open={modal === "orders"} onClose={() => setModal(null)} fullWidth maxWidth="md"><DialogTitle>{t("efile.modal.searchorders")}</DialogTitle><DialogContent dividers className="order-lookup-dialog"><FormController key="order-search" fields={[{ name: "orderNumber", label: "Order Number" }, { name: "linkOrder", label: "Link Order" }]} initialValues={{ orderNumber: "", linkOrder: "" }} onSubmit={searchOrders} submitLabel="Search" resetLabel="Clear" loading={loading} /><DataTableController rows={orderResults} getRowId={r => r.id} columns={[{ id: "order", header: "Order No.", searchValue: r => r.orderNo, render: r => <button className="order-table-link" type="button" onClick={() => { setHeader(h => ({ ...h, linkOrderNo: r.orderNo, linkedOrderId: r.id })); setHeaderRevision(n => n + 1); setModal(null); }}>{r.orderNo}</button> }, { id: "link", header: "Link Order No.", render: r => r.linkOrderNo }, { id: "preview", header: "Preview", render: r => r.pdfUrl ? <button type="button" onClick={() => setPreviewUrl(r.pdfUrl)}>📄 PDF</button> : "Not available" }]} enableSearch={false} emptyMessage="Search to load orders. Blank search passes both filters empty to the API." />{notice && <p role="status">{notice}</p>}</DialogContent><DialogActions><Button onClick={() => setModal(null)}>{t("ui.close")}</Button></DialogActions></Dialog>
    <Dialog open={modal === "personnel"} onClose={() => setModal(null)} fullWidth maxWidth="md">
      <DialogTitle>{t("efile.modal.searchpersonnel")}</DialogTitle>
      <DialogContent dividers className="order-lookup-dialog">
        <FormController key="person-search" 
        fields={[{ name: "forceNo", label: "IRLA / Force No" }, { name: "officerName", label: "Officer Name" }, { name: "officerRank", label: "Officer Rank" }, { name: "unitOffice", label: "Unit / Office" }]} 
        initialValues={{ forceNo: "", officerName: "", officerRank: "", unitOffice: "" }} 
        onSubmit={searchPersonnel} 
        submitLabel="Search" resetLabel="Clear" loading={loading} />
        <DataTableController rows={people} getRowId={r => r.forceNo} 
        columns={[{ id: "forceNo", header: "IRLA / Force No", 
        searchValue: r => r.forceNo, 
        render: r => <button type="button" className="order-table-link" onClick={() => { void selectPerson(r); }}>{r.forceNo}</button> }, 
        { id: "name", header: "Name", render: r => r.name }, 
        { id: "rank", header: "Rank", render: r => r.rank }, 
        { id: "unit", header: "Unit / Office", render: r => r.unit }]} 
        enableSearch={false} 
        emptyMessage="Click Search to load personnel. Empty filters request all personnel from the API." />{notice && <p role="status">{notice}</p>}
        </DialogContent><DialogActions>
          <Button onClick={() => setModal(null)}>{t("ui.close")}</Button>
          </DialogActions>
    </Dialog>
    <Dialog open={!!previewUrl} onClose={() => setPreviewUrl("")} fullWidth maxWidth="lg"><DialogTitle>{t("ui.order_pdf_preview")}</DialogTitle><DialogContent dividers>{previewUrl && <iframe title={t("ui.order_pdf")} src={previewUrl} className="order-pdf-preview" />}</DialogContent><DialogActions><Button onClick={() => setPreviewUrl("")}>{t("ui.close")}</Button></DialogActions></Dialog>
  </div>;
}