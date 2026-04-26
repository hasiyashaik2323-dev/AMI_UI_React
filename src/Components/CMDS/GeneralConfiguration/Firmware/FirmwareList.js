import React, { useState, useEffect } from "react";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Form } from "react-bootstrap";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import "../../../CMDS/CMDS.css";

const FirmwareList = ({ onFirmwareClick, onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getAllFepFirmwareMList";
  const deleteUrlBase = "/api/server2/AMI-0.0.1/MC/deleteFepFirmwareM";

  const columns = [
    {
      title: "Field Make",
      dataIndex: "FieldMake",
      key: "FieldMake",
    },
    {
      title: "Meter Make",
      dataIndex: "MeterMake",
      key: "MeterMake",
    },
    {
      title: "Meter Type",
      dataIndex: "MeterType",
      key: "MeterType",
    },
    {
      title: "Firmware Type",
      dataIndex: "FirmwareType",
      key: "FirmwareType",
    },
    {
      title: "File Name",
      dataIndex: "FileName",
      key: "FileName",
      render: (text, record) => (
        <span
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => onFirmwareClick?.(record)}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Field Device Type",
      dataIndex: "FieldDeviceType",
      key: "FieldDeviceType",
    },
    {
      title: "Firmware Version",
      dataIndex: "FirmwareVersion",
      key: "FirmwareVersion",
    },
    {
      title: "",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteFirmware(record.id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];

  const deleteFirmware = async (id) => {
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
      console.error("Fetch error:", err);
      alert("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Firmware List");
    worksheet.addRow([
      "Field Make",
      "Meter Make",
      "Meter Type",
      "Firmware Type",
      "File Name",
      "Field Device Type",
      "Firmware Version",
    ]).font = { bold: true };
    filteredData.forEach((row) => {
      worksheet.addRow([
        row.FieldMake,
        row.MeterMake,
        row.MeterType,
        row.FirmwareType,
        row.FileName,
        row.FieldDeviceType,
        row.FirmwareVersion,
      ]);
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "FirmwareList.xlsx");
  };

  const exportCSV = () => {
    const csvContent = [
      "Field Make,Meter Make,Meter Type,Firmware Type,File Name,Field Device Type,Firmware Version",
      ...filteredData.map((row) =>
        [
          row.FieldMake,
          row.MeterMake,
          row.MeterType,
          row.FirmwareType,
          row.FileName,
          row.FieldDeviceType,
          row.FirmwareVersion,
        ].join(",")
      ),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "FirmwareList.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Firmware List", 14, 10);
    const tableRows = filteredData.map((row) => [
      row.FieldMake,
      row.MeterMake,
      row.MeterType,
      row.FirmwareType,
      row.FileName,
      row.FieldDeviceType,
      row.FirmwareVersion,
    ]);
    doc.autoTable({
      head: [
        [
          "Field Make",
          "Meter Make",
          "Meter Type",
          "Firmware Type",
          "File Name",
          "Field Device Type",
          "Firmware Version",
        ],
      ],
      body: tableRows,
    });
    doc.save("FirmwareList.pdf");
  };

  const handleSearch = (value) => {
    const keyword = value.toLowerCase();
    setSearchKey(keyword);
    setCurrentPage(1);
    if (!keyword) {
      setFilteredData(data);
    } else {
      const filtered = data.filter((item) =>
        Object.values(item).some((val) =>
          (val || "").toString().toLowerCase().includes(keyword)
        )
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

      <div className="cmds-tables">
        <Table
          bordered
          size="small"
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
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
          loading={loading}
        />
      </div>
    </div>
  );
};

export default FirmwareList;
