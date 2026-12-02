import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import FormController from "../../../components/common/FormController/FormController";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { DATA_FORM_SCHEMAS, emptySchemaValues, resolveConfirmedFormId, schemaToControllerFields } from "../config/dataFormSchemas";
import { newRecordId } from "../store/dataFormStorage";
import { getOrderDetailsApi } from "../store/orderDetailsApi";
import { dataFormPdfHeader } from "../services/dataFormService";
import "./OrderDetailsPanel.css";
import "./OrderDetailsPanelCreative.css";

const blankHeader = (subject) => ({ subOrderType: "", linkOrderNo: "", linkedOrderId: "", subject, forceNo: "", rank: "", unit: "", name: "" });
const educationColumns = ["EXAM_NAME", "SCHOOL_UNIVERSITY_NAME", "PASSING_YEAR", "REMARKS", "EDUCATION_TYPE", "TECH_BASIC", "SUBJECT1", "SUBJECT2", "SUBJECT3", "STATUS", "IN_SERVICE_FLAG"];
const educationFieldMap = { EXAM_NAME: "particular_of_exam_passed", SCHOOL_UNIVERSITY_NAME: "school_university_name", PASSING_YEAR: "passing_year", REMARKS: "remarks", EDUCATION_TYPE: "education_type", TECH_BASIC: "is_tech_basic", SUBJECT1: "subject_1", SUBJECT2: "subject_2", SUBJECT3: "subject_3", STATUS: "status", IN_SERVICE_FLAG: "in_service_flag" };
const display = (v) => v === null || v === undefined || v === "" ? "—" : String(v);

export default function OrderDetailsPanel({ file, orders, editingOrder, onSave, onCancelEdit, onPreviewChange }) {
  const { t } = useAppTranslation();
  const formId = resolveConfirmedFormId(file?.subCategory ?? "", file?.formId);
  const schema = formId ? DATA_FORM_SCHEMAS[formId] : undefined;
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
          setNotice(error instanceof Error ? error.message : ERRORS.ORDER.RESTORE_DEPENDENT_FAILED);
      })
      .finally(() => {
        if (request === personnelRequest.current)
          setLoading(false);
      });
    return () => { ++personnelRequest.current; };
  }, [editingOrder?.id, file?.id, formId]);

  const fields = useMemo(() => [
    { name: "subOrderType", label: "Sub Order Type", type: "searchable-select", required: true, options: ["Ammendment", "Cancellation", "New"].map(v => ({ label: v, value: v })) },
    { name: "linkOrderNo", label: "Link Order No.", required: true, readOnly: true, placeholder: HINTS.ORDER.SEARCH_LINK_ORDER_PLACEHOLDER, action: { label: "Search Orders", onClick: () => { setModal("orders"); setNotice(""); } } },
    { name: "subject", label: "Subject", type: "textarea", required: true, minRows: 2 },
    { name: "forceNo", label: "Force No.", required: true, readOnly: true, placeholder: HINTS.ORDER.SEARCH_PERSONNEL_PLACEHOLDER, action: { label: "Search Personnel", onClick: () => { setModal("personnel"); setNotice(""); } } },
    { name: "rank", label: "Rank", required: true, readOnly: true, placeholder: HINTS.ORDER.AUTO_FILLED_FORCE_PLACEHOLDER },
    { name: "unit", label: "Unit", required: true, readOnly: true, placeholder: HINTS.ORDER.AUTO_FILLED_FORCE_PLACEHOLDER },
    { name: "name", label: "Name", required: true, readOnly: true, placeholder: HINTS.ORDER.AUTO_FILLED_FORCE_PLACEHOLDER }
  ], []);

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
            setNotice(error instanceof Error ? error.message : ERRORS.ORDER.LOAD_MASTER_OPTIONS_FAILED);
        });
    }
    return () => { cancelled = true; };
  }, [formId]);

  const recordFields = useMemo(() => schema ? schemaToControllerFields(schema, masterOptions) : [], [schema, masterOptions]);
  const localRecords = activeOrder?.header?.forceNo && activeOrder.header.forceNo !== header.forceNo ? [] :
    (activeOrder?.records ?? (activeOrder?.values && Object.keys(activeOrder.values).length ? [{ id: activeOrder.id, values: activeOrder.values, source: "local" }] : []));
  const selectedForce = header.forceNo;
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
      setNotice(ERRORS.ORDER.ORDER_SEARCH_API_NOT_CONFIGURED);
      setOrderResults([]);
      return;
    }
    setLoading(true);
    setNotice("");
    try {
      setOrderResults(await api.searchOrders({ orderNumber: String(values.orderNumber ?? ""), linkOrder: String(values.linkOrder ?? "") }));
    }
    catch (e) {
      setNotice(e instanceof Error ? e.message : ERRORS.ORDER.ORDER_SEARCH_FAILED);
      setOrderResults([]);
    }
    finally {
      setLoading(false);
    }
  };

  const searchPersonnel = async (values) => {
    const api = getOrderDetailsApi();
    if (!api) {
      setNotice(ERRORS.ORDER.PERSONNEL_API_NOT_CONFIGURED);
      setPeople([]);
      return;
    }
    setLoading(true);
    setNotice("");
    try {
      setPeople(await api.searchPersonnel({ forceNo: String(values.forceNo ?? ""), officerName: String(values.officerName ?? ""), officerRank: String(values.officerRank ?? ""), unitOffice: String(values.unitOffice ?? "") }));
    }
    catch (e) {
      setNotice(e instanceof Error ? e.message : ERRORS.ORDER.PERSONNEL_SEARCH_FAILED);
      setPeople([]);
    }
    finally {
      setLoading(false);
    }
  };

  const selectPerson = async (person) => {
    if (header.forceNo && header.forceNo !== person.forceNo && localRecords.length &&
      !window.confirm(HINTS.ORDER.CHANGE_FORCE_NO_CONFIRM))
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
        setNotice(e instanceof Error ? e.message : ERRORS.ORDER.LOAD_DEPENDENT_FAILED);
    }
    finally {
      if (request === personnelRequest.current)
        setLoading(false);
    }
  };

  const openNewRecord = () => {
    if (!schema) {
      setNotice(HINTS.ORDER.SCHEMA_NOT_CONFIGURED(file?.subCategory ?? "this category"));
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
      setNotice(ERRORS.ORDER.COMPLETE_FIELD(missing[1]));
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
      setNotice(ERRORS.ORDER.SAVE_RETRY);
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
    persistOrder(localRecords, HINTS.ORDER.SAVED_HEADER_HINT);
  };

  const validateSchemaValues = (values) => {
    if (!schema)
      return null;
    const cleaned = { ...values };
    for (const field of schema) {
      if (field.visibleWhen && String(values[field.visibleWhen.field] ?? "") !== field.visibleWhen.value) {
        cleaned[field.fieldName] = "";
        continue;
      }
      const value = values[field.fieldName];
      if (field.mandatory !== "Y")
        continue; // A/C rules are not specified by the source schema.
      const options = masterOptions[field.fieldName] ?? field.options;
      if (field.fieldType === "dropdown" && !options?.length) {
        setNotice(ERRORS.ORDER.MASTER_OPTIONS_UNAVAILABLE(field.label));
        return null;
      }
      if (value === "" || value === undefined || value === null || value === false) {
        setNotice(ERRORS.COMMON.REQUIRED_FIELD_PERIOD(field.label));
        return null;
      }
    }
    return cleaned;
  };

  const saveRecord = (values) => {
    if (!file || !formId || !schema || !validateHeader())
      return;
    const cleaned = validateSchemaValues(values);
    if (!cleaned)
      return;
    const record = { id: recordToEdit?.id ?? newRecordId(), values: cleaned, source: "local" };
    const records = recordToEdit
      ? localRecords.map(row => row.id === record.id ? record : row)
      : [...localRecords, record];
    if (!persistOrder(records, recordToEdit ? HINTS.ORDER.RECORD_UPDATED : HINTS.ORDER.RECORD_ADDED))
      return;
    setShowRecordForm(false);
    setRecordToEdit(null);
  };

  const removeRecord = (record) => {
    if (!activeOrder || record.source !== "local" || !window.confirm(HINTS.ORDER.DELETE_RECORD_CONFIRM))
      return;
    const records = localRecords.filter(r => r.id !== record.id);
    const next = { ...activeOrder, records, values: records[0]?.values ?? {}, updatedOn: new Date().toISOString() };
    if (onSave(next))
      setLocalOrder(next);
    else
      setNotice(ERRORS.ORDER.DELETE_RECORD_RETRY);
  };

  const recordColumns = useMemo(() => [
    { id: "sl", header: "SL No", render: row => allRecords.findIndex(r => r.id === row.id) + 1 },
    ...(formId === "DTYPE00150" ? educationColumns.map(label => ({ id: label, header: label, searchValue: (row) => String(row.values[educationFieldMap[label]] ?? row.values[label] ?? ""), render: (row) => display(row.values[educationFieldMap[label]] ?? row.values[label]) })) : (schema ?? []).filter(f => f.showInleft === "Y").map(f => ({ id: f.fieldName, header: f.label, searchValue: (row) => String(row.values[f.fieldName] ?? ""), render: (row) => display(row.values[f.fieldName]) }))),
    { id: "action", header: "Action", render: row => row.source === "local" ? <div className="order-table-actions"><button type="button" onClick={() => { setRecordToEdit(row); setRecordRevision(n => n + 1); setShowRecordForm(true); setNotice(""); }}>{t("ui.edit")}</button><button type="button" onClick={() => removeRecord(row)}>{t("efile.btn.delete")}</button></div> : <span>{t("ui.api_record")}</span> }
  ], [allRecords, formId, schema, localRecords, activeOrder]);

  if (!file)
    return <div className="order-details-empty">File not found in the generated-file store.</div>;
  if (file.fileType !== "D")
    return <div className="order-details-empty">Order Details applies to Data Form Files.</div>;
  return <div className="order-details-panel" data-component="OrderDetailsPanel">
    <div className="order-details-heading"><div><strong>{t("efile.tab.orderdetails")}</strong><small>{file.subCategory} · {formId} {activeOrder ? `· ${activeOrder.orderNo}` : ""}</small></div>{editingOrder && <button type="button" onClick={onCancelEdit}>{t("ui.cancel_edit")}</button>}</div>
    <div className="order-details-section">
      {!schema && <div className="order-details-notice" role="status">{HINTS.ORDER.SCHEMA_UNCONFIRMED_NOTICE(file.subCategory)}</div>}
      <FormController key={`base:${file.id}:${editingOrder?.id ?? "new"}:${headerRevision}`} formId="order-header-form" fields={fields} initialValues={{ ...header }} onValuesChange={v => setHeader(old => ({ ...old, ...v }))} onSubmit={() => { }} hideActions className="order-details-form order-header-form" />
      <div className="order-details-add">
        <Button type="button" variant="outlined" size="small" disabled={loading} onClick={saveHeader}>{t("ui.save_order")}</Button>
        <Button type="button" variant="contained" color="success" size="small" disabled={loading || !schema} onClick={openNewRecord}>{showRecordForm && !recordToEdit ? "− Add Record" : "+ Add Records"}</Button>
      </div>
      {showRecordForm && schema && <div className="order-inline-record" aria-label={`${file.subCategory} record form`}>
        <div className="order-inline-record-heading"><strong>{recordToEdit ? `Edit Record · ${file.subCategory}` : `Add Record · ${file.subCategory}`}</strong><button type="button" onClick={() => { setShowRecordForm(false); setRecordToEdit(null); setNotice(""); }} aria-label={t("ui.close_record_form")}>×</button></div>
        {schema.some(f => f.fieldType === "dropdown" && !f.options?.length && !masterOptions[f.fieldName]?.length) && <p className="order-details-notice order-record-master-notice">{HINTS.ORDER.DROPDOWN_MASTER_NOTICE}</p>}
        <FormController key={`record:${recordRevision}:${recordToEdit?.id ?? "new"}`} fields={recordFields} initialValues={{ ...emptySchemaValues(schema), ...recordToEdit?.values }} onSubmit={saveRecord} submitLabel={recordToEdit ? "Update Record" : "Add Record"} resetLabel="Reset" className="order-inline-record-form" />
      </div>}
    </div>
    {selectedForce.trim() !== "" && <>
      <div className="order-details-records-title"><strong>Dependent / {file.subCategory} Records · Force No. {selectedForce}</strong><small>{loading ? "Loading…" : `${allRecords.length} record(s)`}</small></div>
      <DataTableController rows={allRecords} columns={recordColumns} getRowId={row => row.id} enableSearch initialPageSize={10} emptyMessage={HINTS.ORDER.DEPENDENT_EMPTY} className="order-dependent-table" />
    </>}
    {notice && <div className="order-details-notice" role="status">{notice}</div>}
    <Dialog open={modal === "orders"} onClose={() => setModal(null)} fullWidth maxWidth="md"><DialogTitle>{t("efile.modal.searchorders")}</DialogTitle><DialogContent dividers className="order-lookup-dialog"><FormController key="order-search" fields={[{ name: "orderNumber", label: "Order Number" }, { name: "linkOrder", label: "Link Order" }]} initialValues={{ orderNumber: "", linkOrder: "" }} onSubmit={searchOrders} submitLabel="Search" resetLabel="Clear" loading={loading} /><DataTableController rows={orderResults} getRowId={r => r.id} columns={[{ id: "order", header: "Order No.", searchValue: r => r.orderNo, render: r => <button className="order-table-link" type="button" onClick={() => { setHeader(h => ({ ...h, linkOrderNo: r.orderNo, linkedOrderId: r.id })); setHeaderRevision(n => n + 1); setModal(null); }}>{r.orderNo}</button> }, { id: "link", header: "Link Order No.", render: r => r.linkOrderNo }, { id: "preview", header: "Preview", render: r => r.pdfUrl ? <button type="button" onClick={() => setPreviewUrl(r.pdfUrl)}>📄 PDF</button> : "Not available" }]} enableSearch={false} emptyMessage={HINTS.ORDER.SEARCH_ORDERS_EMPTY} />{notice && <p role="status">{notice}</p>}</DialogContent><DialogActions><Button onClick={() => setModal(null)}>{t("ui.close")}</Button></DialogActions></Dialog>
    <Dialog open={modal === "personnel"} onClose={() => setModal(null)} fullWidth maxWidth="md"><DialogTitle>{t("efile.modal.searchpersonnel")}</DialogTitle><DialogContent dividers className="order-lookup-dialog"><FormController key="person-search" fields={[{ name: "forceNo", label: "IRLA / Force No" }, { name: "officerName", label: "Officer Name" }, { name: "officerRank", label: "Officer Rank" }, { name: "unitOffice", label: "Unit / Office" }]} initialValues={{ forceNo: "", officerName: "", officerRank: "", unitOffice: "" }} onSubmit={searchPersonnel} submitLabel="Search" resetLabel="Clear" loading={loading} /><DataTableController rows={people} getRowId={r => r.forceNo} columns={[{ id: "forceNo", header: "IRLA / Force No", searchValue: r => r.forceNo, render: r => <button type="button" className="order-table-link" onClick={() => { void selectPerson(r); }}>{r.forceNo}</button> }, { id: "name", header: "Name", render: r => r.name }, { id: "rank", header: "Rank", render: r => r.rank }, { id: "unit", header: "Unit / Office", render: r => r.unit }]} enableSearch={false} emptyMessage={HINTS.ORDER.SEARCH_PERSONNEL_EMPTY} />{notice && <p role="status">{notice}</p>}</DialogContent><DialogActions><Button onClick={() => setModal(null)}>{t("ui.close")}</Button></DialogActions></Dialog>
    <Dialog open={!!previewUrl} onClose={() => setPreviewUrl("")} fullWidth maxWidth="lg"><DialogTitle>{t("ui.order_pdf_preview")}</DialogTitle><DialogContent dividers>{previewUrl && <iframe title={t("ui.order_pdf")} src={previewUrl} className="order-pdf-preview" />}</DialogContent><DialogActions><Button onClick={() => setPreviewUrl("")}>{t("ui.close")}</Button></DialogActions></Dialog>
  </div>;
}