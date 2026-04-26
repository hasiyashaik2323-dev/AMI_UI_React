import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  DatePicker,
  Button,
  Table,
  Select,
  Pagination,
  message as antdMessage,
  Radio,
} from "antd";
import FloatingFormItem from "../Others/FloatingFormItem";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DownloadOutlined } from "@ant-design/icons";
import OfficeComponent from "../NetworkHeirarichy/OfficeComponent";

const { Option } = Select;

const DataAvailabilityMonthlyReport = () => {
  const [selectedOffice, setSelectedOffice] = useState('100-0');
  const [toDate, setToDate] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [reportData, setReportData] = useState([]);

  // Mode: monthly/daily
  const [mode, setMode] = useState("monthly");

  // API Token
  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  
  // Clean data for table
  
        const cleanData = (arr) =>
  arr.map((row, index) => ({
    SNo: index + 1,
    Office: row.Office || "-",
    Substation: row.Substation || "-",
    Feeder: row.Feeder || "-",
    DTR: row.DTR || "-",
    "Meter Make": row["Meter Make"] || "-",
    MeterNumber: row.MeterNumber || "-",
    METERTYPE: row.METERTYPE || "-",
    "Consumer Number": row["Consumer Number"] || "-",
    "EOB Date": row["EOB Date"] || "-",
    "Load Profile": row["Load Profile"] || "-",
    "Daily Load Profile": row["Daily Load Profile"] || "-",
    "Instantaneous Count": row["Instantaneous Count"] || "-",
    Events: row.Events || "-",
  }));


  
  
// Fetch Data
// -------------------
const fetchData = async () => {
  console.log("toDate:", toDate, "selectedOffice:", selectedOffice);
  if (!toDate || !selectedOffice) {
    antdMessage.warning("Please select date/month and office");
    return;
  }

  setLoading(true);
  try {
    // Get access token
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

    if (!tokenResponse.ok) throw new Error("Failed to fetch token");
    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Format month as YYYYMM (example: Feb 2024 → 202402)
    const formattedMonth = toDate.format("YYYYMM");

    // Build API URL dynamically
    const apiUrl = `/api/server6/MDMS-0.0.1/WS/Report/getDataAvailabilityMonthlyReport?Month=${formattedMonth}&OfficeId=${selectedOffice}&TOTAL_COUNT=${pageSize}&draw=2&length=${pageSize}&start=${
      (currentPage - 1) * pageSize
    }`;

    console.log("API URL:", apiUrl);

    const apiResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!apiResponse.ok) throw new Error("Failed to fetch report data");

    const result = await apiResponse.json();

    // Backend response expected: result.data
    const cleaned = cleanData(result.data || []);
    setData(cleaned);
    setReportData(cleaned);
  } catch (error) {
    antdMessage.error(error.message || "Unknown error occurred");
  } finally {
    setLoading(false);
  }
};


  // -------------------
  // Table Columns
  // -------------------
  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Office", dataIndex: "Office", key: "Office" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "DTR", dataIndex: "DTR", key: "DTR" },
    { title: "Meter Make", dataIndex: "Meter Make", key: "Meter Make" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE" },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number" },
    { title: "EOB Count", dataIndex: "EOB Date", key: "EOB Date" },
    { title: "Load Profile", dataIndex: "Load Profile", key: "Load Profile" },
    { title: "Daily Load Profile", dataIndex: "Daily Load Profile", key: "Daily Load Profile" },
    { title: "Instantaneous Count", dataIndex: "Instantaneous Count", key: "Instantaneous Count" },
    { title: "Events", dataIndex: "Events", key: "Events" },

  ];

  
  // Pagination start
  const totalEntries = reportData.length;
  const paginatedData = reportData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);
    return (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 16px" }}>
        <div>{`Showing entries ${start} to ${end} of ${totalEntries}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pagination
            simple
            current={currentPage}
            pageSize={pageSize}
            total={totalEntries}
            onChange={(page) => setCurrentPage(page)}
          />
          <Select
            size="small"
            value={pageSize}
            onChange={(value) => {
              setPageSize(value);
              setCurrentPage(1);
            }}
          >
            <Option value={10}>10 / page</Option>
            <Option value={20}>20 / page</Option>
            <Option value={30}>30 / page</Option>
            <Option value={50}>50 / page</Option>
          </Select>
        </div>
      </div>
    );
  };

  // -------------------
  // Export Functions
  // -------------------
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Faulty Meters");
    worksheet.addRow(columns.map((col) => col.title)).font = { bold: true };
    data.forEach((row) => worksheet.addRow(columns.map((col) => row[col.dataIndex])));
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "FaultyMeters.xlsx");
  };

  const exportCSV = () => {
    const header = columns.map((col) => col.title).join(",");
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex]).join(","));
    saveAs(new Blob([header + "\n" + rows.join("\n")], { type: "text/csv;charset=utf-8;" }), "FaultyMeters.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Faulty Meters Report", 14, 10);
    doc.autoTable({
      head: [columns.map((col) => col.title)],
      body: data.map((row) => columns.map((col) => row[col.dataIndex])),
    });
    doc.save("FaultyMeters.pdf");
  };

  return (
    <div className="container">
      <div className="form-box">
  <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 20, padding: "5px" }}>
    {/* Office Selector */}
    <Col xs={24} sm={12} md={6}>
      <OfficeComponent setSelectedOffice={setSelectedOffice} />
    </Col>

    {/* Month Picker */}
    <Col xs={24} sm={12} md={6}>
      <FloatingFormItem
        label={
          <>
            <span className="text-danger">*</span> Month
          </>
        }
        value={toDate}
      >
        <DatePicker
          picker="month"
          value={toDate}
          placeholder=""
          onChange={(date) => setToDate(date)}
          format="YYYY-MM"
          className="network-select"
          style={{ width: "100%" }} // make it stretch
        />
      </FloatingFormItem>
    </Col>

    {/* Submit Button */}
    <Col xs={24} sm={12} md={6} style={{ display: "flex", justifyContent: "flex-start" }}>
      <Button
        type="primary"
        className="mdms-buttons"
        style={{ marginTop: 5, width: "100px" }}
        onClick={fetchData}
      >
        Submit
      </Button>
    </Col>
  </Row>
</div>


      {/* Export Buttons */}
      <div style={{ margin: "8px 0 12px 8px" }}>
        <Button size="sm" icon={<DownloadOutlined />} style={{ marginRight: 8, backgroundColor: "#3e5c76", color: "white" }} onClick={exportExcel}>Excel</Button>
        <Button size="sm" icon={<DownloadOutlined />} style={{ marginRight: 8, backgroundColor: "#3e5c76", color: "white" }} onClick={exportCSV}>CSV</Button>
        <Button size="sm" icon={<DownloadOutlined />} style={{ backgroundColor: "#3e5c76", color: "white" }} onClick={exportPDF}>PDF</Button>
      </div>

      {/* Table */}
      <Table
        className="custom-table"
        columns={columns}
        dataSource={paginatedData}
        rowKey={(record, index) => record.SNo || index}
        pagination={false}
        scroll={{ x: "max-content" }}
        bordered
        loading={loading}
        footer={renderFooter}
      />
    </div>
  );
};

export default DataAvailabilityMonthlyReport;
