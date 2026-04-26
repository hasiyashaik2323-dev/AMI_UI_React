import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Form } from "react-bootstrap";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import '../Meter.css';
 
const ObjectsList = ({ onObjectsClick, onNewTab ,reloadFlag}) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
 
  const tokenUrl =  "/api/server7/RBAC-0.0.1/oauth/token";
  const dataUrl = "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectDetails";
  const deleteUrlBase = "/api/server7/RBAC-0.0.1/RBAC/deleteInformation";
 
  const columns = [
    {
      title: "Object Type",
      dataIndex: "objectTypeId",
      key: "objectTypeId",
      render: (text, record) => (
        <span
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => onObjectsClick(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Parent Name",
      dataIndex: "parentId",
      key: "parentId",
      render: (text, record) => (
        <span
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => onObjectsClick(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Object Name",
      dataIndex: "objectNames",
      key: "objectNames",
      render: (text, record) => (
        <span
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => onObjectsClick(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Delete",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteStatus(record.id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];
 
  const deleteStatus = async (id) => {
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
      alert("Failed to delete record.");
    }
  };
 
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
 
      const res = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
 
      const json = await res.json();
      setData(json.data);
      setFilteredData(json.data);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };
 
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Object Type");
 
    worksheet.addRow(["Object Type", "Parent Name","Object Name"]).font = { bold: true };
    filteredData.forEach((row) => {
worksheet.addRow([row.objectTypeId, row.parentId, row.objectNames]);
    });
 
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "Objects.xlsx");
  };
 
  const exportCSV = () => {
    const csvContent = [
      "Object Type, Parent Name,Object Name",
...filteredData.map((row) => [row.objectTypeId, row.parentId, row.objectNames].join(",")),
    ].join("\n");
 
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "Objects.csv");
  };
 
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Object Type", 14, 10);
 
const tableRows = filteredData.map((row) => [row.objectTypeId, row.parentId, row.objectNames]);
    doc.autoTable({
      head: [["Object Type", "Parent Name","Object Name"]],
      body: tableRows,
    });
 
    doc.save("Objects.pdf");
  };
 
  const handleSearch = (value) => {
    const keyword = value.toLowerCase();
    setSearchKey(keyword);
    setCurrentPage(1);
 
    if (!keyword) {
      setFilteredData(data);
    } else {
      const filtered = data.filter((item) =>
  (item.objectTypeId || "").toLowerCase().includes(keyword) ||
  (item.parentId || "").toLowerCase().includes(keyword) ||
  (item.objectNames || "").toLowerCase().includes(keyword)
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
  }, [reloadFlag]);
 
  return (
    <div className="boarder-container">
      <Form style={{ backgroundColor: "#f8fff0ff", borderRadius: "6px" }} />
 
      {/* Toolbar */}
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
            className={"custom-search-input"}
          />
        </div>
 
        <AntButton size="sm" className="new-button" onClick={() => onNewTab?.()}>
          New
        </AntButton>
      </div>
 
      <div className="cmds-tables">
        {/* Table */}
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
 
export default ObjectsList;
 
 