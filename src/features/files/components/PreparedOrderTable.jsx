import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useMemo } from "react";
import { HINTS } from "../../../constants/messages";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { DATA_FORM_SCHEMAS } from "../config/dataFormSchemas";
import "./OrderDetailsPanel.css";
export default function PreparedOrderTable({ orders, order, onOpen, onEdit }) {
  const { t } = useAppTranslation();
  const fields = useMemo(() => order ? DATA_FORM_SCHEMAS[order.formId] ?? [] : [], [order?.formId]);
  const rows = order ? order.records ?? (Object.keys(order.values).length ? [{ id: order.id, values: order.values, source: "local" }] : []) : [];
  const orderColumns = useMemo(() => [
    { id: "orderNo", header: "Draft Order No.", searchValue: row => row.orderNo, sortValue: row => row.orderNo, render: row => <button className="order-table-link" type="button" onClick={() => onOpen(row)}>{row.orderNo}</button> },
    { id: "subject", header: "Subject", searchValue: row => row.subject, render: row => row.subject },
    { id: "forceNo", header: "Force No.", searchValue: row => row.header?.forceNo ?? "", render: row => row.header?.forceNo || "—" },
    { id: "records", header: "Records", sortValue: row => row.records?.length ?? 0, render: row => row.records?.length ?? (Object.keys(row.values).length ? 1 : 0) },
    { id: "updated", header: "Updated", sortValue: row => row.updatedOn, render: row => new Date(row.updatedOn).toLocaleString() },
    { id: "action", header: "Action", render: row => <button className="order-table-link" type="button" onClick={() => onEdit(row)}>{t("ui.edit")}</button> },
  ], [onOpen, onEdit]);
  const recordColumns = useMemo(() => [
    { id: "sl", header: "SL No.", render: row => rows.findIndex(item => item.id === row.id) + 1 },
    ...fields.filter(field => field.showInleft === "Y").map(field => ({
      id: field.fieldName, header: field.label,
      searchValue: (row) => String(row.values[field.fieldName] ?? ""),
      render: (row) => String(row.values[field.fieldName] ?? "—"),
    })),
  ], [fields, rows]);
  return <div className="order-prepared-list">
    <div className="order-details-records-title"><strong>{t("ui.saved_prepared_orders")}</strong><small>{orders.length} order(s)</small></div>
    <DataTableController rows={orders} columns={orderColumns} getRowId={row => row.id} enableSearch initialPageSize={10} emptyMessage={HINTS.ORDER.PREPARED_ORDERS_EMPTY} />
    {order && <section className="order-prepared-records">
      <div className="order-details-records-title"><strong>Records · {order.orderNo}</strong><small>{rows.length} record(s)</small></div>
      <DataTableController rows={rows} columns={recordColumns} getRowId={row => row.id} enableSearch initialPageSize={10} emptyMessage={HINTS.ORDER.PREPARED_RECORDS_EMPTY} />
    </section>}
  </div>;
}
