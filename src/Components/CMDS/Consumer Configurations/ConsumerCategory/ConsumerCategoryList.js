import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Form } from "react-bootstrap";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import "../../../CMDS/CMDS.css";

const ConsumerCategoryList = ({ onCategoryClick, onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl =
    "/api/server2/AMI-0.0.1/MC/getAllCategoryTypeMasterDetailsQuery";
  const deleteUrlBase =
    "/api/server2/AMI-0.0.1/MC/deleteCategoryTypeMaster";

  // Table Columns
  const columns = [
    {
      title: "Category Type",
      dataIndex: "Category Type",
      key: "Category Type",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onCategoryClick?.(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Description",
      dataIndex: "Description",
      key: "Description",
    },
    {
      title: "Created By",
      dataIndex: "Created By",
      key: "Created By",
    },
    {
      title: "Create Date",
      dataIndex: "Create Date",
      key: "Create Date",
    },
    {
      title: "",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete this item?"
          onConfirm={() => deleteCategory(record.Id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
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

      const response = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await response.json();
      setData(json.data);
      setFilteredData(json.data);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  // Delete Record
  const deleteCategory = async (id) => {
    try {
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

      const res = await fetch(`${deleteUrlBase}/${id}/admin`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Delete failed");

      const updated = data.filter((item) => item.Id !== id);
      setData(updated);
      setFilteredData(updated);
      alert("Deleted successfully");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete record.");
    }
  };

  // Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("ConsumerCategory");
    worksheet.addRow(["Category Type", "Description", "Created By", "Create Date"]).font = { bold: true };
    filteredData.forEach((row) =>
      worksheet.addRow([
        row["Category Type"],
        row.Description,
        row["Created By"],
        row["Create Date"],
      ])
    );
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "ConsumerCategory.xlsx");
  };

  // Export CSV
  const exportCSV = () => {
    const csvContent = [
      ["Category Type", "Description", "Created By", "Create Date"],
      ...filteredData.map((row) => [
        row["Category Type"],
        row.Description,
        row["Created By"],
        row["Create Date"],
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "ConsumerCategory.csv");
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Consumer Category List", 14, 10);
    const rows = filteredData.map((row) => [
      row["Category Type"],
      row.Description,
      row["Created By"],
      row["Create Date"],
    ]);
    doc.autoTable({
      head: [["Category Type", "Description", "Created By", "Create Date"]],
      body: rows,
    });
    doc.save("ConsumerCategory.pdf");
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
          (item["Category Type"] || "").toLowerCase().includes(keyword) ||
          (item.Description || "").toLowerCase().includes(keyword) ||
          (item["Created By"] || "").toLowerCase().includes(keyword) ||
          (item["Create Date"] || "").toLowerCase().includes(keyword)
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
          rowKey="Id"
          loading={loading}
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

export default ConsumerCategoryList;
