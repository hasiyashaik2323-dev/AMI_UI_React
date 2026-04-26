import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Form } from "react-bootstrap";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import "../../../CMDS/CMDS.css";

const ConsumerSubCategoryList = ({ onConsumerSubCategory, onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllCategoryMasterDetailsQuery";
  const deleteUrlBase = "/api/server2/AMI-0.0.1/MC/deleteCategoryMaster";

  const columns = [
    {
      title: "Consumer Sub Category Name",
      dataIndex: "Name",
      key: "name",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onConsumerSubCategory(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Consumer Sub Category Code",
      dataIndex: "Code",
      key: "code",
    },
    {
      title: "Create Date",
      dataIndex: "Create Date",
      key: "createDate",
    },
    {
      title: "Created By",
      dataIndex: "Created By",
      key: "createdBy",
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

  const fetchData = async () => {
    setLoading(true);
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

      const res = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      setData(json.data);
      setFilteredData(json.data);
    } catch (err) {
      console.error("Error fetching data:", err);
      alert("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (categoryId) => {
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

      const res = await fetch(`${deleteUrlBase}/${categoryId}/Admin`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Delete failed");

      const updated = data.filter((item) => item.Id !== categoryId);
      setData(updated);
      setFilteredData(updated);
      alert("Deleted successfully");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete record.");
    }
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Consumer Sub Category");
    worksheet.addRow([
      "Name",
      "Code",
      "Create Date",
      "Created By",
    ]).font = { bold: true };
    filteredData.forEach((row) =>
      worksheet.addRow([
        row["Name"],
        row["Code"],
        row["Create Date"],
        row["Created By"],
      ])
    );
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "ConsumerSubCategory.xlsx");
  };

  const exportCSV = () => {
    const csvContent = [
      "Name,Code,Create Date,Created By",
      ...filteredData.map(
        (row) =>
          `${row["Name"]},${row["Code"]},${row["Create Date"]},${row["Created By"]}`
      ),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "ConsumerSubCategory.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Consumer Sub Category", 14, 10);
    const rows = filteredData.map((row) => [
      row["Name"],
      row["Code"],
      row["Create Date"],
      row["Created By"],
    ]);
    doc.autoTable({
      head: [["Name", "Code", "Create Date", "Created By"]],
      body: rows,
    });
    doc.save("ConsumerSubCategory.pdf");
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
          (item["Name"] || "").toLowerCase().includes(keyword) ||
          (item["Code"] || "").toLowerCase().includes(keyword) ||
          (item["Created By"] || "").toLowerCase().includes(keyword)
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
        <AntButton size="sm" className="new-button" onClick={() => onNewTab?.()}>
          New
        </AntButton>
      </div>

      <div className="cmds-tables">
        <Table
          bordered
          size="small"
          columns={columns}
          dataSource={filteredData.slice(
            (currentPage - 1) * pageSize,
            currentPage * pageSize
          )}
          rowKey="Id"
          className="custom-header-table"
          loading={loading}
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

export default ConsumerSubCategoryList;
