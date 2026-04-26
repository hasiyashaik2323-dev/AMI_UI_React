import React, { useState } from "react";
import { Table, Button as AntButton, Input } from "antd"; // NEW: added Input
import { Form, Row, Col } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const FirmwareSummaryReport = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]); // NEW
  const [loading, setLoading] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchKey, setSearchKey] = useState(""); // NEW

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getFirmwareSummaryReportDetails";

  // Columns for Table
  const columns = [
    { title: "Make", dataIndex: "Make", key: "Make" },
    { title: "Type", dataIndex: "Type", key: "Type" },
    { title: "Name", dataIndex: "Name", key: "Name" },
    { title: "Meter Firmware", dataIndex: "MtrFirmware", key: "MtrFirmware" },
    { title: "Count", dataIndex: "CNT", key: "CNT" },
  ];

  // Fetch Data
  const fetchData = async () => {
    setLoading(true);
    try {
      const tokenResponse = await fetch(tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "password",
          username: "Admin",
          password: "Admin@123",
          client_id: "fooClientId",
          client_secret: "secret",
        }),
      });

      const tokenData = await tokenResponse.json();
      const token = tokenData.access_token;

      const res = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      console.log("Fetched firmware summary:", json.data);

      const arr = Array.isArray(json.data)
        ? json.data
        : json.data
        ? [json.data]
        : [];

      setData(arr);
      setFilteredData(arr); // NEW
      setCurrentPage(1);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch firmware summary.");
    } finally {
      setLoading(false);
    }
  };

  // Global search
  const handleSearch = (value) => { // NEW
    const keyword = value.toLowerCase();
    setSearchKey(keyword);
    setCurrentPage(1);

    if (!keyword) {
      setFilteredData(data);
    } else {
      const filtered = data.filter((item) =>
        Object.values(item).some((val) =>
          String(val).toLowerCase().includes(keyword)
        )
      );
      setFilteredData(filtered);
    }
  };

  // Pagination logic
  const total = filteredData.length; // CHANGED
  const start = (currentPage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  const pagedData = filteredData.slice(start, end); // CHANGED

  // Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Firmware Summary");

    sheet.addRow(["Make", "Type", "Name", "Meter Firmware", "Count"]).font = {
      bold: true,
    };

    filteredData.forEach((row) => // CHANGED
      sheet.addRow([row.Make, row.Type, row.Name, row.MtrFirmware, row.CNT])
    );

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "FirmwareSummary.xlsx"
    );
  };

  // Export CSV
  const exportCSV = () => {
    const csv = [
      ["Make", "Type", "Name", "Meter Firmware", "Count"],
      ...filteredData.map((r) => [r.Make, r.Type, r.Name, r.MtrFirmware, r.CNT]), // CHANGED
    ]
      .map((e) => e.join(","))
      .join("\n");

    saveAs(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      "FirmwareSummary.csv"
    );
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Firmware Summary Report", 14, 10);

    doc.autoTable({
      head: [["Make", "Type", "Name", "Meter Firmware", "Count"]],
      body: filteredData.map((r) => [r.Make, r.Type, r.Name, r.MtrFirmware, r.CNT]), // CHANGED
    });

    doc.save("FirmwareSummary.pdf");
  };

  return (
    <div className="boarder-container">
      <Form className="p-2">
        <Row className="mb-2">
          <Col md={12} className="d-flex justify-content-center">
            <AntButton size="sm" className="submit-button" onClick={fetchData}>
              Submit
            </AntButton>
          </Col>
        </Row>
      </Form>

      {filteredData.length > 0 && (
        <>
          {/* Top bar */}
          <div className="custom-flex-container">
            <div className="custom-flex-center">
              <AntButton
                size="sm"
                className="export-excel-button"
                onClick={exportExcel}
              >
                Excel
              </AntButton>
              <AntButton
                size="sm"
                className="export-csv-button"
                onClick={exportCSV}
              >
                CSV
              </AntButton>
              <AntButton
                size="sm"
                className="export-pdf-button"
                onClick={exportPDF}
              >
                PDF
              </AntButton>

              {/* Search input */}
              <Input
                placeholder="Search..."
                value={searchKey}
                onChange={(e) => handleSearch(e.target.value)}
                className="custom-search-input"
              />
            </div>
          </div>

          {/* Table */}
          <div className="cmds-tables">
            <Table
              bordered
              size="small"
              loading={loading}
              columns={columns}
              dataSource={pagedData}
              rowKey={(r, i) => i}
              className="custom-header-table"
              pagination={{
                current: currentPage,
                pageSize: pageSize,
                total: filteredData.length, // CHANGED
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "30"],
                showTotal: (total, range) =>
                  `Showing Entities ${range[0]} to ${range[1]} of ${total}`,
                onChange: (page, size) => {
                  setCurrentPage(page);
                  setPageSize(size);
                },
              }}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default FirmwareSummaryReport;
