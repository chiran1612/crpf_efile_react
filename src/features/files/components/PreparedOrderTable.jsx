
import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useMemo, useState, useCallback } from "react";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { apiToRecordSchema } from "../config/dataFormSchemaAdapter";
import "./style/OrderDetailsPanel.css";
import { useDataFormDetails } from "../hooks/useDataFormDetails";

const getFieldDisplayValue = (row, field) => {
  const raw = row.values?.[field.fieldName] ?? "";
  const option = field.options?.find((opt) => opt.value === raw);
  return option ? option.label : raw;
};

export default function PreparedOrderTable({
  orders,
  dataFormId,
  order,
  onOpen,
  onEdit,
}) {
  const { t } = useAppTranslation();

  const [selectedRows, setSelectedRows] = useState([]);

  // Form definition from API
  const { dataFormFields } = useDataFormDetails({
    orderType: dataFormId,
    orderSubType: "F",
    pdfType: "N",
  });

  // Record schema
  const Allfields = useMemo(
    () => apiToRecordSchema(dataFormFields),
    [dataFormFields]
  );

  // Normalize record rows
  const rows = useMemo(() => {
    if (!order) return [];

    const rawRows =
      order.records ??
      (order.values && Object.keys(order.values).length
        ? [{ id: order.id, values: order.values, source: "local" }]
        : []);

    return rawRows.map((item, idx) => ({
      ...item,
      _slNo: idx + 1,
      _safeId: item.id ?? `row-${idx}`,
    }));
  }, [order]);

  // Normalize prepared orders
  const normalizedOrders = useMemo(
    () =>
      (orders ?? []).map((item, idx) => ({
        ...item,
        _slNo: idx + 1,
        _safeId: item.id ?? `order-${idx}`,
      })),
    [orders]
  );

  // Handle individual checkbox selection
  const handleRowSelect = useCallback((id, checked) => {
    setSelectedRows((prev) =>
      checked
        ? [...new Set([...prev, id])]
        : prev.filter((item) => item !== id)
    );
  }, []);

  // Handle select all
  const handleSelectAll = useCallback(
    (checked) => {
      setSelectedRows(
        checked ? normalizedOrders.map((row) => row._safeId) : []
      );
    },
    [normalizedOrders]
  );

  // Check whether all rows are selected
  const allSelected =
    normalizedOrders.length > 0 &&
    normalizedOrders.every((row) => selectedRows.includes(row._safeId));

  // Check whether some rows are selected
  const someSelected =
    normalizedOrders.some((row) => selectedRows.includes(row._safeId));

  // Prepared order table columns
  const orderColumns = useMemo(() => {
    const fields = [...Allfields].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

    const dataColumns = fields.map((field, index) => {
      const getValue = (row) => getFieldDisplayValue(row, field);

      return {
        id: field.fieldName,
        header: field.label,
        searchValue: getValue,
        sortValue: getValue,
        render: (row) => {
          const text = getValue(row) || "—";

          return index === 0 ? (
            <button
              className="order-table-link"
              type="button"
              onClick={() => onOpen(row)}
            >
              {text}
            </button>
          ) : (
            text
          );
        },
      };
    });

    return [
      {
        id: "checkbox",
        header: (
          <input
            type="checkbox"
            checked={allSelected}
            aria-label="Select all orders"
            onChange={(e) => handleSelectAll(e.target.checked)}
            ref={(element) => {
              if (element) {
                element.indeterminate = someSelected && !allSelected;
              }
            }}
          />
        ),
        render: (row) => (
          <input
            type="checkbox"
            checked={selectedRows.includes(row._safeId)}
            aria-label={`Select order ${row._slNo}`}
            onChange={(e) =>
              handleRowSelect(row._safeId, e.target.checked)
            }
          />
        ),
      },
      {
        id: "sl",
        header: "SL No.",
        sortValue: (row) => row._slNo,
        render: (row) => row._slNo,
      },
      ...dataColumns,
      {
        id: "action",
        header: "Action",
        render: (row) => (
          <button
            className="order-table-link"
            type="button"
            onClick={() => onEdit(row)}
          >
            {t("ui.edit")}
          </button>
        ),
      },
    ];
  }, [
    Allfields,
    onOpen,
    onEdit,
    t,
    selectedRows,
    allSelected,
    someSelected,
    handleRowSelect,
    handleSelectAll,
  ]);

  // Record table columns
  const recordColumns = useMemo(() => {
    const fields = [...Allfields].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

    return [
      {
        id: "sl",
        header: "SL No.",
        sortValue: (row) => row._slNo,
        render: (row) => row._slNo,
      },
      ...fields.map((field) => {
        const getValue = (row) => getFieldDisplayValue(row, field);

        return {
          id: field.fieldName,
          header: field.label,
          searchValue: getValue,
          sortValue: getValue,
          render: (row) => getValue(row) || "—",
        };
      }),
    ];
  }, [Allfields]);

  return (
    <div className="order-prepared-list">
      <div className="order-details-records-title">
        <strong>{t("ui.saved_prepared_orders")}</strong>
        <small>{normalizedOrders.length} order(s)</small>
      </div>

      <DataTableController
        rows={normalizedOrders}
        columns={orderColumns}
        getRowId={(row) => row._safeId}
        enableSearch
        initialPageSize={10}
        emptyMessage="No saved orders. Add a record in Order Details first."
      />

      {selectedRows.length > 0 && (
        <div className="selected-orders-info">
          {selectedRows.length} order(s) selected
        </div>
      )}

      {/* {order && (
        <section className="order-prepared-records">
          <div className="order-details-records-title">
            <strong>Records · {order.orderNo}</strong>
            <small>{rows.length} record(s)</small>
          </div>

          <DataTableController
            rows={rows}
            columns={recordColumns}
            getRowId={(row) => row._safeId}
            enableSearch
            initialPageSize={10}
            emptyMessage="No records saved for this order."
          />
        </section>
      )} */}
    </div>
  );
}
