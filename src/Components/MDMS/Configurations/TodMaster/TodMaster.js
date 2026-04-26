import React, { useState, useEffect } from "react";
import { Table, Button, Popconfirm, Typography, Pagination } from "antd";
import { TrashFill, Download } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DownloadOutlined } from '@ant-design/icons';

const { Text } = Typography;

const TodMasterList = ({ ontodName, onNewTab }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
  const dataUrl = "/api/server5/MDMS-0.0.1/WS/getTodMasterDetails";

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
    const result = await response.json();
    return result.access_token;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = await fetchToken();
      const res = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setData(json.data);
      setFilteredData(json.data);
      setPagination((prev) => ({
        ...prev,
        total: json.data.length,
      }));
    } catch (error) {
      console.error("Fetch error:", error);
      alert("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  const deleteTod = async (id) => {
    try {
      const token = await fetchToken();
      const res = await fetch(`/api/server5/MDMS-0.0.1/WS/deleteTodMaster/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to delete");

      const updatedData = data.filter((item) => item.id !== id);
      setData(updatedData);
      setFilteredData(updatedData);
      setPagination((prev) => ({
        ...prev,
        total: updatedData.length,
      }));
      alert("Deleted successfully");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete record.");
    }
  };

  const columns = [
    {
      title: <span style={{ fontSize: "13px", fontWeight: 600 }}>TOD Name</span>,
      dataIndex: "todName",
      key: "todName",
      align: "left",
      render: (text, record) => (
        <Text
          type="secondary"
          style={{ color: "blue", fontSize: "13px", cursor: "pointer" }}
          onClick={() => ontodName(record)}
        >
          {text}
        </Text>
      ),
    },
    {
      title: <span style={{ fontSize: "13px", fontWeight: 600 }}>Profile Code</span>,
      dataIndex: "profileCode",
      key: "profileCode",
      align: "left",
      render: (text) => <div style={{ fontSize: "13px" }}>{text}</div>,
    },
    {
      title: "Action",
      key: "actions",
      align: "center",
      render: (_, record) => (
        <Popconfirm title="Are you sure to delete this?" onConfirm={() => deleteTod(record.id)}>
          <TrashFill color="red" size={18} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Tod Master");
    const headerRow = worksheet.addRow(["TOD Name", "Profile Code"]);
    headerRow.font = { bold: true, size: 11 };

    filteredData.forEach((row) => {
      const dataRow = worksheet.addRow([row.todName, row.profileCode]);
      dataRow.font = { size: 11 };
    });

    worksheet.columns.forEach((col) => {
      col.width = 20;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "TodMaster.xlsx");
  };

  const exportCSV = () => {
    const header = `"TOD Name","Profile Code"`;
    const rows = filteredData.map((row) => `"${row.todName}","${row.profileCode}"`);
    const csvContent = [header, ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "TodMaster.csv");
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "A4" });
    doc.setFontSize(10);
    doc.text("Tod Master", 40, 30);
  
    const tableRows = filteredData.map((row) => [row.todName, row.profileCode]);
  
    doc.autoTable({
      head: [["TOD Name", "Profile Code"]],
      body: tableRows,
      startY: 40,
      styles: {
        fontSize: 9,
        cellPadding: 4,
        lineColor: [220, 220, 220],  // Light Gray Borders
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [62, 92, 118],  // Dark Moderate Blue Header
        textColor: 255,
        fontStyle: "bold",
        lineColor: [220, 220, 220],  // Light Gray Border for Header too
        lineWidth: 0.5,
      },
      theme: "grid",
    });
  
    doc.save("TodMaster.pdf");
  };  

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredData(data);
    } else {
      const lower = searchTerm.toLowerCase();
      const filtered = data.filter(
        (item) =>
          item.todName?.toLowerCase().includes(lower) ||
          item.profileCode?.toLowerCase().includes(lower)
      );
      setFilteredData(filtered);
    }
    setPagination((prev) => ({
      ...prev,
      current: 1,
      total: searchTerm ? filteredData.length : data.length,
    }));
  }, [searchTerm, data]);

//  const { current, pageSize } = pagination;
const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize); 

  return (
    <div className="mt-3" style={{ width: "100%", marginLeft: 9, marginRight: 17, paddingRight: 35, paddingLeft: 19 }}>
      <style>{`
      .ant-table-wrapper {
        border: none !important;
        box-shadow: none !important;
      }
    
      .ant-table-thead > tr > th {
        font-weight: 600 !important;
        font-size: 13px !important;
        background-color: #3e5c76 !important;
        color: white !important;
        border: 1px solid #d9d9d9 !important; /* Light Gray Border */
        text-align: center;
      }
    
      .ant-table-tbody > tr > td {
        font-size: 13px !important;
        border: 1px solid #d9d9d9 !important; /* Light Gray Border */
        text-align: center;
        padding-top: 4px !important;
        padding-bottom: 4px !important;
      }
    
      .ant-table table {
        border-collapse: collapse !important;
      }
    
      .ant-pagination {
        width: 100%;
        display: flex !important;
        justify-content: flex-end !important;
        margin-top: 8px;
        flex-wrap: wrap;
      }
    
      .custom-footer {
        border: 1px solid #d9d9d9; /* Footer Border Light Gray */
        border-top: none; /* Remove top border to merge with table */
        padding: 6px 8px;
        font-size: 13px;
        margin-top: -1px;
      }
  .ant-btn {
  border-radius: 4px;
  font-weight: 500;
  font-size: 13px;
  }
 
  .ant-btn svg {
  vertical-align: middle;
  margin-right: 4px;
  }
    `}</style>    

      {/* Export and NEW buttons */}
      <div className="d-flex justify-content-between align-items-center px-2 my-2 flex-wrap">
      <div className="d-flex align-items-center" style={{ marginLeft: "-6px" }}>
      <Button
        size="sm"
        icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
        style={{
          backgroundColor: "#3e5c76",
          borderColor: "#3e5c76",
          color: "white",
          borderRadius: 0,
          paddingLeft: 16,
          paddingRight: 16,
          height: "30px",
          marginRight: "8px",
        }}
        onClick={exportExcel}
      >
        Excel
      </Button>
      <Button
        size="sm"
        icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
        style={{
          backgroundColor: "#3e5c76",
          borderColor: "#3e5c76",
          color: "white",
          borderRadius: 0,
          paddingLeft: 16,
          paddingRight: 16,
          height: "30px",
          marginRight: "8px",
        }}
        onClick={exportCSV}
      >
        CSV
      </Button>
      <Button
        size="sm"
        icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
        style={{
          backgroundColor: "#3e5c76",
          borderColor: "#3e5c76",
          color: "white",
          borderRadius: 0,
          paddingLeft: 16,
          paddingRight: 16,
          height: "30px",
        }}
        onClick={exportPDF}
      >
        PDF
      </Button>
    </div>
    
    
      {/* Right side: Search input and NEW button in same row */}
      <div className="d-flex align-items-center">
        <div style={{ width: 130, marginRight: 10 }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ fontSize: "13px", padding: "4px 8px", height: "30px" }}
          />
        </div>
    
        <Button
          size="sm"
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            borderRadius: 0,
            paddingLeft: 16,
            paddingRight: 16,
            marginRight: "-7px",
            height: "30px", // same height as input
          }}
          onClick={onNewTab}
        >
          NEW
        </Button>
      </div>
    </div>
    

    <div style={{ width: "100%" }}>
    <div className="table-wrapper-with-footer">
    <Table
    columns={columns}
    dataSource={paginatedData}   // ✅ Use paginated data
    rowKey="id"
    bordered
    size="small"
    pagination={false}
    className="custom-pagination-table"
  />
  
      {/* Custom footer below table */}
      <div className="custom-footer" style={{ display: "flex", justifyContent: "space-between" }}>
        <div className="footer-left">
          Showing Entities {pageSize * (currentPage - 1) + 1} to{" "}
          {Math.min(pageSize * currentPage, pagination.total)} of {pagination.total}
        </div>
  
        <div className="footer-right">
        <Pagination
        current={currentPage}
        pageSize={pageSize}
        total={pagination.total}
        showSizeChanger
        simple
        showLessItems
        pageSizeOptions={["10", "20", "30", "50"]}
        onChange={(page, size) => {
          setCurrentPage(page);
          setPageSize(size);
        }}
      />     
        </div>
      </div>
    </div>
  </div>
    </div>
  );
};

export default TodMasterList;
