import React, { useState } from "react";
import { Table, Button as AntButton, Input } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const UserDetailsReport = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchKey, setSearchKey] = useState("");

  // API URLs
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const dataUrl = "/api/server2/AMI-0.0.1/MC/getUserDetailsReportDetails";

  // Columns for Table
  const columns = [
    { title: "Employee Code", dataIndex: "EmployeeCode", key: "EmployeeCode" },
    { title: "Employee Name", dataIndex: "EmployeeName", key: "EmployeeName" },
    { title: "Designation", dataIndex: "Designation", key: "Designation" },
    { title: "User ID", dataIndex: "UserID", key: "UserID" },
    { title: "Role", dataIndex: "Role", key: "Role" },
    { title: "Email", dataIndex: "Email", key: "Email" },
    { title: "Mobile No", dataIndex: "MobileNo", key: "MobileNo" },
    { title: "Reporting Office", dataIndex: "ReportingOffice", key: "ReportingOffice" },
    { title: "Status", dataIndex: "Status", key: "Status" },
    { title: "RN", dataIndex: "RN", key: "RN" },
  ];

  // Fetch Data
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
      console.log("Fetched user details:", json.data);

      const arr = Array.isArray(json.data)
        ? json.data
        : json.data
        ? [json.data]
        : [];

      setData(arr);
      setFilteredData(arr);
      setCurrentPage(1);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to fetch user details.");
    } finally {
      setLoading(false);
    }
  };

  // Global search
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

  // Pagination logic
  const total = filteredData.length;
  const start = (currentPage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  const pagedData = filteredData.slice(start, end);

  // Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("User Details");

    sheet.addRow([
      "Employee Code",
      "Employee Name",
      "Designation",
      "User ID",
      "Role",
      "Email",
      "Mobile No",
      "Reporting Office",
      "Status",
      "RN",
    ]).font = { bold: true };

    filteredData.forEach((row) =>
      sheet.addRow([
        row.EmployeeCode,
        row.EmployeeName,
        row.Designation,
        row.UserID,
        row.Role,
        row.Email,
        row.MobileNo,
        row.ReportingOffice,
        row.Status,
        row.RN,
      ])
    );

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "UserDetails.xlsx"
    );
  };

  // Export CSV
  const exportCSV = () => {
    const csv = [
      [
        "Employee Code",
        "Employee Name",
        "Designation",
        "User ID",
        "Role",
        "Email",
        "Mobile No",
        "Reporting Office",
        "Status",
        "RN",
      ],
      ...filteredData.map((r) => [
        r.EmployeeCode,
        r.EmployeeName,
        r.Designation,
        r.UserID,
        r.Role,
        r.Email,
        r.MobileNo,
        r.ReportingOffice,
        r.Status,
        r.RN,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    saveAs(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      "UserDetails.csv"
    );
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("User Details Report", 14, 10);

    doc.autoTable({
      head: [
        [
          "Employee Code",
          "Employee Name",
          "Designation",
          "User ID",
          "Role",
          "Email",
          "Mobile No",
          "Reporting Office",
          "Status",
          "RN",
        ],
      ],
      body: filteredData.map((r) => [
        r.EmployeeCode,
        r.EmployeeName,
        r.Designation,
        r.UserID,
        r.Role,
        r.Email,
        r.MobileNo,
        r.ReportingOffice,
        r.Status,
        r.RN,
      ]),
    });

    doc.save("UserDetails.pdf");
  };

  return (
    <div className="boarder-container">
      <Form className="p-2">
        <Row className="mb-2">
          <Col md={12} className="d-flex justify-content-center">
            <AntButton size="sm" className="submit-button" onClick={fetchData}>
              Submit
            </AntButton>
          </Col>
        </Row>
      </Form>

      {filteredData.length > 0 && (
        <>
          {/* Top bar */}
          <div className="custom-flex-container">
            <div className="custom-flex-center">
              <AntButton
                size="sm"
                className="export-excel-button"
                onClick={exportExcel}
              >
                Excel
              </AntButton>
              <AntButton
                size="sm"
                className="export-csv-button"
                onClick={exportCSV}
              >
                CSV
              </AntButton>
              <AntButton
                size="sm"
                className="export-pdf-button"
                onClick={exportPDF}
              >
                PDF
              </AntButton>

              {/* Search input */}
              <Input
                placeholder="Search..."
                value={searchKey}
                onChange={(e) => handleSearch(e.target.value)}
                className="custom-search-input"
              />
            </div>
          </div>

          {/* Table */}
          <div className="cmds-tables">
            <Table
              bordered
              size="small"
              loading={loading}
              columns={columns}
              dataSource={pagedData}
              rowKey={(r, i) => i}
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
            />
          </div>
        </>
      )}
    </div>
  );
};

export default UserDetailsReport;
