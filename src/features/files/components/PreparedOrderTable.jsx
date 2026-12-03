import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useMemo } from "react";
import { HINTS } from "../../../constants/messages";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { apiToRecordSchema } from "../config/dataFormSchemaAdapter";
import "./OrderDetailsPanel.css";
import { useDataFormDetails } from "../hooks/useDataFormDetails";

const getFieldDisplayValue = (row, field) => {
  const raw = row.values?.[field.fieldName] ?? "";
  const option = field.options?.find((opt) => opt.value === raw);
  return option ? option.label : raw;
};

export default function PreparedOrderTable({ orders, dataFormId, order, onOpen, onEdit }) {
  const { t } = useAppTranslation();

  // Form definition from the API
  const { dataFormFields } = useDataFormDetails({
    orderType: dataFormId,
    orderSubType: "F",
    pdfType: "N",
  });

  // Record schema derived from the API's RepeatableSection
  const Allfields = useMemo(() => apiToRecordSchema(dataFormFields), [dataFormFields]);

  // Normalize rows and ensure every row has a reliable serial number / ID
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

  const normalizedOrders = useMemo(
    () =>
      (orders ?? []).map((item, idx) => ({
        ...item,
        _slNo: idx + 1,
        _safeId: item.id ?? `order-${idx}`,
      })),
    [orders]
  );

  // Top Table Columns (Includes SL No.)
  const orderColumns = useMemo(() => {
    const fields = [...Allfields].sort((a, b) => a.displayOrder - b.displayOrder);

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
  }, [Allfields, onOpen, onEdit, t]);

  // Bottom Table Columns (Includes SL No.)
  const recordColumns = useMemo(
    () => [
      {
        id: "sl",
        header: "SL No.",
        sortValue: (row) => row._slNo,
        render: (row) => row._slNo,
      },
      ...Allfields.filter((field) => field.showInleft === "Y").map((field) => {
        const getValue = (row) => String(getFieldDisplayValue(row, field));
        return {
          id: field.fieldName,
          header: field.label,
          searchValue: getValue,
          sortValue: getValue,
          render: (row) => getValue(row) || "—",
        };
      }),
    ],
    [Allfields]
  );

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

      {order && (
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
      )}
    </div>
  );
}
