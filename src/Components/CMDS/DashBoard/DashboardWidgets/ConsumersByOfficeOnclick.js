import React, { useState, useEffect } from "react";
import { Table, Input, Button as AntButton } from "antd";
import { Form } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css"

const ConsumerDetailsByOfficeOnClick = ({ officeName }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const officeUrl = "/api/server2/AMI-0.0.1/MC/getOfficeMasterByOfficeName";
  const consumerUrl = "/api/server2/AMI-0.0.1/MC/getConsumerDetailsByOfficeId";

  // Table columns
  const columns = [
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Network Name", dataIndex: "NetworkName", key: "NetworkName" },
    { title: "Consumer Name", dataIndex: "ConsumerName", key: "ConsumerName" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Account Number", dataIndex: "AccountNumber", key: "AccountNumber" },
  ];

  // Fetch Data
  const fetchData = async () => {
    if (!officeName) return;
    setLoading(true);
    try {
      // Get token
      const tokenRes = await fetch(tokenUrl, {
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
      const tokenData = await tokenRes.json();
      const token = tokenData.access_token;

      // Step 1: Get Office details
      const officeRes = await fetch(
        `${officeUrl}?officeName=${encodeURIComponent(officeName)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const officeJson = await officeRes.json();
      if (!officeJson.data?.[0]?.id) throw new Error("Office not found");
      const officeId = officeJson.data[0].id;

      // Step 2: Get Consumer details
      const consumerRes = await fetch(
        `${consumerUrl}?officeId=${officeId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const consumerJson = await consumerRes.json();
      setData(consumerJson.data || []);
      setFilteredData(consumerJson.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch consumer details.");
    } finally {
      setLoading(false);
    }
  };

  // Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("ConsumerDetails");
    worksheet.addRow([
      "Meter Number",
      "Network Name",
      "Consumer Name",
      "Office Name",
      "Account Number",
    ]).font = { bold: true };
    filteredData.forEach((row) =>
      worksheet.addRow([
        row.MeterNumber,
        row.NetworkName,
        row.ConsumerName,
        row.OfficeName,
        row.AccountNumber,
      ])
    );
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "ConsumerDetails.xlsx");
  };

  // Export CSV
  const exportCSV = () => {
    const csvContent = [
      ["Meter Number", "Network Name", "Consumer Name", "Office Name", "Account Number"],
      ...filteredData.map((row) => [
        row.MeterNumber,
        row.NetworkName,
        row.ConsumerName,
        row.OfficeName,
        row.AccountNumber,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "ConsumerDetails.csv");
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Consumer Details", 14, 10);
    const rows = filteredData.map((row) => [
      row.MeterNumber,
      row.NetworkName,
      row.ConsumerName,
      row.OfficeName,
      row.AccountNumber,
    ]);
    doc.autoTable({
      head: [["Meter Number", "Network Name", "Consumer Name", "Office Name", "Account Number"]],
      body: rows,
    });
    doc.save("ConsumerDetails.pdf");
  };

  // Search
  const handleSearch = (value) => {
    const keyword = value.toLowerCase();
    setSearchKey(keyword);
    setCurrentPage(1);
    if (!keyword) {
      setFilteredData(data);
    } else {
      const filtered = data.filter(
        (item) =>
          (item.MeterNumber || "").toLowerCase().includes(keyword) ||
          (item.NetworkName || "").toLowerCase().includes(keyword) ||
          (item.ConsumerName || "").toLowerCase().includes(keyword) ||
          (item.OfficeName || "").toLowerCase().includes(keyword) ||
          (item.AccountNumber || "").toLowerCase().includes(keyword)
      );
      setFilteredData(filtered);
    }
  };

  useEffect(() => {
    fetchData();
  }, [officeName]);

  return (
    <div className="boarder-container">
      <Form style={{ backgroundColor: "#f8fff0ff", borderRadius: "6px" }} />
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
          columns={columns}
          dataSource={filteredData}
          rowKey="MeterNumber"
          loading={loading}
          className="custom-header-table"
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: filteredData.length,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "30"],
            showTotal: (total, range) =>
              `Showing Consumers ${range[0]} to ${range[1]} of ${total}`,
            onChange: (page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            },
          }}
        />
      </div>
    </div>
  );
};

export default ConsumerDetailsByOfficeOnClick;
