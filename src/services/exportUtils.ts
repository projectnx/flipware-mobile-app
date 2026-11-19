/* Lightweight export helpers that work without external libraries.
   CSV/Excel use Blob + URL; PDF uses a printable window approach. */

const flatten = (rows: Record<string, unknown>[]) => {
  if (!rows.length) return { headers: [] as string[], body: [] as string[][] };
  const headers = Object.keys(rows[0]);
  const body = rows.map((r) =>
    headers.map((h) => {
      const v = r[h];
      if (v === null || v === undefined) return "";
      if (typeof v === "object") return JSON.stringify(v);
      return String(v);
    })
  );
  return { headers, body };
};

export const exportToCsv = (rows: Record<string, unknown>[], fileName: string) => {
  const { headers, body } = flatten(rows);
  const csv = [
    headers.join(","),
    ...body.map((r) =>
      r
        .map((cell) => {
          const needsQuote = /[",\n]/.test(cell);
          return needsQuote ? `"${cell.replace(/"/g, '""')}"` : cell;
        })
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, `${fileName}.csv`);
};

export const exportToExcel = (rows: Record<string, unknown>[], fileName: string) => {
  const { headers, body } = flatten(rows);
  const xml = buildExcelXml(headers, body);
  const blob = new Blob([xml], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  triggerDownload(blob, `${fileName}.xlsx`);
};

const buildExcelXml = (headers: string[], body: string[][]) => {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const headerRow = `<Row>${headers
    .map((h) => `<Cell><Data ss:Type="String">${esc(h)}</Data></Cell>`)
    .join("")}</Row>`;
  const dataRows = body
    .map(
      (r) =>
        `<Row>${r
          .map((c) => {
            const isNum = /^-?\d+(\.\d+)?$/.test(c);
            return `<Cell><Data ss:Type="${isNum ? "Number" : "String"}">${
              isNum ? c : esc(c)
            }</Data></Cell>`;
          })
          .join("")}</Row>`
    )
    .join("");
  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Report">
  <Table>${headerRow}${dataRows}</Table>
 </Worksheet>
</Workbook>`;
};

export const exportToPdf = (rows: Record<string, unknown>[], fileName: string, title?: string) => {
  const { headers, body } = flatten(rows);
  const win = window.open("", "_blank", "width=1024,height=768");
  if (!win) return;
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  win.document.write(`<!doctype html><html><head><title>${esc(title || fileName)}</title>
  <style>
    body{font-family:Arial,Helvetica,sans-serif;padding:24px;color:#1f2937}
    h2{margin:0 0 4px;font-size:18px}
    .sub{color:#6b7280;font-size:12px;margin-bottom:18px}
    table{width:100%;border-collapse:collapse;font-size:11px}
    th{background:#1e3a8a;color:#fff;text-align:left;padding:6px 8px;border:1px solid #cbd5e1}
    td{padding:6px 8px;border:1px solid #e2e8f0}
    tr:nth-child(even) td{background:#f8fafc}
  </style></head><body>
  <h2>${esc(title || fileName)}</h2>
  <div class="sub">Generated ${new Date().toLocaleString()}</div>
  <table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
  <tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
  <script>window.onload=function(){window.print();}</script>
  </body></html>`);
  win.document.close();
};

export const triggerDownload = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
