import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import CommandGroupCreation from "./CommandGroupCreation";

const CommandGroup = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showCreation, setShowCreation] = useState(false); // New state

  const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";
  const dataUrl = "/api/server6/MDMS-0.0.1/WS/getCommandGroupConfigurationList";

  // Table columns
  const columns = [
    { title: "GroupName", dataIndex: "GroupName", key: "GroupName" },
    { title: "MeterMake", dataIndex: "MeterMake", key: "MeterMake" },
    { title: "MeterType", dataIndex: "MeterType", key: "MeterType" },
    {
      title: "Delete",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteMake(record.id)}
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
      `/api/server6/MDMS-0.0.1/WS/deletecommandGroupConfiguration/${MakeId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (!res.ok) throw new Error("Failed to delete");

    // ✅ reload table by hitting service again
    await fetchData();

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
    const worksheet = workbook.addWorksheet("Command Group Configuration");

    worksheet.addRow(["GroupName", "MeterMake", "MeterType"]).font = { bold: true };

    filteredData.forEach((row) =>
      worksheet.addRow([row.GroupName, row.MeterMake, row.MeterType])
    );

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "CommandGroup.xlsx"
    );
  };

  // Exports data to CSV
  const exportCSV = () => {
    const csvHeader = ["GroupName,MeterMake,MeterType"];
    const csvRows = filteredData.map(
      (row) => `${row.GroupName},${row.MeterMake},${row.MeterType}`
    );
    const csvContent = [csvHeader, ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "CommandGroup.csv");
  };

  // Exports data to PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Command Group Configuration", 14, 10);

    const tableHead = [["GroupName", "MeterMake", "MeterType"]];
    const tableRows = filteredData.map((row) => [
      row.GroupName,
      row.MeterMake,
      row.MeterType,
    ]);

    doc.autoTable({
      head: tableHead,
      body: tableRows,
    });

    doc.save("CommandGroup.pdf");
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="boarder-container">
      {showCreation ? (
        <CommandGroupCreation onCancel={() => setShowCreation(false)}  
        onSave={() => {
          setShowCreation(false);   // go back to main page
          fetchData();              // reload table after save
        }}
        />
      ) : (
        <>
          <div className="custom-flex-container ">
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
              className="mdms-export-buttons"
              onClick={() => setShowCreation(true)}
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
              rowKey="MakeId"
              className="custom-pagination-table"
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
        </>
      )}
    </div>
  );
};

export default CommandGroup;
