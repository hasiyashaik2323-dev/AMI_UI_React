import React, { useState } from "react";
import { Table, Input, Button as AntButton } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const MeterLevelHistoryReport = () => {
  const [meterNumber, setMeterNumber] = useState("");
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]); // NEW
  const [loading, setLoading] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchKey, setSearchKey] = useState(""); // NEW

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrlBase =
    "/api/server2/AMI-0.0.1/MC/getMeterLevelInventoryReportDetails";

  // Columns for Table
  const columns = [
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Meter Type", dataIndex: "MtrType", key: "MtrType" },
    { title: "Field Device ID", dataIndex: "FieldDeviceId", key: "FieldDeviceId" },
    { title: "Existing Event", dataIndex: "ExistingEvent", key: "ExistingEvent" },
    { title: "Meter Number", dataIndex: "MtrNumber", key: "MtrNumber" },
    { title: "Event Name", dataIndex: "EventName", key: "EventName" },
    { title: "Event Date", dataIndex: "EventDate", key: "EventDate" },
    { title: "Description", dataIndex: "Description", key: "Description" },
    { title: "Name", dataIndex: "Name", key: "Name" },
    { title: "Account No", dataIndex: "AccountNo", key: "AccountNo" },
  ];

  // Fetch Data
  const fetchData = async () => {
    if (!meterNumber) {
      alert("Please enter Meter Number");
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
        `${dataUrlBase}?meterNumber=${meterNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      console.log("Fetched meter history data:", json.data);

      const arr = Array.isArray(json.data)
        ? json.data
        : json.data
        ? [json.data]
        : [];

      setData(arr);
      setFilteredData(arr); // initialize filtered data
      setCurrentPage(1); // reset page on new fetch
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch report data.");
    } finally {
      setLoading(false);
    }
  };

  // Global search
  const handleSearch = (value) => {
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
  const total = filteredData.length;
  const start = (currentPage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  const pagedData = filteredData.slice(start, end);

  // Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Meter History");

    sheet.addRow([
      "Office Name",
      "Meter Type",
      "Field Device ID",
      "Existing Event",
      "Meter Number",
      "Event Name",
      "Event Date",
      "Description",
      "Name",
      "Account No",
    ]).font = { bold: true };

    filteredData.forEach((row) =>
      sheet.addRow([
        row.OfficeName,
        row.MtrType,
        row.FieldDeviceId,
        row.ExistingEvent,
        row.MtrNumber,
        row.EventName,
        row.EventDate,
        row.Description,
        row.Name,
        row.AccountNo,
      ])
    );

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "MeterHistory.xlsx"
    );
  };

  // Export CSV
  const exportCSV = () => {
    const csv = [
      [
        "Office Name",
        "Meter Type",
        "Field Device ID",
        "Existing Event",
        "Meter Number",
        "Event Name",
        "Event Date",
        "Description",
        "Name",
        "Account No",
      ],
      ...filteredData.map((r) => [
        r.OfficeName,
        r.MtrType,
        r.FieldDeviceId,
        r.ExistingEvent,
        r.MtrNumber,
        r.EventName,
        r.EventDate,
        r.Description,
        r.Name,
        r.AccountNo,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    saveAs(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      "MeterHistory.csv"
    );
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Meter Level History Report", 14, 10);

    doc.autoTable({
      head: [[
        "Office Name",
        "Meter Type",
        "Field Device ID",
        "Existing Event",
        "Meter Number",
        "Event Name",
        "Event Date",
        "Description",
        "Name",
        "Account No",
      ]],
      body: filteredData.map((r) => [
        r.OfficeName,
        r.MtrType,
        r.FieldDeviceId,
        r.ExistingEvent,
        r.MtrNumber,
        r.EventName,
        r.EventDate,
        r.Description,
        r.Name,
        r.AccountNo,
      ]),
    });

    doc.save("MeterHistory.pdf");
  };

  return (
    <div className="boarder-container">
      <Form className="p-2">
        <Row className="mb-2">
          <Col sm={4}>
            <Input
              placeholder="Enter Meter Number"
              value={meterNumber}
              onChange={(e) => setMeterNumber(e.target.value)}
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
                total: filteredData.length,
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

export default MeterLevelHistoryReport;
