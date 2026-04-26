import React, { useState, useEffect, Fragment } from "react";
import {
  DatePicker,
  Row,
  Col,
  Button,
  Table,
  Pagination,
} from "antd";
import FloatingFormItem from "../../Others/FloatingFormItem";
import NetworkHeirarichy from "../../NetworkHeirarichy/NetworkHeirarichy";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import ExcelJS from "exceljs";
import { DownloadOutlined } from "@ant-design/icons";

const BillingEstimation = () => {
  const [fromDate, setFromDate] = useState(dayjs());
  const [fromDateString, setFromDateString] = useState("");
  const [data, setData] = useState([]);
  const [date, setDate] = useState(dayjs());
  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "OfficeName", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "SSName", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "METERTYPE", dataIndex: "METERTYPE", key: "METERTYPE" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load" },
    { title: "DTRName", dataIndex: "DTRName", key: "DTRName" },
    { title: "Element Type", dataIndex: "ElementType", key: "ElementType" },
    { title: "Meter Phase", dataIndex: "Meter Phase", key: "Meter Phase" },
    { title: "MF", dataIndex: "MF", key: "MF" },
    { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name" },
    { title: "Category", dataIndex: "Category", key: "Category" },
    { title: "consumer Number", dataIndex: "K Number", key: "K Number" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Read Date", dataIndex: "Read Date", key: "Read Date" },
    { title: "Main KWH", dataIndex: "Main KWH", key: "Main KWH" },
    { title: "Main KVAH", dataIndex: "Main KVAH", key: "Main KVAH" },
    { title: "Main KVA", dataIndex: "Main KVA", key: "Main KVA" },
    { title: "Main KW", dataIndex: "Main KW", key: "Main KW" },
    { title: "Status", dataIndex: "Status", key: "Status" },
    { title: "Act Imp Max Dmd DT", dataIndex: "Act Imp Max Dmd DT", key: "Act Imp Max Dmd DT" },
    { title: "App Imp Max Dmd DT", dataIndex: "App Imp Max Dmd DT", key: "App Imp Max Dmd DT" },
  ];

  useEffect(() => {
    const today = dayjs();
    setFromDate(today);
    setFromDateString(today.format("MMM-YYYY"));
  }, []);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  const fetchGridData = async (page = 1, pageSize = 10) => {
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
      if (!tokenResponse.ok) throw new Error("Failed to authenticate");
      const tokenData = await tokenResponse.json();
      setAccessToken(tokenData.access_token);
      const formattedMonth = date ? date.format("YYYYMM") : dayjs().format("YYYYMM");
      const dataResponse = await fetch(
        `/api/server5/MDMS-0.0.1/WS/Exception/getBillingEstimationReportDetails?HirerachyType=Office&ConsumerFilter=&AdditionalParameters=&Month=${formattedMonth}&Network=ALL&OfficeId=100-0`,
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        }
      );

      if (!dataResponse.ok) throw new Error("Failed to fetch data");
      const responseData = await dataResponse.json();
      setData(responseData.data || []);
      setPagination((prev) => ({
        ...prev,
        current: page,
        pageSize,
        total: responseData.totalCount || responseData.recordsTotal || 0,
      }));
      if ((responseData.data || []).length === 0)
        setLoadingStatus("Data Not Found");
    } catch (err) {
      console.error(err.message);
      setLoadingStatus("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Export Functions
  const exportCSV = async () => {
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) =>
      columns.map((col) => row[col.dataIndex] ?? "")
    );

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "BillingEstimation.csv");
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Billing Estimation");

    const headers = columns.map((col) => col.title);
    worksheet.addRow([`Billing Estimation Report on ${dayjs().format("MMM-YYYY")}`]);
    worksheet.mergeCells(`A1:${String.fromCharCode(64 + headers.length)}1`);
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };

    data.forEach((row) => {
      worksheet.addRow(columns.map((col) => row[col.dataIndex] ?? ""));
    });

    worksheet.columns.forEach((col) => (col.width = 20));

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "BillingEstimation.xlsx"
    );
  };

  const exportPDF = async () => {
    const doc = new jsPDF({ orientation: "landscape" });
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));

    doc.text(`Billing Estimation Report on ${dayjs().format("MMM-YYYY")}`, 150, 20);
    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [62, 92, 118], textColor: 255 },
    });

    doc.save("BillingEstimation.pdf");
  };

  return (
    <Fragment>
      <div style={{ padding: "5px" }}>
        <NetworkHeirarichy />
        <div style={{ marginTop: "12px", marginLeft: "5px" }}>
          <Row gutter={16} wrap align="middle">
            <Col span={8} >
              <FloatingFormItem label={<><span className="text-danger">*</span> Month</>} value={fromDate}>
                <DatePicker
                  picker="month"
                  format="MMM-YYYY"
                  style={{ width: "100%", height: 40 }}
                  value={date}
                  onChange={(value) => {
                    setDate(value);
                    setFromDateString(value ? value.format("MMM-YYYY") : "");
                  }}
                  disabledDate={(current) => current && current > dayjs().endOf("month")}
                />
              </FloatingFormItem>
            </Col>

            <Col span={8}  className="mb-3 d-flex justify-content-center"
            xs={24}
            sm={12}
            md={6}
            style={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}
          >
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  setLoadingStatus("Loading Data");
                  fetchGridData(1, pagination.pageSize);
                }}
                className="mdms-button"
                style={{ marginTop: 5, width: "100px" }}
              >
                Submit
              </Button>
            </Col>
          </Row>
        </div>

        {data.length > 0 ? (
          <div>
            {/* ✅ Export Buttons */}
            <div className="d-flex align-items-center" style={{ margin: "10px 0 5px 10px" }}>
              <Button size="small" style={buttonStyle} onClick={exportExcel}>
                <DownloadOutlined style={{ fontSize: "12px", marginRight: "4px" }} /> Excel
              </Button>
              <Button size="small" style={buttonStyle} onClick={exportCSV}>
                <DownloadOutlined style={{ fontSize: "12px", marginRight: "4px" }} /> CSV
              </Button>
              <Button size="small" style={buttonStyle} onClick={exportPDF}>
                <DownloadOutlined style={{ fontSize: "12px", marginRight: "4px" }} /> PDF
              </Button>
            </div>

            <Row>
            <div
              style={{
                width: "100%",
                marginLeft: 13,
                marginRight: 15,
                paddingRight: 33,
                paddingLeft: 19,
              }}
            >
            <div style={{ border: "1px solid #f0f0f0", borderRadius: 4 ,marginLeft: "-23px",marginRight: "-14px"}}>
              <Table
              columns={columns}
              dataSource={data.slice(
                (currentPage - 1) * pageSize,
                currentPage * pageSize
              )}
              rowKey="SNo"
              bordered
              size="small"
              pagination={false}
              className="custom-pagination-table"
              scroll={{ x: "max-content" }} // ✅ Added horizontal scroll
            />
            
            {/* Custom footer inside the same border */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 16px",
                borderTop: "1px solid #f0f0f0",
                background: "#fff",
              }}
            >
              <div style={{ fontSize: 13 }}>
                {data.length > 0 ? (
                  <>
                    Showing Entities{" "}
                    {Math.min((currentPage - 1) * pageSize + 1, data.length)} to{" "}
                    {Math.min(currentPage * pageSize, data.length)} of {data.length}
                  </>
                ) : (
                  "No records found"
                )}
              </div>
            
              {/* Pagination aligned with 1/27 before 10/page */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={data.length}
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
          </Row>
          </div>
        ) : (
          <Row>
            <Col md={10} className="text-center text-danger mx-auto m-2">
              {loadingStatus}
            </Col>
          </Row>
        )}
      </div>
    </Fragment>
  );
};

const buttonStyle = {
    backgroundColor: "#3e5c76",
    borderColor: "#3e5c76",
    color: "white",
    borderRadius: 0,
    paddingLeft: 16,
    paddingRight: 16,
    height: "30px",
    marginRight: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };
  
  const submitButtonStyle = {
    backgroundColor: "#3e5c76",
    borderColor: "#3e5c76",
    width: "50%",
    height: "38px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

export default BillingEstimation;
