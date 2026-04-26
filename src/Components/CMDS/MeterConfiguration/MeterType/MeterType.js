import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import "../../../CMDS/CMDS.css";

const MeterTypeList = ({ onMeterType,onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllMeterTypeDetails";
  const deleteUrlBase = "/api/server2/AMI-0.0.1/MC/deleteMeterTypeDetails";

  const columns = [
    {
      title: "Meter Type",
      dataIndex: "type",
      key: "type",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onMeterType(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Description",
      dataIndex: "wiringDescription",
      key: "wiringDescription",
    },
    {
      title: "Delete",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete this meter type?"
          onConfirm={() => deleteType(record.id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];

  const deleteType = async (id) => {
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
      console.error("Delete error:", err);
      alert("Failed to delete meter type.");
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
      alert("Failed to fetch meter types.");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Meter Types");
    worksheet.addRow(["Type", "Description"]).font = { bold: true };
    filteredData.forEach((row) => {
      worksheet.addRow([row.type, row.wiringDescription]);
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "MeterTypes.xlsx");
  };

  const exportCSV = () => {
    const csvContent = [
      "Type,Description",
      ...filteredData.map(
        (row) => `${row.type || ""},${row.wiringDescription || ""}`
      ),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "MeterTypes.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Meter Types", 14, 10);
    const tableRows = filteredData.map((row) => [
      row.type || "",
      row.wiringDescription || "",
    ]);
    doc.autoTable({
      head: [["Type", "Description"]],
      body: tableRows,
    });
    doc.save("MeterTypes.pdf");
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
          (item.type && item.type.toLowerCase().includes(keyword)) ||
          (item.wiringDescription &&
            item.wiringDescription.toLowerCase().includes(keyword))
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
    <div  className="boarder-container">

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

export default MeterTypeList;
