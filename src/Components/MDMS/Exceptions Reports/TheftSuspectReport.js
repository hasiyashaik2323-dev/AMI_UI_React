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
import FloatingFormItem from "../Others/FloatingFormItem";
import NetworkHeirarichy from "../NetworkHeirarichy/NetworkHeirarichy";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import ExcelJS from "exceljs";
import { DownloadOutlined } from "@ant-design/icons";
import { useSelector } from "react-redux";
import html2canvas from "html2canvas";

const TheftSuspectReport = () => {
  const [threshold, setThreshold] = useState("");
  const [fromDateString, setFromDateString] = useState("");
  const [data, setData] = useState([]);
  const [date, setDate] = useState(dayjs());
  const [paginatedData, setPaginatedData] = useState([]); // ✅ For table display
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs());
  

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
    { title: "Month", dataIndex: "Month", key: "Month", align: "left" },
    { title: "Consumer meter Number", dataIndex: "Meter Number", key: "Meter Number", align: "left" },
    { title: "Current month consumption", dataIndex: "Current Month Consumption", key: "Current Month Consumption", align: "left" },
    { title: "Previous Month Consumption", dataIndex: "Previous Month Consumption", key: "Previous Month Consumption", align: "left" },
    { title: "Last year same month Consumption", dataIndex: "Last Year Same Month Consumption", key: "Last Year Same Month Consumption", align: "left" , render: (value) => value ?? "-", },
    { title: "Critical Events Occurred during this period", dataIndex: "Critical Events Ouccred During This Period", key: "Critical Events Ouccred During This Period", align: "left" },
  ];

  useEffect(() => {
    const today = dayjs();
    setFromDate(today);
    setFromDateString(today.format("MMM-YYYY"));
  }, []);

  const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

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
      const fromMonth = fromDate ? fromDate.format("MMM-YYYY") : dayjs().format("MMM-YYYY");
      const toMonth = toDate ? toDate.format("MMM-YYYY") : dayjs().format("MMM-YYYY");
      
      const apiUrl = `/api/server6/MDMS-0.0.1/WS/Exception/getTheftSuspectReport?HirerachyType=${HirerachyType}&Network=${Network}&FromMonth=${fromMonth}&Office=${officeid}&ToMonth=${toMonth}`;
      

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
    saveAs(blob, "TheftSuspectReport.csv");
  };

  // ✅ Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("High Usage Report");
  
    const headers = columns.map((col) => col.title);
  
    // ✅ Title Row
    const title = `Theft Suspect Report on ${dayjs().format("MMM-YYYY")}`;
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
      "TheftSuspectReport.xlsx"
    );
  };
  
  const exportPDF = async () => {
    const doc = new jsPDF({ orientation: "landscape" });
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));
    doc.text(`Theft Suspect Report  on ${dayjs().format("MMM-YYYY")}`, 150, 20);
    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [62, 92, 118], textColor: 255 },
    });
    doc.save("TheftSuspectReport.pdf");
  };
  
  return (
    <Fragment>
      <div style={{ padding: "5px" }}>
        <NetworkHeirarichy />
        <div style={{ marginTop: "12px", marginLeft: "5px" }}>
          <Row gutter={16} wrap align="middle">
          <Col span={8}>
          <FloatingFormItem label={<><span className="text-danger">*</span>From Month</>} value={fromDate}>
            <DatePicker
              picker="month"
              format="MMM-YYYY"
              style={{ width: "100%", height: 40 }}
              value={fromDate}
              onChange={(value) => {
                setFromDate(value);
                setFromDateString(value ? value.format("MMM-YYYY") : "");
              }}
              disabledDate={(current) => current && current > dayjs().endOf("month")}
            />
          </FloatingFormItem>
        </Col>
        
        <Col span={8}>
          <FloatingFormItem label={<><span className="text-danger">*</span>To Month</>} value={toDate}>
            <DatePicker
              picker="month"
              format="MMM-YYYY"
              style={{ width: "100%", height: 40 }}
              value={toDate}
              onChange={(value) => {
                setToDate(value);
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

export default TheftSuspectReport;
