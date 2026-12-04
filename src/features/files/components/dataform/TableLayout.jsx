export const TableLayout = ({ columns = [], rows = [], emptyMessage = "No data available." }) => {
  if (!columns.length) {
    return null;
  }

  return (
    <table className="table-layout" style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th
              key={col.key}
              style={{
                border: "1px solid #ccc",
                padding: "6px 8px",
                textAlign: col.align ?? "left",
                width: col.width,
                background: "#f5f5f5",
              }}
            >
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length ? (
          rows.map((row, rowIndex) => (
            <tr key={row.id ?? rowIndex}>
              {columns.map((col) => (
                <td
                  key={col.key}
                  style={{
                    border: "1px solid #ccc",
                    padding: "6px 8px",
                    textAlign: col.align ?? "left",
                  }}
                >
                  {col.render
                    ? col.render(row[col.key], row, rowIndex)
                    : row[col.key] ?? ""}
                </td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length} style={{ border: "1px solid #ccc", padding: "8px", textAlign: "center" }}>
              {emptyMessage}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};