import React, { useState, useEffect } from "react";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Form } from "react-bootstrap";
import { Table, Input, Button as AntButton } from "antd";
import "../../../CMDS/CMDS.css";

const NetworkAttributesMList = ({ onAttributeClick, onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllNetworkAttributesMDetails";

  // ✅ Safe JSON parser
  const parseJsonField = (jsonString) => {
    if (!jsonString) return {};
    try {
      return JSON.parse(jsonString);
    } catch {
      return {};
    }
  };

  // ✅ Date formatter (DD-MM-YYYY)
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date)) return dateString;
    return date
      .toLocaleDateString("en-GB")
      .replace(/\//g, "-"); // DD-MM-YYYY
  };

  const columns = [
    { title: "Network ID", dataIndex: "NetworkId", key: "NetworkId" },
    {
      title: "Network Name",
      dataIndex: "Network Name",
      key: "NetworkName",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onAttributeClick?.(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Rating",
      dataIndex: "Rating",
      key: "Rating",
      render: (text) => {
        const rating = parseJsonField(text);
        return rating && (rating.Input || rating.Output)
          ? `Input: ${rating.Input || "-"}, Output: ${rating.Output || "-"}`
          : "-";
      },
    },
    {
      title: "Geo Co-ordinates",
      dataIndex: "Geo Co-ordinates",
      key: "GeoCoordinates",
      render: (text) => {
        const coords = parseJsonField(text);
        return coords.latitude && coords.longitude
          ? `Lat: ${coords.latitude}, Lng: ${coords.longitude}`
          : "-";
      },
    },
    {
      title: "Warrenty Expiry Date",
      dataIndex: "warrenty ExpiryDate",
      key: "Warranty",
      render: (text) => formatDate(text),
    },
    { title: "Hierarchy", dataIndex: "Hierarchy", key: "Hierarchy" },
    {
      title: "Installation Date",
      dataIndex: "Installation Date",
      key: "InstallDate",
      render: (text) => formatDate(text),
    },
    { title: "Manufacturer", dataIndex: "Manufacturer", key: "Manufacturer" },
    { title: "Model", dataIndex: "Model", key: "Model" },
    { title: "Geo Details", dataIndex: "Geo Details", key: "GeoDetails" },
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
      alert("Failed to fetch network attributes.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("NetworkAttributes");

    worksheet.addRow([
      "Network ID",
      "Network Name",
      "Rating",
      "Geo Co-ordinates",
      "Warrenty ExpiryDate",
      "Hierarchy",
      "Installation Date",
      "Manufacturer",
      "Model",
      "Geo Details",
    ]).font = { bold: true };

    filteredData.forEach((row) => {
      const rating = parseJsonField(row["Rating"]);
      const coords = parseJsonField(row["Geo Co-ordinates"]);
      worksheet.addRow([
        row["NetworkId"],
        row["Network Name"],
        rating.Input || rating.Output
          ? `Input: ${rating.Input || "-"}, Output: ${rating.Output || "-"}`
          : "-",
        coords.latitude && coords.longitude
          ? `Lat: ${coords.latitude}, Lng: ${coords.longitude}`
          : "-",
        formatDate(row["warrenty ExpiryDate"]),
        row["Hierarchy"] || "",
        formatDate(row["Installation Date"]),
        row["Manufacturer"] || "",
        row["Model"] || "",
        row["Geo Details"] || "",
      ]);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "NetworkAttributes.xlsx");
  };

  // ✅ Export CSV
  const exportCSV = () => {
    const csvContent = [
      "Network ID,Network Name,Rating,Geo Co-ordinates,Warrenty ExpiryDate,Hierarchy,Installation Date,Manufacturer,Model,Geo Details",
      ...filteredData.map((row) => {
        const rating = parseJsonField(row["Rating"]);
        const coords = parseJsonField(row["Geo Co-ordinates"]);
        return [
          row["NetworkId"],
          row["Network Name"],
          rating.Input || rating.Output
            ? `Input: ${rating.Input || "-"}, Output: ${rating.Output || "-"}`
            : "-",
          coords.latitude && coords.longitude
            ? `Lat: ${coords.latitude}, Lng: ${coords.longitude}`
            : "-",
          formatDate(row["warrenty ExpiryDate"]),
          row["Hierarchy"] || "",
          formatDate(row["Installation Date"]),
          row["Manufacturer"] || "",
          row["Model"] || "",
          row["Geo Details"] || "",
        ].join(",");
      }),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "NetworkAttributes.csv");
  };

  // ✅ Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Network Attributes", 14, 10);

    const rows = filteredData.map((row) => {
      const rating = parseJsonField(row["Rating"]);
      const coords = parseJsonField(row["Geo Co-ordinates"]);
      return [
        row["NetworkId"],
        row["Network Name"],
        rating.Input || rating.Output
          ? `Input: ${rating.Input || "-"}, Output: ${rating.Output || "-"}`
          : "-",
        coords.latitude && coords.longitude
          ? `Lat: ${coords.latitude}, Lng: ${coords.longitude}`
          : "-",
        formatDate(row["warrenty ExpiryDate"]),
        row["Hierarchy"] || "",
        formatDate(row["Installation Date"]),
        row["Manufacturer"] || "",
        row["Model"] || "",
        row["Geo Details"] || "",
      ];
    });

    doc.autoTable({
      head: [
        [
          "Network ID",
          "Network Name",
          "Rating",
          "Geo Co-ordinates",
          "Warrenty ExpiryDate",
          "Hierarchy",
          "Installation Date",
          "Manufacturer",
          "Model",
          "Geo Details",
        ],
      ],
      body: rows,
    });

    doc.save("NetworkAttributes.pdf");
  };

  // ✅ Search
  const handleSearch = (value) => {
    const keyword = value.toLowerCase();
    setSearchKey(keyword);
    setCurrentPage(1);
    if (!keyword) {
      setFilteredData(data);
    } else {
      const filtered = data.filter(
        (item) =>
          (item["NetworkId"] || "").toLowerCase().includes(keyword) ||
          (item["Network Name"] || "").toLowerCase().includes(keyword) ||
          (item["Manufacturer"] || "").toLowerCase().includes(keyword) ||
          (item["Model"] || "").toLowerCase().includes(keyword)
      );
      setFilteredData(filtered);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
        <AntButton
          size="sm"
          className="new-button"
          onClick={() => onNewTab?.() || console.log("New button clicked")}
        >
          New
        </AntButton>
      </div>

      <div className="cmds-tables">
        <Table
          bordered
          size="small"
          columns={columns}
          dataSource={filteredData}
          rowKey="NetworkId"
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
          loading={loading}
        />
      </div>
    </div>
  );
};

export default NetworkAttributesMList;
