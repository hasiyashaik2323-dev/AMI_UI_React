import React, { useState } from "react";
import { Table, Button as AntButton, Input, Select } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const { Option } = Select;

const MasterDataReport = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [consumerType, setConsumerType] = useState("ALL");
  const [meteringMode, setMeteringMode] = useState("ALL");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchKey, setSearchKey] = useState("");

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getMasterDataReportDetails";

  const columns = [
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Consumer Name", dataIndex: "ConsumerName", key: "ConsumerName" },
    { title: "Address", dataIndex: "Address", key: "Address" },
    { title: "Consumer Mobile", dataIndex: "ConsumerMobile", key: "ConsumerMobile" },
    { title: "Consumer Email", dataIndex: "ConsumerEmail", key: "ConsumerEmail" },
    { title: "Account Number", dataIndex: "AccountNumber", key: "AccountNumber" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Meter Added Date", dataIndex: "MeterAddedDate", key: "MeterAddedDate" },
    { title: "Commissioning Date", dataIndex: "CommisioningDate", key: "CommisioningDate" },
    { title: "Installed Date", dataIndex: "MtrInstalledDate", key: "MtrInstalledDate" },
    { title: "Consumer Type", dataIndex: "ConsumerType", key: "ConsumerType" },
    { title: "Contracted Load", dataIndex: "ContractedLoad", key: "ContractedLoad" },
    { title: "Category", dataIndex: "Category", key: "Category" },
    { title: "Sub Category", dataIndex: "SubCategory", key: "SubCategory" },
    { title: "Bill Group", dataIndex: "BillGroup", key: "BillGroup" },
    { title: "Meter Type", dataIndex: "MeterType", key: "MeterType" },
    { title: "Latitude", dataIndex: "Latitude", key: "Latitude" },
    { title: "Longitude", dataIndex: "Longitude", key: "Longitude" },
    { title: "Field Device ID", dataIndex: "FieldDeviceId", key: "FieldDeviceId" },
    { title: "Meter Protocol", dataIndex: "MeterProtocol", key: "MeterProtocol" },
    { title: "Sim No", dataIndex: "SimNo", key: "SimNo" },
    { title: "IMEI Number", dataIndex: "IMEINumber", key: "IMEINumber" },
    { title: "Firmware", dataIndex: "MtrFirmware", key: "MtrFirmware" },
    { title: "Metering Mode", dataIndex: "MeteringMode", key: "MeteringMode" },
    { title: "SS Name", dataIndex: "SSName", key: "SSName" },
    { title: "FDR Name", dataIndex: "FDRName", key: "FDRName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
  ];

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
        `${dataUrl}?consumerType=${consumerType}&meteringMode=${meteringMode}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      const arr = Array.isArray(json.data) ? json.data : json.data ? [json.data] : [];

      setData(arr);
      setFilteredData(arr);
      setCurrentPage(1);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch master data.");
    } finally {
      setLoading(false);
    }
  };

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

  const total = filteredData.length;
  const start = (currentPage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  const pagedData = filteredData.slice(start, end);

  // Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Master Data");

    sheet.addRow(columns.map((c) => c.title)).font = { bold: true };
    filteredData.forEach((row) =>
      sheet.addRow(columns.map((c) => row[c.dataIndex]))
    );

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), "MasterData.xlsx");
  };

  // Export CSV
  const exportCSV = () => {
    const csv = [
      columns.map((c) => c.title),
      ...filteredData.map((r) => columns.map((c) => r[c.dataIndex])),
    ]
      .map((e) => e.join(","))
      .join("\n");

    saveAs(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "MasterData.csv");
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Master Data Report", 14, 10);
    doc.autoTable({
      head: [columns.map((c) => c.title)],
      body: filteredData.map((r) => columns.map((c) => r[c.dataIndex])),
    });
    doc.save("MasterData.pdf");
  };

  return (
    <div className="boarder-container">
      <Form className="p-2">
        <Row className="mb-2">
          <Col md={6}>
            <label>Consumer Type:</label>
            <Select
              value={consumerType}
              onChange={setConsumerType}
              className="w-100"
              size="small"
            >
            <Option value="">Select</Option>
              <Option value="ALL">ALL</Option>
              <Option value="PRE">PRE</Option>
              <Option value="RE">RE</Option>
              <Option value="POST">POST</Option>
            </Select>
          </Col>
          <Col md={6}>
            <label>Metering Mode:</label>
            <Select
              value={meteringMode}
              onChange={setMeteringMode}
              className="w-100"
              size="small"
            >
                 <Option value="">Select</Option>
              <Option value="ALL">ALL</Option>
              <Option value="NET">NET</Option>
              <Option value="NORMAL">NORMAL</Option>
            </Select>
          </Col>
        </Row>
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
          <div className="custom-flex-container">
            <div className="custom-flex-center">
              <AntButton size="sm" onClick={exportExcel}>Excel</AntButton>
              <AntButton size="sm" onClick={exportCSV}>CSV</AntButton>
              <AntButton size="sm" onClick={exportPDF}>PDF</AntButton>
              <Input
                placeholder="Search..."
                value={searchKey}
                onChange={(e) => handleSearch(e.target.value)}
                className="custom-search-input"
              />
            </div>
          </div>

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
                showTotal: (t, r) => `Showing Entities ${r[0]} to ${r[1]} of ${t}`,
                onChange: (p, s) => {
                  setCurrentPage(p);
                  setPageSize(s);
                },
              }}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default MasterDataReport;
