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

const ProbableFaultyMeters = () => {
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

  // -------------------
  // Clean data for table
  // -------------------
  const cleanData = (arr) => {
    return arr.map((row, index) => ({
      SNo: row.SNo || index + 1,
      Discomm: row.Discom || "-",
      Zone: row.Zone || "-",
      Circle: row.Circle || "-",
      Division: row.Division || "-",
      ProbableFaultyMeters: row.ProbableFaultyMeters || "-",
      Condition: row.Condition || "-",
      RepeatedCase: row.RepeatedCase || "-",
      LastMonthOccurence: row.LastMonthOccurence || "-",
      Date: row.Date || "-",
    }));
  };

  // -------------------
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
      console.log(accessToken);

      // Build API URL
      let apiUrl = "";
      if (mode === "monthly") {
        const month = toDate.format("MMM-YYYY"); // e.g., Nov-2024
        apiUrl = `/api/server6/MDMS-0.0.1/WS/getFaultyMeters?Month=${month}&Office=${selectedOffice}&Parameter=KWH`;
      } else {
        const dateStr = toDate.format("DD-MMM-YYYY"); // e.g., 19-Nov-2024
        const month = toDate.format("MMM-YYYY");
        apiUrl = `/api/server6/MDMS-0.0.1/WS/getFaultyMeters?Date=${dateStr}&Month=${month}&Office=${selectedOffice}&Parameter=KWH`;
      }
      console.log(apiUrl);
      const apiResponse = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      const result = await apiResponse.json();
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
    { title: "Discom", dataIndex: "Discomm", key: "Discomm" },
    { title: "Zone", dataIndex: "Zone", key: "Zone" },
    { title: "Circle", dataIndex: "Circle", key: "Circle" },
    { title: "Division", dataIndex: "Division", key: "Division" },
    { title: "Probable Faulty Meters", dataIndex: "ProbableFaultyMeters", key: "ProbableFaultyMeters" },
    { title: "Condition", dataIndex: "Condition", key: "Condition" },
    { title: "Repeated Case", dataIndex: "RepeatedCase", key: "RepeatedCase" },
    { title: "Last Month Occurence", dataIndex: "LastMonthOccurence", key: "LastMonthOccurence" },
    { title: "Date", dataIndex: "Date", key: "Date" },
  ];

  // -------------------
  // Pagination
  // -------------------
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
        <Row gutter={[16, 16]} align="middle" style={{ width: "25%",marginBottom: 20 }}>
          <Col xs={24}>
            <OfficeComponent setSelectedOffice={setSelectedOffice} />
          </Col>

          <Radio.Group
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            style={{ marginBottom: 12 }}
          >
            <Radio value="monthly">Monthly</Radio>
            <Radio value="daily">Daily</Radio>
          </Radio.Group>

          <Col xs={24} sm={12} md={6}>
            {mode === "monthly" ? (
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
                />
              </FloatingFormItem>
            ) : (
              <FloatingFormItem 
               label={
                  <>
                    <span className="text-danger">*</span> Date
                  </>
                }
                value={toDate}
              >
                <DatePicker
                  value={toDate}
                  placeholder=""
                  onChange={(date) => setToDate(date)}
                  format="YYYY-MM-DD"
                  className="network-select"
                />
              </FloatingFormItem>
            )}
          </Col>

           {/* Submit Button */}
                     <Col span={8}  className="mb-3 d-flex justify-content-center"
                      xs={24}
                      sm={12}
                      md={6}
                      style={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}
                    >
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

export default ProbableFaultyMeters;
