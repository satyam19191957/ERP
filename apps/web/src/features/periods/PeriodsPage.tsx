
function PeriodsPage() {
  return (
    <div style={{ padding: "30px" }}>
      <h1>Fiscal Periods</h1>

      <p>Manage your company's fiscal periods.</p>

      <h2>Fiscal Year 2026–2027</h2>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "20px",
        }}
      >
        <thead>
          <tr>
            <th style={{ border: "1px solid #ddd", padding: "12px" }}>
              Period Name
            </th>
            <th style={{ border: "1px solid #ddd", padding: "12px" }}>
              Start Date
            </th>
            <th style={{ border: "1px solid #ddd", padding: "12px" }}>
              End Date
            </th>
            <th style={{ border: "1px solid #ddd", padding: "12px" }}>
              Status
            </th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td style={{ border: "1px solid #ddd", padding: "12px" }}>
              April 2026
            </td>
            <td style={{ border: "1px solid #ddd", padding: "12px" }}>
              01-04-2026
            </td>
            <td style={{ border: "1px solid #ddd", padding: "12px" }}>
              30-04-2026
            </td>
            <td style={{ border: "1px solid #ddd", padding: "12px" }}>
              Open
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default PeriodsPage;

