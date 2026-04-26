import React, { useState, useEffect, Fragment } from "react";
import {
  Row,
  Col,
  Button,
  Table,
  Input,
  DatePicker,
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
import { useSelector } from "react-redux";
// import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const HighUsageReport = () => {
  const [fromDate, setFromDate] = useState(dayjs());
  const [threshold, setThreshold] = useState("");
  const [fromDateString, setFromDateString] = useState("");
  const [data, setData] = useState([]);
  const [date, setDate] = useState(dayjs());
  const [paginatedData, setPaginatedData] = useState([]); // ✅ For table display
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const {
    officeid,
    substation,
    feeder,
    dtr,
    consumerNetwork,
    meterNumber,
    viewType,
  } = useSelector((state) => state.network);

  // ✅ Get Hierarchy Params
  const getHierarchyParams = () => {
    if (meterNumber && viewType === "network")
      return { HirerachyType: "Network", Network: meterNumber };
    if (consumerNetwork && viewType === "network")
      return { HirerachyType: "Network", Network: consumerNetwork };
    if (dtr && viewType === "network")
      return { HirerachyType: "Network", Network: dtr };
    if (feeder && viewType === "network")
      return { HirerachyType: "Network", Network: feeder };
    if (substation && viewType === "network")
      return { HirerachyType: "Network", Network: substation };
    if (viewType === "network")
      return { HirerachyType: "Network", Network: "ALL" };
    return { HirerachyType: "Office", Network: "ALL" };
  };

  // ✅ Table Columns
  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "OfficeName", dataIndex: "OfficeName", key: "OfficeName", align: "left" },
    { title: "Substation", dataIndex: "Substation", key: "Substation", align: "left" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder", align: "left" },
    { title: "DTRName", dataIndex: "DTRName", key: "DTRName", align: "left" },
    { title: "MeterNumber", dataIndex: "MeterNumber", key: "MeterNumber", align: "left" },
    { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name", align: "left" },
    { title: "Customer Account No", dataIndex: "Customer Account No", key: "Customer Account No", align: "left" },
    { title: "Address1", dataIndex: "Address1", key: "Address1", align: "left" },
    { title: "METERTYPE", dataIndex: "METERTYPE", key: "METERTYPE", align: "left" },
    { title: "CategoryName", dataIndex: "CategoryName", key: "CategoryName", align: "left" },
    { title: "Tariff", dataIndex: "Tariff", key: "Tariff", align: "left" , render: (text) => text ?? "-"},
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load", align: "left" },
    { title: "Month Name1", dataIndex: "Month Name1", key: "Month Name1", align: "left" },
    { title: "Month1", dataIndex: "Month1", key: "Month1", align: "left" },
    { title: "Month Name2", dataIndex: "Month Name2", key: "Month Name2", align: "left" },
    { title: "Month2", dataIndex: "Month2", key: "Month2", align: "left" },
    { title: "Month Name3", dataIndex: "Month Name3", key: "Month Name3", align: "left" },
    { title: "Month3", dataIndex: "Month3", key: "Month3", align: "left" },
    { title: "Present Month", dataIndex: "Present Month", key: "Present Month", align: "left" },
    { title: "Average", dataIndex: "Average", key: "Average", align: "left" },
    { title: "Thres", dataIndex: "Thres", key: "Thres", align: "left" },
    { title: "High Thres1", dataIndex: "High Thres1", key: "High Thres1", align: "left" },
  ];

  useEffect(() => {
    const today = dayjs();
    setFromDate(today);
    setFromDateString(today.format("MMM-YYYY"));
  }, []);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  // ✅ Fetch Grid Data — Get All Records
  const fetchGridData = async () => {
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

      const { HirerachyType, Network } = getHierarchyParams();
      const formattedMonth = date ? date.format("01-MMM-YYYY") : dayjs().format("DD-MMM-YYYY");
      const apiUrl = `/api/server5/MDMS-0.0.1/WS/Exception/getHighUsageReportDetails?HirerachyType=${HirerachyType}&Network=${Network}&Month=${formattedMonth}&OfficeId=${officeid}&Threshold=${threshold}`;

      const dataResponse = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      if (!dataResponse.ok) throw new Error("Failed to fetch data");
      const responseData = await dataResponse.json();

      const records = responseData.data || [];
      setData(records);
      setTotalRecords(records.length);

      // ✅ Set paginated data for table
      setPaginatedData(records.slice(0, pageSize));
      setCurrentPage(1);

      if (records.length === 0) {
        setLoadingStatus("Data Not Found");
      }
    } catch (err) {
      console.error(err.message);
      setLoadingStatus("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle Pagination Change
  const handlePaginationChange = (page, size) => {
    setCurrentPage(page);
    setPageSize(size);
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;
    setPaginatedData(data.slice(startIndex, endIndex));
  };

  // ✅ Export CSV
  const exportCSV = async () => {
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "HighUsageReport.csv");
  };

  // ✅ Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("High Usage Report");
  
    const headers = columns.map((col) => col.title);
  
    // ✅ Title Row
    const title = `High Usage Report on ${dayjs().format("MMM-YYYY")}`;
    const titleRow = worksheet.addRow([title]);
  
    // ✅ Merge Title Cells
    worksheet.mergeCells(`A1:${String.fromCharCode(64 + headers.length)}1`);
  
    // ✅ Style Title Row
    titleRow.font = { size: 11, bold: true }; // Bold & Bigger Font
    titleRow.alignment = { horizontal: "center", vertical: "middle" }; // Center Align
    titleRow.height = 25; // Optional: Make Title Row Taller
  
    // ✅ Header Row
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: "center", vertical: "middle" };
  
    // ✅ Data Rows
    data.forEach((row) => {
      worksheet.addRow(columns.map((col) => row[col.dataIndex] ?? ""));
    });
  
    // ✅ Adjust Column Width
    worksheet.columns.forEach((col) => (col.width = 20));
  
    // ✅ Generate & Save File
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "HighUsageReport.xlsx"
    );
  };
  
  const exportPDF = async () => {
    const doc = new jsPDF({ orientation: "landscape" });
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));
    doc.text(`High Usage Report  on ${dayjs().format("MMM-YYYY")}`, 150, 20);
    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [62, 92, 118], textColor: 255 },
    });
    doc.save("HighUsageReport.pdf");
  };
  
  return (
    <Fragment>
      <div style={{ padding: "5px" }}>
        <NetworkHeirarichy />
        <div style={{ marginTop: "12px", marginLeft: "5px" }}>
          <Row gutter={16} wrap align="middle">
            <Col span={8}>
              <FloatingFormItem
                label={
                  <>
                    <span className="text-danger">*</span> Threshold
                  </>
                }
                value={threshold}
              >
                <Input
                  type="text"
                  value={threshold}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*$/.test(value)) {
                      setThreshold(value);
                    }
                  }}
                  onKeyPress={(e) => {
                    if (!/[0-9]/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  style={{ height: 40 }}
                />
              </FloatingFormItem>
            </Col>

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

            <Col
              span={8}
              className="mb-3 d-flex justify-content-center"
              xs={24}
              sm={12}
              md={6}
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  setLoadingStatus("Loading Data");
                  fetchGridData();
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
            <div
              className="d-flex align-items-center"
              style={{ margin: "10px 0 5px 10px" }}
            >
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
                <div
                  style={{
                    border: "1px solid #f0f0f0",
                    borderRadius: 4,
                    marginLeft: "-23px",
                    marginRight: "-14px",
                  }}
                  className="pdf_export"
                >
                  <Table
                    columns={columns}
                    dataSource={paginatedData}
                    rowKey="SNo"
                    bordered
                    size="small"
                    pagination={false} // ✅ Disable default pagination
                    className="custom-pagination-table"
                    scroll={{ x: "max-content" }}
                    loading={loading}
                  />

                  {/* ✅ Custom Footer with Pagination */}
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
                      Showing Entities{" "}
                      {Math.min((currentPage - 1) * pageSize + 1, totalRecords)} to{" "}
                      {Math.min(currentPage * pageSize, totalRecords)} of {totalRecords}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={totalRecords}
                        showSizeChanger
                        simple
                        showLessItems
                        pageSizeOptions={["10", "20", "30", "50"]}
                        onChange={handlePaginationChange}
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

export default HighUsageReport;
