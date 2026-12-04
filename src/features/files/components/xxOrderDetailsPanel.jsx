import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import FormController from "../../../components/common/FormController/FormController";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { DATA_FORM_SCHEMAS, emptySchemaValues, schemaToControllerFields } from "../config/dataFormSchemas";
import { newRecordId } from "../store/dataFormStorage";
import { getOrderDetailsApi } from "../store/orderDetailsApi";
import { formatOrderPreview } from "../store/orderPreview";
import "./style/OrderDetailsPanel.css";
import "./style/OrderDetailsPanelCreative.css";
const blankHeader = (subject) => ({ subOrderType: "", linkOrderNo: "", linkedOrderId: "", subject, forceNo: "", rank: "", unit: "", name: "" });
const educationColumns = ["EXAM_NAME", "SCHOOL_UNIVERSITY_NAME", "PASSING_YEAR", "REMARKS", "EDUCATION_TYPE", "TECH_BASIC", "SUBJECT1", "SUBJECT2", "SUBJECT3", "STATUS", "IN_SERVICE_FLAG"];
const educationFieldMap = { EXAM_NAME: "particular_of_exam_passed", SCHOOL_UNIVERSITY_NAME: "school_university_name", PASSING_YEAR: "passing_year", REMARKS: "remarks", EDUCATION_TYPE: "education_type", TECH_BASIC: "is_tech_basic", SUBJECT1: "subject_1", SUBJECT2: "subject_2", SUBJECT3: "subject_3", STATUS: "status", IN_SERVICE_FLAG: "in_service_flag" };
const display = (v) => v === null || v === undefined || v === "" ? "—" : String(v);
export default function OrderDetailsPanel({ file, orders, editingOrder, onSave, onCancelEdit, onPreviewChange }) {
  const { t } = useAppTranslation();
  const formId = file?.formId ?? "";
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
  const fields = useMemo(() => [
    { name: "subOrderType", label: "Sub Order Type", type: "searchable-select", required: true, options: ["Ammendment", "Cancellation", "New"].map(v => ({ label: v, value: v })) },
    { name: "linkOrderNo", label: "Link Order No.", required: true, readOnly: true, placeholder: "Search Link Order", action: { label: "Search Orders", onClick: () => { setModal("orders"); setNotice(""); } } },
    { name: "subject", label: "Subject", type: "textarea", required: true, minRows: 2 },
    { name: "forceNo", label: "Force No.", required: true, readOnly: true, placeholder: "Search Personnel", action: { label: "Search Personnel", onClick: () => { setModal("personnel"); setNotice(""); } } },
    { name: "rank", label: "Rank", required: true, readOnly: true, placeholder: "Auto-filled from Force No." },
    { name: "unit", label: "Unit", required: true, readOnly: true, placeholder: "Auto-filled from Force No." },
    { name: "name", label: "Name", required: true, readOnly: true, placeholder: "Auto-filled from Force No." }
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
            setNotice(error instanceof Error ? error.message : "Master options could not be loaded.");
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
  const previewText = useMemo(() => formatOrderPreview(header, [...localRecords, ...dependentRows.map(row => ({ id: `api:${row.id}`, values: row, source: "api" }))], formId, file?.subCategory ?? "Data Form"), [header, localRecords, dependentRows, formId, file?.subCategory]);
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
    if (showRecordForm && !recordToEdit) {
      setShowRecordForm(false);
      return;
    }
    setRecordToEdit(null);
    setRecordRevision(n => n + 1);
    setShowRecordForm(true);
    setNotice("");
  };
  const saveRecord = (values) => {
    if (!file || !formId)
      return;
    const requiredHeader = [
      ["subOrderType", "Sub Order Type"], ["linkOrderNo", "Link Order No."],
      ["subject", "Subject"], ["forceNo", "Force No."], ["rank", "Rank"],
      ["unit", "Unit"], ["name", "Name"]
    ];
    const missing = requiredHeader.find(([key]) => !String(header[key] ?? "").trim());
    if (missing) {
      setNotice(`Please complete ${missing[1]} in Order Details before adding the record.`);
      return;
    }
    const record = { id: recordToEdit?.id ?? newRecordId(), values: { ...values }, source: "local" };
    const now = new Date().toISOString();
    const existing = activeOrder;
    const records = recordToEdit ? localRecords.map(row => row.id === record.id ? record : row) : [...localRecords, record];
    const next = existing ? {
      ...existing, header: { ...header }, records, values: records[0]?.values ?? {}, subject: header.subject, updatedOn: now
    } : {
      id: newRecordId(), fileId: file.id, formId,
      orderNo: `Draft-${orders.length + 1}-${file.fileNo}`,
      subject: header.subject, status: "Draft", approvedBy: "—", updatedOn: now,
      header: { ...header }, records, values: records[0]?.values ?? {}
    };
    if (!onSave(next)) {
      setNotice("Could not persist this record. Please retry.");
      return;
    }
    setLocalOrder(next);
    setShowRecordForm(false);
    setRecordToEdit(null);
    setNotice(recordToEdit ? "Record updated." : "Record added to Order Details.");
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
    ...(formId === "DTYPE00150" ? educationColumns.map(label => ({ id: label, header: label, searchValue: (row) => String(row.values[educationFieldMap[label]] ?? row.values[label] ?? ""), render: (row) => display(row.values[educationFieldMap[label]] ?? row.values[label]) })) : (schema ?? []).filter(f => f.showInleft === "Y").map(f => ({ id: f.fieldName, header: f.label, searchValue: (row) => String(row.values[f.fieldName] ?? ""), render: (row) => display(row.values[f.fieldName]) }))),
    { id: "action", header: "Action", render: row => row.source === "local" ? <div className="order-table-actions"><button type="button" onClick={() => { setRecordToEdit(row); setRecordRevision(n => n + 1); setShowRecordForm(true); setNotice(""); }}>{t("ui.edit")}</button><button type="button" onClick={() => removeRecord(row)}>{t("efile.btn.delete")}</button></div> : <span>{t("ui.api_record")}</span> }
  ], [allRecords, formId, schema, localRecords, activeOrder]);
  if (!file)
    return <div className="order-details-empty">{t("ui.file_not_found_in_the_generated_file_store")}</div>;
  if (file.fileType !== "data-form")
    return <div className="order-details-empty">{t("ui.order_details_applies_to_data_form_files")}</div>;
  if (!schema)
    return <div className="order-details-empty">Schema for {file.subCategory} is not supplied yet. No fields have been invented.</div>;
  return <div className="order-details-panel" data-component="OrderDetailsPanel">
    <div className="order-details-heading"><div><strong>{t("efile.tab.orderdetails")}</strong><small>{file.subCategory} · {formId} {activeOrder ? `· ${activeOrder.orderNo}` : ""}</small></div>{editingOrder && <button type="button" onClick={onCancelEdit}>{t("ui.cancel_edit")}</button>}</div>
    <div className="order-details-section">
      <FormController key={`base:${file.id}:${editingOrder?.id ?? "new"}:${headerRevision}`} formId="order-header-form" fields={fields} initialValues={{ ...header }} onValuesChange={v => setHeader(old => ({ ...old, ...v }))} onSubmit={() => { }} hideActions className="order-details-form order-header-form" />
      <div className="order-details-add"><Button type="button" variant="contained" color="success" size="small" disabled={loading} onClick={openNewRecord}>{showRecordForm && !recordToEdit ? "− Add Record" : "+ Add Records"}</Button></div>
      {showRecordForm && <div className="order-inline-record" aria-label={`${file.subCategory} record form`}>
        <div className="order-inline-record-heading"><strong>{recordToEdit ? `Edit Record · ${file.subCategory}` : `Add Record · ${file.subCategory}`}</strong><button type="button" onClick={() => { setShowRecordForm(false); setRecordToEdit(null); setNotice(""); }} aria-label={t("ui.close_record_form")}>×</button></div>
        <FormController key={`record:${recordRevision}:${recordToEdit?.id ?? "new"}`} fields={recordFields} initialValues={{ ...emptySchemaValues(schema), ...recordToEdit?.values }} onSubmit={saveRecord} submitLabel={recordToEdit ? "Update Record" : "Add Record"} resetLabel="Reset" className="order-inline-record-form" />
        {schema.some(f => f.fieldType === "dropdown" && !f.options?.length && !masterOptions[f.fieldName]?.length) && <p className="order-details-notice">Some dropdown master options are not configured. Connect getFormOptions to enable those fields.</p>}
      </div>}
    </div>
    {selectedForce.trim() !== "" && <>
      <div className="order-details-records-title"><strong>Dependent / {file.subCategory} Records · Force No. {selectedForce}</strong><small>{loading ? "Loading…" : `${allRecords.length} record(s)`}</small></div>
      <DataTableController rows={allRecords} columns={recordColumns} getRowId={row => row.id} enableSearch initialPageSize={10} emptyMessage="No records found for this Force No. Click Add Records to create one." className="order-dependent-table" />
    </>}
    {notice && <div className="order-details-notice" role="status">{notice}</div>}
    <Dialog open={modal === "orders"} onClose={() => setModal(null)} fullWidth maxWidth="md"><DialogTitle>{t("efile.modal.searchorders")}</DialogTitle><DialogContent dividers className="order-lookup-dialog"><FormController key="order-search" fields={[{ name: "orderNumber", label: "Order Number" }, { name: "linkOrder", label: "Link Order" }]} initialValues={{ orderNumber: "", linkOrder: "" }} onSubmit={searchOrders} submitLabel="Search" resetLabel="Clear" loading={loading} /><DataTableController rows={orderResults} getRowId={r => r.id} columns={[{ id: "order", header: "Order No.", searchValue: r => r.orderNo, render: r => <button className="order-table-link" type="button" onClick={() => { setHeader(h => ({ ...h, linkOrderNo: r.orderNo, linkedOrderId: r.id })); setHeaderRevision(n => n + 1); setModal(null); }}>{r.orderNo}</button> }, { id: "link", header: "Link Order No.", render: r => r.linkOrderNo }, { id: "preview", header: "Preview", render: r => r.pdfUrl ? <button type="button" onClick={() => setPreviewUrl(r.pdfUrl)}>📄 PDF</button> : "Not available" }]} enableSearch={false} emptyMessage="Search to load orders. Blank search passes both filters empty to the API." />{notice && <p role="status">{notice}</p>}</DialogContent><DialogActions><Button onClick={() => setModal(null)}>{t("ui.close")}</Button></DialogActions></Dialog>
    <Dialog open={modal === "personnel"} onClose={() => setModal(null)} fullWidth maxWidth="md"><DialogTitle>{t("efile.modal.searchpersonnel")}</DialogTitle><DialogContent dividers className="order-lookup-dialog"><FormController key="person-search" fields={[{ name: "forceNo", label: "IRLA / Force No" }, { name: "officerName", label: "Officer Name" }, { name: "officerRank", label: "Officer Rank" }, { name: "unitOffice", label: "Unit / Office" }]} initialValues={{ forceNo: "", officerName: "", officerRank: "", unitOffice: "" }} onSubmit={searchPersonnel} submitLabel="Search" resetLabel="Clear" loading={loading} /><DataTableController rows={people} getRowId={r => r.forceNo} columns={[{ id: "forceNo", header: "IRLA / Force No", searchValue: r => r.forceNo, render: r => <button type="button" className="order-table-link" onClick={() => { void selectPerson(r); }}>{r.forceNo}</button> }, { id: "name", header: "Name", render: r => r.name }, { id: "rank", header: "Rank", render: r => r.rank }, { id: "unit", header: "Unit / Office", render: r => r.unit }]} enableSearch={false} emptyMessage="Click Search to load personnel. Empty filters request all personnel from the API." />{notice && <p role="status">{notice}</p>}</DialogContent><DialogActions><Button onClick={() => setModal(null)}>{t("ui.close")}</Button></DialogActions></Dialog>
    <Dialog open={!!previewUrl} onClose={() => setPreviewUrl("")} fullWidth maxWidth="lg"><DialogTitle>{t("ui.order_pdf_preview")}</DialogTitle><DialogContent dividers>{previewUrl && <iframe title={t("ui.order_pdf")} src={previewUrl} className="order-pdf-preview" />}</DialogContent><DialogActions><Button onClick={() => setPreviewUrl("")}>{t("ui.close")}</Button></DialogActions></Dialog>
  </div>;
}
