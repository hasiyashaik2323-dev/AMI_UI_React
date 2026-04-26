import React, { useState } from "react";
import { Table, Input, Button as AntButton } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const ConsumerLevelHistoryReport = () => {
  const [consumerNumber, setConsumerNumber] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrlBase =
    "/api/server2/AMI-0.0.1/MC/getConsumerLevelHistoryReportDetails";

  // Columns for Table
  const columns = [
    { title: "Account No", dataIndex: "AccountNo", key: "AccountNo" },
    { title: "Meter Number", dataIndex: "MtrNumber", key: "MtrNumber" },
    { title: "Event Name", dataIndex: "EventName", key: "EventName" },
    { title: "Effect Date", dataIndex: "EffectDate", key: "EffectDate" },
    { title: "Description", dataIndex: "Description", key: "Description" },
  ];

  // Fetch Data
  const fetchData = async () => {
    if (!consumerNumber) {
      alert("Please enter Consumer Number");
      return;
    }
    setLoading(true);
    try {
      // Get token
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

      // Fetch report data
      const res = await fetch(
        `${dataUrlBase}?consumerNumber=${consumerNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      console.log("Fetched history data:", json.data);

      setData(Array.isArray(json.data) ? json.data : json.data ? [json.data] : []);
      setCurrentPage(1); // reset page on new fetch
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch report data.");
    } finally {
      setLoading(false);
    }
  };

  // Pagination logic
  const total = data.length;
  const start = (currentPage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  const pagedData = data.slice(start, end);

  // Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Consumer History");

    sheet.addRow([
      "Account No",
      "Meter Number",
      "Event Name",
      "Effect Date",
      "Description",
    ]).font = { bold: true };

    data.forEach((row) =>
      sheet.addRow([
        row.AccountNo,
        row.MtrNumber,
        row.EventName,
        row.EffectDate,
        row.Description,
      ])
    );

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "ConsumerHistory.xlsx"
    );
  };

  // Export CSV
  const exportCSV = () => {
    const csv = [
      ["Account No", "Meter Number", "Event Name", "Effect Date", "Description"],
      ...data.map((r) => [
        r.AccountNo,
        r.MtrNumber,
        r.EventName,
        r.EffectDate,
        r.Description,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    saveAs(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      "ConsumerHistory.csv"
    );
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Consumer Level History Report", 14, 10);

    doc.autoTable({
      head: [["Account No", "Meter Number", "Event Name", "Effect Date", "Description"]],
      body: data.map((r) => [
        r.AccountNo,
        r.MtrNumber,
        r.EventName,
        r.EffectDate,
        r.Description,
      ]),
    });

    doc.save("ConsumerHistory.pdf");
  };

  return (
    <div className="boarder-container">
      <Form className="p-2">
        <Row className="mb-2">
          <Col sm={4}>
            <Input
              placeholder="Enter Consumer Number"
              value={consumerNumber}
              onChange={(e) => setConsumerNumber(e.target.value)}
            />
          </Col>
          <Col md={2}>
            <AntButton
              size="sm"
              className="submit-button"
              onClick={fetchData}
            >
              Submit
            </AntButton>
          </Col>
        </Row>
      </Form>

      {data.length > 0 && (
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
                total: data.length,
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

export default ConsumerLevelHistoryReport;
