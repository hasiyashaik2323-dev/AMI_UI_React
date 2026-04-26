import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";

import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import "../../../CMDS/CMDS.css";

const MeterStatusGroupList = ({ onMeterStatusGroup, onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterStatusGroupDetails";
  const deleteUrlBase = "/api/server2/AMI-0.0.1/MC/deleteMeterStatusGroup";

  const columns = [
    {
      title: "Group Name",
      dataIndex: "groupName",
      key: "groupName",
      render: (text, record) => (
        <span
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => onMeterStatusGroup(record)}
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
          onConfirm={() => deleteGroup(record.id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];

  const deleteGroup = async (id) => {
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
      console.error("Delete error:", err);
      alert("Failed to delete meter status group.");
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

      const token = (await tokenResponse.json()).access_token;

      const res = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      setData(json.data);
      setFilteredData(json.data);
    } catch (err) {
      console.error("Error fetching data:", err);
      alert("Failed to fetch meter status groups.");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Meter Status Groups");
    worksheet.addRow(["Group Name"]).font = { bold: true };
    filteredData.forEach((row) => worksheet.addRow([row.groupName]));

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "MeterStatusGroups.xlsx");
  };

  const exportCSV = () => {
    const csvContent = [
      "Group Name",
      ...filteredData.map((row) => row.groupName),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "MeterStatusGroups.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Meter Status Groups", 14, 10);
    doc.autoTable({
      head: [["Group Name"]],
      body: filteredData.map((row) => [row.groupName]),
    });
    doc.save("MeterStatusGroups.pdf");
  };

  const handleSearch = (value) => {
    const keyword = value.toLowerCase();
    setSearchKey(keyword);
    setCurrentPage(1);
    setFilteredData(
      keyword
        ? data.filter((item) => item.groupName?.toLowerCase().includes(keyword))
        : data
    );
  };

  const total = filteredData.length;
  const start = (currentPage - 1) * pageSize;
  const pagedData = filteredData.slice(start, start + pageSize);

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="boarder-container">
      {/* Top bar with export buttons and search */}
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
            className="custom-search-input"
          />
        </div>
        <AntButton size="sm" className="new-button" onClick={() => onNewTab?.()}>
          New
        </AntButton>
      </div>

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
  );
};

export default MeterStatusGroupList;
