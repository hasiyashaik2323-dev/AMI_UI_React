  // src/utils/exportUtils.js
  import * as XLSX from "xlsx-js-style"; // ✅ styled Excel
  import Papa from "papaparse";
  import jsPDF from "jspdf";
  import "jspdf-autotable";

  /**
   * Export data to Excel with auto column width and bold headers
   * @param {Array} data - Array of objects
   * @param {String} fileName - Name of the file
   */
  export const exportToExcel = (data, fileName = "export.xlsx") => {
    if (!data || data.length === 0) return;

    // Convert JSON to sheet
    const worksheet = XLSX.utils.json_to_sheet(data);

    // Auto column width
    const colWidths = Object.keys(data[0]).map((key) => ({
      wch: Math.max(
        key.length + 2,
        ...data.map((row) => (row[key] ? row[key].toString().length : 0))
      ),
    }));
    worksheet["!cols"] = colWidths;

    // 🔥 Make headers bold
    const headerKeys = Object.keys(data[0]);
    headerKeys.forEach((key, index) => {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: index }); // first row
      if (worksheet[cellAddress]) {
        worksheet[cellAddress].s = {
          font: { bold: true },
          alignment: { horizontal: "center" },
        };
      }
    });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    XLSX.writeFile(workbook, fileName);
  };

  /**
   * Export data to CSV
   * (CSV doesn't support bold, so we'll mark headers with ** for clarity)
   * @param {Array} data - Array of objects
   * @param {String} fileName - Name of the file
   */
  export const exportToCSV = (data, fileName = "export.csv") => {
    if (!data || data.length === 0) return;

    const fields = Object.keys(data[0]).map((h) => `**${h}**`); // 🔥 fake bold
    const csv = Papa.unparse({
      fields,
      data: data.map((row) => Object.values(row)),
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /**
   * Export data to PDF (Table format with bold headers)
   * @param {Array} data - Array of objects
   * @param {String} fileName - Name of the file
   */
  export const exportToPDF = (data, fileName = "export.pdf") => {
    if (!data || data.length === 0) return;

    const columnCount = Object.keys(data[0]).length;
    const approxColWidth = 100; // px per column (adjust)
    const pageWidth = columnCount * approxColWidth;

    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: [pageWidth, 842], // dynamically wide
    });

    const headers = [Object.keys(data[0])];
    const rows = data.map((obj) => Object.values(obj));

    doc.autoTable({
      head: headers,
      body: rows,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fontStyle: "bold", fillColor: [240, 240, 240] },
      tableWidth: "wrap",
    });

    doc.save(fileName);
  };