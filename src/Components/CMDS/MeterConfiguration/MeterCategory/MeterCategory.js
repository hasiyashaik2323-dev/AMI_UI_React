import React, { useState, useEffect } from "react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Form } from "react-bootstrap";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import "../../../CMDS/CMDS.css";

const MeterCategoryMList = ({ onCategoryClick,onNewTab }) => {
  // State variables
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
  

  // API endpoints
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterCategoryMDetails";
  const deleteUrlBase = "/api/server2/AMI-0.0.1/MC/deleteMeterCategoryM";

  // Column definition for Ant Design Table
  const columns = [
    {
      title: "Category Name",
      dataIndex: "catName",
      key: "catName",
      render: (text, record) => (
        <span
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => {
            console.log("Category clicked:", record);
            onCategoryClick(record);
          }}
        >
          {text}
        </span>
      ),
    },
    {
      title: "",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteCategory(record.id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];

  // Delete category by ID
  const deleteCategory = async (id) => {
    console.log("Attempting to delete category with ID:", id);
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

      if (!res.ok) throw new Error("Failed to delete category");

      const updated = data.filter((item) => item.id !== id);
      setData(updated);
      setFilteredData(updated);
      alert("Deleted successfully");
      console.log("Category deleted and state updated.");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete category.");
    }
  };

  // Fetch all categories
  const fetchData = async () => {
    setLoading(true);
    console.log("Fetching category data...");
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
      console.log("Fetched category data:", json.data);
      setData(json.data);
      setFilteredData(json.data);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch categories.");
    } finally {
      setLoading(false);
    }
  };

  // Export data to Excel
  const exportExcel = async () => {
    console.log("Exporting to Excel...");
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Meter Categories");

    worksheet.addRow(["Category Name"]).font = { bold: true };
    filteredData.forEach((row) => {
      worksheet.addRow([row.catName]);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "MeterCategories.xlsx");
    console.log("Excel export complete.");
  };

  // Export data to CSV
  const exportCSV = () => {
    console.log("Exporting to CSV...");
    const csvContent = [
      "Category Name",
      ...filteredData.map((row) => row.catName),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "MeterCategories.csv");
    console.log("CSV export complete.");
  };

  // Export data to PDF
  const exportPDF = () => {
    console.log("Exporting to PDF...");
    const doc = new jsPDF();
    doc.text("Meter Categories", 14, 10);

    const tableRows = filteredData.map((row) => [row.catName]);
    doc.autoTable({
      head: [["Category Name"]],
      body: tableRows,
    });

    doc.save("MeterCategories.pdf");
    console.log("PDF export complete.");
  };

  // Handle search functionality
  const handleSearch = (value) => {
    const keyword = value.toLowerCase();
    console.log("Search keyword:", keyword);
    setSearchKey(keyword);
    setCurrentPage(1); // Reset to first page

    if (!keyword) {
      setFilteredData(data);
    } else {
      const filtered = data.filter((item) =>
        item.catName.toLowerCase().includes(keyword)
      );
      console.log("Filtered data:", filtered);
      setFilteredData(filtered);
    }
  };

  // Pagination logic
  const total = filteredData.length;
  const start = (currentPage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  const pagedData = filteredData.slice(start, end);
  console.log(`Displaying records ${start + 1} to ${end} of ${total}`);

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="boarder-container">
      <Form style={{ backgroundColor: "#f8fff0ff", borderRadius: "6px" }} />

            {/* Top bar with export buttons and search */}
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

        <AntButton
          size="sm"
          className="new-button"
          onClick={() => onNewTab?.() || console.log("New button clicked")}
        >
          New
        </AntButton>
      </div>

      {/* Table display */}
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

export default MeterCategoryMList;
