// Imports required dependencies and styles
import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import "../../../CMDS/CMDS.css";

// Component definition
const MeterMakeList = ({ onMeterManfacuturer, onNewTab }) => {
  // State variables
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // API endpoints
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/findAllMeterMakeWithMeterManfacturer";

  // Table columns definition
  const columns = [
    {
      title: "Manufacturer",
      dataIndex: "MeterManfacuturer",
      key: "MeterManfacuturer",
      render: (text, record) => (
        <span
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => {
            console.log("Clicked manufacturer:", record);
            onMeterManfacuturer(record);
          }}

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
          onConfirm={() => deleteMake(record.MakeId)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];

  // Fetches the authentication token
  const fetchToken = async () => {
    const response = await fetch(tokenUrl, {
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

    const data = await response.json();
    console.log("Token received");
    return data.access_token;
  };

  // Fetches the meter make data from the server
  const fetchData = async () => {
    console.log("Fetching meter make data...");
    try {
      const token = await fetchToken();
      const res = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      setData(json.data);
      setFilteredData(json.data);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch meter makes.");
    }
  };

  // Deletes a meter make by ID
  const deleteMake = async (MakeId) => {
    console.log("Deleting meter make with ID:", MakeId);
    try {
      const token = await fetchToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/deleteMeterMakeService/${MakeId}/pratyusha`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error("Failed to delete");

      // Remove the deleted item from the list
      const updated = data.filter((item) => item.MakeId !== MakeId);
      console.log("Remaining data after deletion:", updated);
      setData(updated);
      setFilteredData(updated);
      alert("Deleted successfully");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete item.");
    }
  };

  // Filters the data based on search keyword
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

  // Exports data to Excel
  const exportExcel = async () => {
    console.log("Exporting Excel...");
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Meter Makes");

    worksheet.addRow(["Meter Manufacturer"]).font = { bold: true };
    filteredData.forEach((row) => worksheet.addRow([row.MeterManfacuturer]));

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "MeterMakes.xlsx"
    );
  };

  // Exports data to CSV
  const exportCSV = () => {
    const csvContent = [
      "Meter Manufacturer",
      ...filteredData.map((row) => row.MeterManfacuturer),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "MeterMakes.csv");
  };

  // Exports data to PDF
  const exportPDF = () => { 
    const doc = new jsPDF();
    doc.text("Meter Manufacturers", 14, 10);

    const tableRows = filteredData.map((row) => [row.MeterManfacuturer]);

    doc.autoTable({
      head: [["Meter Manufacturer"]],
      body: tableRows,
    });

    doc.save("MeterMakes.pdf");
  };


  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  // JSX render
  return ( 
    <div className="boarder-container">
      {/* Top bar with export buttons and search */}
      <div className="custom-flex-container ">
        <div className="custom-flex-center">
          <AntButton
            size="sm"
            className="export-excel-button"
            onClick={exportExcel}
          >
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

      {/* Main table */}
      <div className="cmds-tables">

        <Table
          bordered
          size="small"
          columns={columns}
          dataSource={filteredData}
          rowKey="MakeId"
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

export default MeterMakeList;
