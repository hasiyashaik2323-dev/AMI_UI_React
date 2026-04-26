import React, { useState, useEffect, Fragment } from "react";
import {
  DatePicker,
  Row,
  Col,
  Button,
  Table,
  Pagination,
  Input,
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

const SuspectedMeterReport = () => {
  const [fromDate, setFromDate] = useState(dayjs());
  const [notCommunicatedDays, setNotCommunicatedDays] = useState("");
  const [fromDateString, setFromDateString] = useState("");
  const [data, setData] = useState([]);
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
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

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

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

  // ✅ Table Columns - Left Aligned
  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "OfficeName", dataIndex: "OfficeName", key: "OfficeName", align: "left" },
    { title: "SSName", dataIndex: "SSName", key: "SSName", align: "left" },
    { title: "Feeder Name", dataIndex: "Feeder Name", key: "Feeder Name", align: "left" },
    { title: "DTRName", dataIndex: "DTRName", key: "DTRName", align: "left" },
    { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name", align: "left" },
    { title: "Customer Account No", dataIndex: "Customer Account No", key: "Customer Account No", align: "left" },
    { title: "MeterNumber", dataIndex: "MeterNumber", key: "MeterNumber", align: "left" },
    { title: "Meter Make", dataIndex: "Meter Make", key: "Meter Make", align: "left" },
    { title: "METERTYPE", dataIndex: "METERTYPE", key: "METERTYPE", align: "left" },
    { title: "Category", dataIndex: "Category", key: "Category", align: "left" , render: (text) => text ?? "-" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load", align: "left" },
    { title: "MF", dataIndex: "MF", key: "MF", align: "left" , render: (text) => text ?? "-" },
    { title: "VT Ratio Numerator", dataIndex: "VT Ratio Numerator", key: "VT Ratio Numerator", align: "left" , render: (text) => text ?? "-"  },
    { title: "CT Ratio Numerator", dataIndex: "CT Ratio Numerator", key: "CT Ratio Numerator", align: "left"  , render: (text) => text ?? "-" },
    { title: "Instantaneous Data", dataIndex: "Instantaneous Data", key: "Instantaneous Data", align: "left" },
    { title: "Ticket Number", dataIndex: "Ticket Number", key: "Ticket Number", align: "left" },
    { title: "Complaint Status", dataIndex: "Complaint Status", key: "Complaint Status", align: "left" },
    { title: "Complaint Creation Date", dataIndex: "Complaint Creation Date", key: "Complaint Creation Date", align: "left" },
    { title: "Status", dataIndex: "Status", key: "Status", align: "left" },
    { title: "Last Commission Date", dataIndex: "Last Commission Date", key: "Last Commission Date", align: "left", render: (text) => text ?? "-" },
    { title: "Duration", dataIndex: "Duration", key: "Duration", align: "left" , render: (text) => text ?? "-"},
  ];

  useEffect(() => {
    const today = dayjs();
    setFromDate(today);
    setFromDateString(today.format("MMM-YYYY"));
  }, []);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  // ✅ Fetch Grid Data with Proper Pagination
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

      const { HirerachyType, Network } = getHierarchyParams();
      const startIndex = (page - 1) * pageSize;

      const apiUrl = `/api/server5/MDMS-0.0.1/WS/Exception/getSuspectedMeterReportDetails?HirerachyType=${HirerachyType}&Network=${Network}&NotCommunicatedDays=${notCommunicatedDays}&OfficeId=${officeid}&TOTAL_COUNT=2438&draw=2&length=2438&start=${startIndex}`;

      const dataResponse = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      if (!dataResponse.ok) throw new Error("Failed to fetch data");
      const responseData = await dataResponse.json();

      // ✅ API Pagination or Client-Side Fallback
      const total = responseData.recordsTotal || responseData.totalCount || responseData.total || 0;

      let records = responseData.data || [];
      if (records.length > pageSize) {
        // If API returns all records, we slice manually
        records = records.slice(startIndex, startIndex + pageSize);
      }

      setData(records);
      setPagination({ current: page, pageSize, total });
      setTotalRecords(total);
      setCurrentPage(page);
      setPageSize(pageSize);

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

  // ✅ Export CSV
  const exportCSV = async () => {
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "SuspectedMeterReport.csv");
  };

  // ✅ Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Suspected Meter Report");
    const headers = columns.map((col) => col.title);
    worksheet.addRow([`Suspected Meter Report on ${dayjs().format("MMM-YYYY")}`]);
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
      "SuspectedMeterReport.xlsx"
    );
  };

  // ✅ Export PDF
  const exportPDF = async () => {
    const doc = new jsPDF({ orientation: "landscape",format:"a3", });
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));
    doc.text(`Suspected Meter Report on ${dayjs().format("MMM-YYYY")}`, 150, 20);
    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [62, 92, 118], textColor: 255 },
    });
    doc.save("SuspectedMeterReport.pdf");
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
                    <span className="text-danger">*</span> Not Communicated Days
                  </>
                }
                value={notCommunicatedDays}
              >
                <Input
                  type="text"
                  value={notCommunicatedDays}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*$/.test(value)) {
                      setNotCommunicatedDays(value);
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
                >
                  <Table
                    columns={columns}
                    dataSource={data}
                    rowKey="SNo"
                    bordered
                    size="small"
                    pagination={false}
                    className="custom-pagination-table"
                    scroll={{ x: "max-content" }}
                    loading={loading}
                  />

                  {/* ✅ Custom Footer */}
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
                        onChange={(page, size) => {
                          setCurrentPage(page);
                          setPageSize(size);
                          fetchGridData(page, size);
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

export default SuspectedMeterReport;
