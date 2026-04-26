import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import ActivityCalendarCreation from "./ActivityCalendarCreation";
import ActivityCalendarUpdate from "./ActivityCalendarUpdate";

const ActivityCalendar = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showCreation, setShowCreation] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null); // ✅ new state

  const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";
  const dataUrl = "/api/server6/MDMS-0.0.1/WS/getactivityCalenderList";

  // Table columns
  const columns = [
    {
      title: "CALENDERNAME",
      dataIndex: "CALENDERNAME",
      key: "CALENDERNAME",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer", textDecoration: "underline" }}
          onClick={() => setEditingRecord(record)} // ✅ open update form
        >
          {text}
        </span>
      ),
    },
    { title: "METERMANAFACTURE", dataIndex: "METERMANAFACTURE", key: "METERMANAFACTURE" },
    { title: "METERTYPE", dataIndex: "METERTYPE", key: "METERTYPE" },
    {
      title: "Delete",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteMake(record.CALENDERNAME)}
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
    return data.access_token;
  };

  // Fetches data
  const fetchData = async () => {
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
      alert("Failed to fetch data.");
    }
  };

  // Delete record
  const deleteMake = async (calenderName) => {
    try {
      const token = await fetchToken();
      const res = await fetch(
        `/api/server6/MDMS-0.0.1/WS/deletetouDayZoneTempByCalenderName/${calenderName}`, // ✅ pass actual name
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error("Failed to delete");

      await fetchData();
      alert("Deleted successfully");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete item.");
    }
  };

  // Search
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

  // Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Activity Calendar");

    worksheet.addRow(["CALENDERNAME", "METERMANAFACTURE", "METERTYPE"]).font = {
      bold: true,
    };

    filteredData.forEach((row) =>
      worksheet.addRow([row.CALENDERNAME, row.METERMANAFACTURE, row.METERTYPE])
    );

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "ActivityCalendar.xlsx"
    );
  };

  // Export CSV
  const exportCSV = () => {
    const csvHeader = ["CALENDERNAME,METERMANAFACTURE,METERTYPE"];
    const csvRows = filteredData.map(
      (row) => `${row.CALENDERNAME},${row.METERMANAFACTURE},${row.METERTYPE}`
    );
    const csvContent = [csvHeader, ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "ActivityCalendar.csv");
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Activity Calendar", 14, 10);

    const tableHead = [["CALENDERNAME", "METERMANAFACTURE", "METERTYPE"]];
    const tableRows = filteredData.map((row) => [
      row.CALENDERNAME,
      row.METERMANAFACTURE,
      row.METERTYPE,
    ]);

    doc.autoTable({
      head: tableHead,
      body: tableRows,
    });

    doc.save("ActivityCalendar.pdf");
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="boarder-container">
      {showCreation ? (
        <ActivityCalendarCreation
          onCancel={() => setShowCreation(false)}
          onSave={() => {
            setShowCreation(false);
            fetchData();
          }}
        />
      ) : editingRecord ? ( // ✅ show update form
        <ActivityCalendarUpdate
          record={editingRecord}
          onCancel={() => setEditingRecord(null)}
          onSave={() => {
            setEditingRecord(null);
            fetchData();
          }}
        />
      ) : (
        <>
          <div className="custom-flex-container ">
            <div style={{display:'flex',justifyContent:'flex-start',gap:'10px'}}>
              <AntButton size="sm" onClick={exportExcel} className="mdms-export-buttons">
                Excel
              </AntButton>
              <AntButton size="sm" onClick={exportCSV} className="mdms-export-buttons">
                CSV
              </AntButton>
              <AntButton size="sm" onClick={exportPDF} className="mdms-export-buttons">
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
              rowKey="CALENDERNAME"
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

export default ActivityCalendar;
