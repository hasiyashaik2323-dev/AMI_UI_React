import React, { useState, useEffect, Fragment } from "react";
import {
  DatePicker,
  Row,
  Col,
  Button,
  Table,
  Pagination,
  Input,
  Select,
} from "antd";
import FloatingFormItem from "../Others/FloatingFormItem";
import NetworkHeirarichy from "../NetworkHeirarichy/NetworkHeirarichy";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import ExcelJS from "exceljs";
import { DownloadOutlined } from "@ant-design/icons";
import { Checkbox } from "antd";
import { useSelector } from "react-redux";

const { Option } = Select;

const MonthlyNetmeteringReport = () => {
  const [fromDate, setFromDate] = useState(dayjs());
  const [readType, setreadType] = useState(null);
  const [fromDateString, setFromDateString] = useState("");
  const [data, setData] = useState([]);
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState("");
  const [date, setDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const { Group: CheckboxGroup } = Checkbox;
  const [consumerTypes, setConsumerTypes] = useState([]);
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
    { title: "SNo", dataIndex: "SNo", key: "SNo"},
    { title: "Zone", dataIndex: "Office", key: "Office", align: "left" },
    { title: "SS Name", dataIndex: "Substation", key: "Substation", align: "left" },
    { title: "Feeder Name", dataIndex: "Feeder", key: "Feeder", align: "left" },
    { title: "DTR Name", dataIndex: "DTR", key: "DTR", align: "left" },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number", align: "left" , render: (text) => text ?? "-"},
    { title: "Customer Name", dataIndex: "Name", key: "Name", align: "left" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber", align: "left" },
    { title: "Address", dataIndex: "Address", key: "Address", align: "left" },
    { title: "Category", dataIndex: "Category", key: "Category", align: "left" },
    { title: "Tariff", dataIndex: "Tariff", key: "Tariff", align: "left", render: (text) => text ?? "-" },
    { title: "VT Primary", dataIndex: "VT Primary", key: "VT Primary", align: "left" },
    { title: "CT Primary", dataIndex: "CT Primary", key: "CT Primary", align: "left" },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE", align: "left" },
    { title: "Consumer Type", dataIndex: "Type", key: "Type", align: "left" },
    { title: "Metering Mode", dataIndex: "meteringMode", key: "meteringMode", align: "left" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load", align: "left" },
    { title: "MF", dataIndex: "MF", key: "MF", align: "left" },
    { title: "Active Energy Import(kWh) Previous Month", dataIndex: "Active Energy Import Previous", key: "Active Energy Import Previous", align: "left" },
    { title: "Active Energy Import(kWh) Present Month", dataIndex: "Active Energy Import Present", key: "Active Energy Import Present", align: "left" },
    { title: "Active Energy Export(kWh) Previous Month", dataIndex: "Active Energy Export Previous", key: "Active Energy Export Previous", align: "left" },
    { title: "Active Energy Export(kWh) Present Month", dataIndex: "Active Energy Export Present", key: "Active Energy Export Present", align: "left" },
    { title: "Consumption Import (kWh)", dataIndex: "Consumption Import kWh", key: "Consumption Import kWh", align: "left" },
    { title: "Consumption Export (kWh)", dataIndex: "Consumption Export kWh", key: "Consumption Export kWh", align: "left" },
    { title: "Net Consumption(kWh)", dataIndex: "Net Consumption KWH", key: "Net Consumption KWH", align: "left" },
    { title: "Read Type", dataIndex: "Status", key: "Status", align: "left" },
  ];

  useEffect(() => {
    const today = dayjs();
    setFromDate(today);
    setFromDateString(today.format("MMM-YYYY"));
  }, []);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  // ✅ Fetch Grid Data with Proper Pagination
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
    const formattedDate = dayjs(fromDate).format("YYYYMM01");

    const ConsumerTypes1 = consumerTypes.includes("PRE") ? "PRE" : "";
    const ConsumerTypes2 = consumerTypes.includes("POST") ? "POST" : "";
    const ConsumerTypes3 = consumerTypes.includes("RE") ? "RE" : "";

    // ✅ Dynamic pagination (no TOTAL_COUNT, no hardcoded length)
    const apiUrl = `/api/server6/MDMS-0.0.1/WS/MeterParameters/getMonthlyNetMeteringReport?ConsumerTypes1=${ConsumerTypes1}&ConsumerTypes2=${ConsumerTypes2}&ConsumerTypes3=${ConsumerTypes3}&Month=${formattedDate}&HirerachyType=${HirerachyType}&Network=${Network}&Office=2000-1&ProjectCode=APDCL&ReadType=${readType}&draw=2&length=${pageSize}&start=${startIndex}`;

    const dataResponse = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!dataResponse.ok) throw new Error("Failed to fetch data");
    const responseData = await dataResponse.json();

    // ✅ Handle pagination correctly
    const total = responseData.recordsTotal || responseData.totalCount || responseData.total || 0;
    const records = responseData.data || [];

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
    saveAs(blob, "Monthly Netmetering.csv");
  };

  // ✅ Export Excel
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Monthly Netmetering Report");
  
    const headers = columns.map((col) => col.title);
  
    // 🔹 Add Title Row
    const title = `Monthly Netmetering Report on ${dayjs(fromDate).format("MMM-YYYY")}`;
    worksheet.addRow([title]);
  
    // 🔹 Merge across all header columns
    const mergeRange = `A1:${String.fromCharCode(64 + headers.length)}1`;
    worksheet.mergeCells(mergeRange);
  
    // 🔹 Style merged title cell
    const mergedCell = worksheet.getCell("A1");
    mergedCell.value = title;
    mergedCell.font = { size: 11, bold: true };
    mergedCell.alignment = { horizontal: "center", vertical: "middle" };
  
    // 🔹 Add Header Row
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: "center" };
  
    // 🔹 Apply border to header row
    headerRow.eachCell((cell) => {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      cell.alignment = { horizontal: "center", vertical: "middle" };
    });
  
    // 🔹 Add Data Rows with borders
    data.forEach((row) => {
      const newRow = worksheet.addRow(columns.map((col) => row[col.dataIndex] ?? ""));
      newRow.eachCell((cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
        cell.alignment = { vertical: "middle" };
      });
    });
  
    // 🔹 Auto-fit Column Widths
    worksheet.columns.forEach((col) => {
      let maxLength = 0;
      col.eachCell({ includeEmpty: true }, (cell) => {
        const cellValue = cell.value ? cell.value.toString() : "";
        maxLength = Math.max(maxLength, cellValue.length);
      });
      col.width = maxLength < 20 ? 20 : maxLength + 5; // min 20, else expand
    });
  
    // 🔹 Export File
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `Monthly Netmetering.xlsx`
    );
  };
  
  

// ✅ Export PDF
const exportPDF = async () => {
    const doc = new jsPDF({
      orientation: "landscape",
      format: "A3", // ✅ Set page size to A3
    });
  
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));
  
    const pageWidth = doc.internal.pageSize.getWidth();
    const title = `Monthly Netmetering Report on ${dayjs(fromDate).format("MMM-YYYY")}`;
  
    // ✅ Center title
    doc.text(title, pageWidth / 2, 20, { align: "center" });
  
    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [62, 92, 118], textColor: 255 },
    });    
    doc.save("Monthly Netmetering.pdf");
  };

  return (
    <Fragment>
      <div style={{ padding: "5px" }}>
        <NetworkHeirarichy />
        <div style={{ marginTop: "12px", marginLeft: "5px" }}>
        <Row gutter={16} wrap align="middle">
        {/* Read Types */}
        <Col span={5}>
          <FloatingFormItem
            label={
              <span>
                <span style={{ color: "red" }}>*</span> Read Types
              </span>
            }
            value={readType}
          >
            <Select
              value={readType}
              onChange={(value) => setreadType(value)}
              style={{ width: "100%" }}
            >
              <Option value="ALL">All</Option>
              <Option value="ACTUAL">Actual</Option>
              <Option value="ESTIMATED">Estimated</Option>
            </Select>
          </FloatingFormItem>
        </Col>
      
        {/* Date Picker */}
        <Col span={5}>
          <FloatingFormItem
            label={<><span style={{ color: "red" }}>*</span> Month</>}
            value={fromDate}
            style={{ width: "100%" }}
          >
          <DatePicker
          picker="month"   // ✅ Only month picker
          value={fromDate}
          onChange={(date) => {
            setFromDate(date);
            setFromDateString(date ? dayjs().format("YYYYMM01") : "");
          }}
          format="MMM-YYYY"
          placeholder=""
          style={{ width: "100%", height: 40 }}
          disabledDate={(current) => current && current > dayjs().endOf("day")}
        />        
          </FloatingFormItem>
        </Col>
      
        {/* Consumer Types */}
        <Col span={7} style={{ display: "flex", alignItems: "center" }}>
        <label style={{ marginRight: "18px", marginLeft: "80px", fontWeight: 500 }}>
  Consumer Types
</label>
          <Checkbox
            checked={consumerTypes.includes("PRE")}
            onChange={(e) => {
              const updated = e.target.checked
                ? [...consumerTypes, "PRE"]
                : consumerTypes.filter((c) => c !== "PRE");
              setConsumerTypes(updated);
            }}
            style={{ marginRight: "10px" }}
          >
            PRE
          </Checkbox>
          <Checkbox
            checked={consumerTypes.includes("POST")}
            onChange={(e) => {
              const updated = e.target.checked
                ? [...consumerTypes, "POST"]
                : consumerTypes.filter((c) => c !== "POST");
              setConsumerTypes(updated);
            }}
          >
          POST
          </Checkbox>
          <Checkbox
            checked={consumerTypes.includes("RE")}
            onChange={(e) => {
              const updated = e.target.checked
                ? [...consumerTypes, "RE"]
                : consumerTypes.filter((c) => c !== "RE");
              setConsumerTypes(updated);
            }}
          >
          RE
          </Checkbox>
        </Col>
      
        {/* Submit Button */}
        <Col span={3} style={{ display: "flex", justifyContent: "flex-end",marginLeft:"-75px" }}>
          <Button
            onClick={(e) => {
              e.preventDefault();
              setLoadingStatus("Loading Data");
              fetchGridData(1, pagination.pageSize);
            }}
            className="mdms-button"
            style={{ width: "100px", marginTop: 5 }}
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

export default MonthlyNetmeteringReport;
