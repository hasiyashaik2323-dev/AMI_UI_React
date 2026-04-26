import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Input, Button as AntButton, Popconfirm, Table } from "antd";
import "../../../CMDS/CMDS.css";

const ServiceProvidersList = ({ onTelecomOperator, onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllServiceproviderMDetails";
  const deleteUrlBase = "/api/server2/AMI-0.0.1/MC/deleteServiceproviderM";

  const columns = [
    {
      title: "Telecom Operator",
      dataIndex: "vendorName",
      key: "vendorName",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onTelecomOperator(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Vendor Code",
      dataIndex: "vendorCode",
      key: "vendorCode",
    },
    {
      title: "APN Name",
      dataIndex: "apnName",
      key: "apnName",
    },
    {
      title: "APN User Name",
      dataIndex: "apnUsername",
      key: "apnUsername",
    },
    {
      title: "",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure you want to delete this item?"
          onConfirm={() => deleteServiceProvider(record.id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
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
      setData(json.data);
      setFilteredData(json.data);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch service providers.");
    } finally {
      setLoading(false);
    }
  };

  const deleteServiceProvider = async (id) => {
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

      const res = await fetch(`${deleteUrlBase}/${id}/Admin`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Delete failed");

      const updated = data.filter((item) => item.id !== id);
      setData(updated);
      setFilteredData(updated);
      alert("Deleted successfully");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete service provider.");
    }
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Service Providers");
    worksheet.addRow(["Telecom Operator", "Vendor Code", "APN Name", "APN User Name"]).font = { bold: true };
    filteredData.forEach((row) =>
      worksheet.addRow([row.vendorName, row.vendorCode, row.apnName, row.apnUsername])
    );
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "ServiceProviders.xlsx");
  };

  const exportCSV = () => {
    const csvContent = [
      "Telecom Operator,Vendor Code,APN Name,APN User Name",
      ...filteredData.map(
        (row) => `${row.vendorName},${row.vendorCode},${row.apnName},${row.apnUsername}`
      ),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "ServiceProviders.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Service Providers", 14, 10);
    const rows = filteredData.map((row) => [
      row.vendorName,
      row.vendorCode,
      row.apnName,
      row.apnUsername,
    ]);
    doc.autoTable({
      head: [["Telecom Operator", "Vendor Code", "APN Name", "APN User Name"]],
      body: rows,
    });
    doc.save("ServiceProviders.pdf");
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
          (item.vendorName || "").toLowerCase().includes(keyword) ||
          (item.vendorCode || "").toLowerCase().includes(keyword) ||
          (item.apnName || "").toLowerCase().includes(keyword) ||
          (item.apnUsername || "").toLowerCase().includes(keyword)
      );
      setFilteredData(filtered);
    }
  };

  const total = filteredData.length;
  const start = (currentPage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  const pagedData = filteredData.slice(start, end);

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
        dataSource={pagedData}
        rowKey="id"
        className="custom-header-table"
         pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: filteredData.length,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '30'],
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

export default ServiceProvidersList;
