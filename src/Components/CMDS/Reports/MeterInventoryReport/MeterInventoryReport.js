import React, { useState } from "react";
import { Table, Select, Button as AntButton, Input } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const { Option } = Select;

const MeterInventoryReport = () => {
  const [meterAvailableStatus, setMeterAvailableStatus] = useState("");
  const [meterStatus, setMeterStatus] = useState("");
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]); // NEW
  const [loading, setLoading] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Global Search
  const [searchKey, setSearchKey] = useState(""); // NEW

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrlBase =
    "/api/server2/AMI-0.0.1/MC/getMeterInventoryReportDetails";

  // Columns for Table
  const columns = [
    { title: "Meter Number", dataIndex: "MtrNumber", key: "MtrNumber" },
    { title: "Type", dataIndex: "MtrType", key: "MtrType" },
    { title: "Phase", dataIndex: "MtrPhase", key: "MtrPhase" },
    { title: "Firmware Version", dataIndex: "FirmwareVersion", key: "FirmwareVersion" },
    { title: "Available Status", dataIndex: "MtrAvailableStatus", key: "MtrAvailableStatus" },
    { title: "Meter Status", dataIndex: "MeterStatus", key: "MeterStatus" },
    { title: "Installed Date", dataIndex: "MtrInstalledDate", key: "MtrInstalledDate" },
    { title: "Issued Date", dataIndex: "MtrIssuedDate", key: "MtrIssuedDate" },
    { title: "Reason", dataIndex: "ReasonForDescription", key: "ReasonForDescription" },
    { title: "Name", dataIndex: "Name", key: "Name" },
    { title: "Account No", dataIndex: "AccountNo", key: "AccountNo" },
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

      const res = await fetch(
        `${dataUrlBase}?meterAvailableStatus=${meterAvailableStatus}&meterStatus=${meterStatus}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      console.log("Fetched inventory data:", json.data);

      const arr = Array.isArray(json.data)
        ? json.data
        : json.data
        ? [json.data]
        : [];

      setData(arr);
      setFilteredData(arr); // sync with original
      setCurrentPage(1);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch meter inventory.");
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
        Object.values(item).some(
          (val) =>
            val &&
            val.toString().toLowerCase().includes(keyword)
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

  // --- Export Functions (use filteredData) ---
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Meter Inventory");

    sheet.addRow([
      "Meter Number",
      "Type",
      "Phase",
      "Firmware Version",
      "Available Status",
      "Meter Status",
      "Installed Date",
      "Issued Date",
      "Reason",
      "Name",
      "Account No",
    ]).font = { bold: true };

    filteredData.forEach((row) =>
      sheet.addRow([
        row.MtrNumber,
        row.MtrType,
        row.MtrPhase,
        row.FirmwareVersion,
        row.MtrAvailableStatus,
        row.MeterStatus,
        row.MtrInstalledDate,
        row.MtrIssuedDate,
        row.ReasonForDescription,
        row.Name,
        row.AccountNo,
      ])
    );

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "MeterInventory.xlsx"
    );
  };

  const exportCSV = () => {
    const csv = [
      [
        "Meter Number",
        "Type",
        "Phase",
        "Firmware Version",
        "Available Status",
        "Meter Status",
        "Installed Date",
        "Issued Date",
        "Reason",
        "Name",
        "Account No",
      ],
      ...filteredData.map((r) => [
        r.MtrNumber,
        r.MtrType,
        r.MtrPhase,
        r.FirmwareVersion,
        r.MtrAvailableStatus,
        r.MeterStatus,
        r.MtrInstalledDate,
        r.MtrIssuedDate,
        r.ReasonForDescription,
        r.Name,
        r.AccountNo,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    saveAs(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "MeterInventory.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Meter Inventory Report", 14, 10);

    doc.autoTable({
      head: [[
        "Meter Number",
        "Type",
        "Phase",
        "Firmware Version",
        "Available Status",
        "Meter Status",
        "Installed Date",
        "Issued Date",
        "Reason",
        "Name",
        "Account No",
      ]],
      body: filteredData.map((r) => [
        r.MtrNumber,
        r.MtrType,
        r.MtrPhase,
        r.FirmwareVersion,
        r.MtrAvailableStatus,
        r.MeterStatus,
        r.MtrInstalledDate,
        r.MtrIssuedDate,
        r.ReasonForDescription,
        r.Name,
        r.AccountNo,
      ]),
    });

    doc.save("MeterInventory.pdf");
  };

  return (
    <div className="boarder-container">
      <Form className="p-2">
        <Row className="mb-2">
          <Col sm={4}>
            <Form.Group>
              <Form.Label className="fw-bold"> Meter Available Status </Form.Label>
              <Select
                placeholder="Select"
                value={meterAvailableStatus || undefined}
                onChange={setMeterAvailableStatus}
                style={{ width: "100%" }}
              >
                <Option value="ALL">ALL</Option>
                <Option value="AVAILABLE">AVAILABLE</Option>
                <Option value="ISSUED">ISSUED</Option>
                <Option value="DISMANTLED">DISMANTLED</Option>
                <Option value="FAULTY">FAULTY</Option>
              </Select>
            </Form.Group>
          </Col>
          <Col sm={4}>
            <Form.Group>
              <Form.Label className="fw-bold"> Meter Status </Form.Label>
              <Select
                placeholder="Select"
                value={meterStatus || undefined}
                onChange={setMeterStatus}
                style={{ width: "100%" }}
              >
                <Option value="ALL">ALL</Option>
                <Option value="OK">OK</Option>
                <Option value="DEFECTIVE">DEFECTIVE</Option>
              </Select>
            </Form.Group>
          </Col>
          <Col sm={4} className="d-flex justify-content-center align-items-end">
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
              <AntButton size="sm" className="export-excel-button" onClick={exportExcel}>
                Excel
              </AntButton>
              <AntButton size="sm" className="export-csv-button" onClick={exportCSV}>
                CSV
              </AntButton>
              <AntButton size="sm" className="export-pdf-button" onClick={exportPDF}>
                PDF
              </AntButton>

              {/* Search input */}
              <Input
                placeholder="Search..."
                value={searchKey}
                onChange={(e) => handleSearch(e.target.value)}
                className="custom-search-input"
                style={{ marginLeft: "10px", width: "250px" }}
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

export default MeterInventoryReport;
