import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useMemo } from "react";
import { HINTS } from "../../../constants/messages";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import "./style/OrderDetailsPanel.css";
export default function DataFormOrdersTable({ rows, onOpen, onEdit, onDelete }) {
  const { t } = useAppTranslation();
  const columns = useMemo(() => [
    { id: "orderNo", header: "Draft Order No.", sortValue: r => r.orderNo, searchValue: r => r.orderNo, render: r => <button type="button" className="order-table-link" onClick={() => onOpen(r)}>{r.orderNo}</button> },
    { id: "subject", header: "Subject", sortValue: r => r.subject, searchValue: r => r.subject, render: r => r.subject },
    { id: "status", header: "Status", sortValue: r => r.status, searchValue: r => r.status, render: r => <span className="order-status">{r.status}</span> },
    { id: "approvedBy", header: "Approved By", render: r => r.approvedBy },
    { id: "updatedOn", header: "Last Updated On", sortValue: r => r.updatedOn, searchValue: r => r.updatedOn, render: r => new Date(r.updatedOn).toLocaleString() },
    { id: "action", header: "Action", render: r => <div className="order-table-actions"><button type="button" onClick={() => onEdit(r)}>{t("ui.edit")}</button><button type="button" onClick={() => onDelete(r)}>{t("efile.btn.delete")}</button></div> }
  ], [onOpen, onEdit, onDelete]);
  return <DataTableController rows={rows} columns={columns} getRowId={row => row.id} selectionMode="single" enableSearch initialPageSize={10} emptyMessage={HINTS.ORDER.SAVED_ORDERS_EMPTY} className="order-details-table" />;
}
