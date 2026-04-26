import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Form } from "react-bootstrap";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import "../../../CMDS/CMDS.css";

const MeterManufacturerList = ({ onManfacuturer,onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  
    const [pageSize, setPageSize] = useState(10);

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterManufacturerDetails";
  const deleteUrlBase = "/api/server2/AMI-0.0.1/MC/deleteMeterManufacturer";

  // Columns for Ant Design Table
  const columns = [
    {
      title: "Manufacturer Name",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <span
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => {
            console.log("Selected Manufacturer:", record);
            onManfacuturer(record);
          }}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Code",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteManufacturer(record.id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];

  // Delete a manufacturer by ID
  const deleteManufacturer = async (id) => {
    try {
      console.log("Deleting manufacturer with ID:", id);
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

      const token = (await tokenResponse.json()).access_token;
      console.log("Token received for delete:", token);

      const res = await fetch(`${deleteUrlBase}/${id}/Admin`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to delete");

      const updated = data.filter((item) => item.id !== id);
      setData(updated);
      setFilteredData(updated);
      alert("Deleted successfully");
    } catch (err) {
      console.error("Error deleting manufacturer:", err);
      alert("Failed to delete manufacturer.");
    }
  };

  // Fetch initial data on mount
  const fetchData = async () => {
    setLoading(true);
    console.log("Fetching meter manufacturer data...");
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

      const token = (await tokenResponse.json()).access_token;
      console.log("Token received for fetch:", token);

      const res = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      console.log("Fetched data:", json.data);
      setData(json.data);
      setFilteredData(json.data);
    } catch (err) {
      console.error("Error fetching manufacturers:", err);
      alert("Failed to fetch manufacturers.");
    } finally {
      setLoading(false);
    }
  };

  // Export data to Excel
  const exportExcel = async () => {
    console.log("Exporting to Excel...");
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Manufacturers");

    worksheet.addRow(["Manufacturer Name", "Code"]).font = { bold: true };
    filteredData.forEach((row) => worksheet.addRow([row.name, row.code || ""]));

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "MeterManufacturers.xlsx");
  };

  // Export data to CSV
  const exportCSV = () => {
    console.log("Exporting to CSV...");
    const csvContent = [
      "Manufacturer Name,Code",
      ...filteredData.map((row) => `${row.name},${row.code || ""}`),
    ].join("\n");
    saveAs(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }), "MeterManufacturers.csv");
  };

  // Export data to PDF
  const exportPDF = () => {
    console.log("Exporting to PDF...");
    const doc = new jsPDF();
    doc.text("Meter Manufacturers", 14, 10);
    doc.autoTable({
      head: [["Manufacturer Name", "Code"]],
      body: filteredData.map((row) => [row.name, row.code || ""]),
    });
    doc.save("MeterManufacturers.pdf");
  };

  // Search filter
  const handleSearch = (value) => {
    console.log("Search keyword:", value);
    const keyword = value.toLowerCase();
    setSearchKey(keyword);
    setCurrentPage(1);
    setFilteredData(
      keyword
        ? data.filter((item) =>
          [item.name, item.code].some((val) => val?.toLowerCase().includes(keyword))
        )
        : data
    );
  };

  // Pagination data slice
  const total = filteredData.length;
  const start = (currentPage - 1) * pageSize;
  const pagedData = filteredData.slice(start, start + pageSize);

  useEffect(() => {
    fetchData(); // Fetch data when component mounts
  }, []);

  return (
    <div className="boarder-container">
      <Form />
      <div className="custom-flex-container">
        {/* Export and search buttons */}
        <div className="custom-flex-center">
          <AntButton
            size="sm" className="export-excel-button" onClick={exportExcel}>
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

        {/* New button */}
        <AntButton
          size="sm"
          className="new-button"
          onClick={() => onNewTab?.() || console.log("New button clicked")}
        >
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

export default MeterManufacturerList;
