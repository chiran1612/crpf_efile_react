import { Fragment } from "react";

const styles = {
  wrapper: { display: "flex", flexDirection: "column", gap: 12, width: "100%" },
  table: { width: "100%", borderCollapse: "collapse", tableLayout: "fixed", fontSize: 14 },
  labelCell: {
    border: "1px solid #d9dde3",
    padding: "8px 10px",
    background: "#f7f8fa",
    fontWeight: 600,
    textAlign: "left",
    width: "18%",
    color: "#1f2937",
  },
  valueCell: {
    border: "1px solid #d9dde3",
    padding: "8px 10px",
    textAlign: "left",
    width: "32%",
    color: "#111827",
    wordBreak: "break-word",
  },
  empty: { padding: 12, textAlign: "center", color: "#6b7280" },
};

const display = (v) => (v === null || v === undefined || v === "" ? "—" : String(v));

const chunk = (items, size) => {
  const groups = [];
  for (let i = 0; i < items.length; i += size) groups.push(items.slice(i, i + size));
  return groups;
};

/**
 * tableColumns: [{ key, label, render? }]  — defines fields in display order
 * tableRows:    [{ id, [key]: value, ... }] — one object per record
 * pairsPerRow:  label/value pairs per visual row (2 = four cells, as in the image)
 */
export const TableLayoutVertical = ({
  tableColumns = [],
  tableRows = [],
  pairsPerRow = 2,
  emptyMessage = "No data available.",
}) => {
  if (!tableColumns.length) return null;
  if (!tableRows.length) return <div style={styles.empty}>{emptyMessage}</div>;

  return (
    <div className="table-layout" style={styles.wrapper}>
      {tableRows.map((row, rowIndex) => (
        <table key={row.id ?? rowIndex} style={styles.table}>
          <tbody>
            {chunk(tableColumns, pairsPerRow).map((group, groupIndex) => {
              const padding = Array.from({ length: pairsPerRow - group.length });
              return (
                <tr key={groupIndex}>
                  {group.map((col) => (
                    <Fragment key={col.key}>
                      <th style={styles.labelCell}>{col.label}</th>
                      <td style={styles.valueCell}>
                        {col.render ? col.render(row[col.key], row) : display(row[col.key])}
                      </td>
                    </Fragment>
                  ))}
                  {padding.map((_, i) => (
                    <Fragment key={`pad-${i}`}>
                      <th style={styles.labelCell} />
                      <td style={styles.valueCell} />
                    </Fragment>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      ))}
    </div>
  );
};