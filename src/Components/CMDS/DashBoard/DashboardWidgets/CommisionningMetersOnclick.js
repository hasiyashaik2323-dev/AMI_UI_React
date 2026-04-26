import React, { useState, useEffect } from "react";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Input, Button as AntButton, Table } from "antd";
import "../../../CMDS/CMDS.css";

const CommissionedMetersList = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getCommissionedMeterDetails";

  const columns = [
    {
      title: "Meter Make",
      dataIndex: "Meter Make",
      key: "Meter Make",
    },
    {
      title: "LP Interval",
      dataIndex: "LP Interval",
      key: "LP Interval",
    },
    {
      title: "DP Interval",
      dataIndex: "DP Interval",
      key: "DP Interval",
    },
    {
      title: "Meter Type",
      dataIndex: "Meter Type",
      key: "Meter Type",
    },
    {
      title: "Meter Number",
      dataIndex: "Meter Number",
      key: "Meter Number",
    },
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

      const response = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await response.json();
      setData(json.data || []);
      setFilteredData(json.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch commissioned meters.");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Commissioned Meters");
    worksheet
      .addRow([
        "Meter Make",
        "LP Interval",
        "DP Interval",
        "Meter Type",
        "Meter Number",
      ])
      .font = { bold: true };

    filteredData.forEach((row) =>
      worksheet.addRow([
        row["Meter Make"],
        row["LP Interval"],
        row["DP Interval"],
        row["Meter Type"],
        row["Meter Number"],
      ])
    );

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "CommissionedMeters.xlsx");
  };

  const exportCSV = () => {
    const csvContent = [
      "Meter Make,LP Interval,DP Interval,Meter Type,Meter Number",
      ...filteredData.map(
        (row) =>
          `${row["Meter Make"]},${row["LP Interval"]},${row["DP Interval"]},${row["Meter Type"]},${row["Meter Number"]}`
      ),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "CommissionedMeters.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Commissioned Meters", 14, 10);
    const rows = filteredData.map((row) => [
      row["Meter Make"],
      row["LP Interval"],
      row["DP Interval"],
      row["Meter Type"],
      row["Meter Number"],
    ]);
    doc.autoTable({
      head: [["Meter Make", "LP Interval", "DP Interval", "Meter Type", "Meter Number"]],
      body: rows,
    });
    doc.save("CommissionedMeters.pdf");
  };

  const handleSearch = (value) => {
    const keyword = value.toLowerCase();
    setSearchKey(keyword);
    setCurrentPage(1);
    if (!keyword) {
      setFilteredData(data);
    } else {
      const filtered = data.filter(
        (item) =>
          (item["Meter Make"] || "").toLowerCase().includes(keyword) ||
          (item["LP Interval"] || "").toLowerCase().includes(keyword) ||
          (item["DP Interval"] || "").toLowerCase().includes(keyword) ||
          (item["Meter Type"] || "").toLowerCase().includes(keyword) ||
          (item["Meter Number"] || "").toLowerCase().includes(keyword)
      );
      setFilteredData(filtered);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="boarder-container">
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
          loading={loading}
          columns={columns}
          dataSource={filteredData}
          rowKey="Meter Number"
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
    </div>
  );
};

export default CommissionedMetersList;
