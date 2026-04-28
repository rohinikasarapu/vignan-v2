import React from "react";

export default function Message({ msg }) {
  const isBot = msg.role === "bot";

  // 🔥 UNIVERSAL TABLE DATA
  const tableRows =
    msg.data?.results?.filter((r) => r.data) ||
    msg.results?.filter((r) => r.data) ||
    [];

  // 🔥 SMART COLUMN ORDER
  const priorityOrder = [
    "Day",
    "Year",
    "Name",
    "Company",
    "Breakfast",
    "Lunch",
    "Snacks",
    "Dinner",
    "Count",
    "GPA",
  ];

  let columns = [];

  if (tableRows.length > 0) {
    const keys = Object.keys(tableRows[0].data);

    columns = [
      ...priorityOrder.filter((key) => keys.includes(key)),
      ...keys.filter((key) => !priorityOrder.includes(key)),
    ];
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isBot ? "flex-start" : "flex-end",
        margin: "10px",
      }}
    >
      <div
        style={{
          maxWidth: "75%",
          padding: "12px",
          borderRadius: "12px",
          background: isBot ? "#1e293b" : "#2563eb",
          color: "white",
          fontSize: "14px",
        }}
      >
        {/* ✅ TEXT MESSAGE */}
        {msg.text && <div style={{ marginBottom: "8px" }}>{msg.text}</div>}

        {/* ✅ SMART DYNAMIC TABLE */}
        {tableRows.length > 0 && (
          <table
            border="1"
            style={{
              width: "100%",
              marginTop: "10px",
              borderCollapse: "collapse",
              background: "white",
              color: "black",
              fontSize: "13px",
            }}
          >
            <thead>
              <tr>
                {columns.map((col, i) => (
                  <th
                    key={i}
                    style={{
                      padding: "6px",
                      background: "#e2e8f0",
                      textTransform: "capitalize",
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {tableRows.map((row, i) => (
                <tr key={i}>
                  {columns.map((col, j) => (
                    <td key={j} style={{ padding: "6px" }}>
                      {row.data[col]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* ✅ IMAGES */}
        {msg.images && msg.images.length > 0 && (
          <div
            style={{
              marginTop: "10px",
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            {msg.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt="img"
                style={{
                  width: "120px",
                  height: "90px",
                  objectFit: "cover",
                  borderRadius: "8px",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}