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
  Radio,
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

const DefectiveMetersReport = () => {
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs()); // ✅ Added To Month state
  const [readType, setreadType] = useState(null);
  const [fromDateString, setFromDateString] = useState("");
  const [reportType, setReportType] = useState("monthly"); // ✅ NEW state for Monthly / Yearly
  const [data, setData] = useState([]);
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState("");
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

  // ✅ Table Columns
  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "OfficeName", dataIndex: "OfficeName", key: "OfficeName", align: "left" },
    { title: "SubstationName", dataIndex: "SubstationName", key: "SubstationName", align: "left" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder", align: "left" },
    { title: "DTR", dataIndex: "DTR", key: "DTR", align: "left" },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number", align: "left", render: (text) => text ?? "-" },
    { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name", align: "left" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber", align: "left" },
    { title: "Address", dataIndex: "Address", key: "Address", align: "left" },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE", align: "left" },
    { title: "Category Name", dataIndex: "CategoryName", key: "CategoryName", align: "left" },
    { title: "Tariff", dataIndex: "Tariff", key: "Tariff", align: "left", render: (text) => text ?? "-" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load", align: "left" },
    { title: "Complaint Status", dataIndex: "Complaint Status", key: "Complaint Status", align: "left" },
    { title: "Site Remarks", dataIndex: "SiteRemarks", key: "SiteRemarks", align: "left" },
    { title: "Reason For Defect", dataIndex: "ReasonForDefect", key: "ReasonForDefect", align: "left" },
    { title: "Complaint Creation Date", dataIndex: "Complaint Creation Date", key: "Complaint Creation Date", align: "left" },
    { title: "Meter Installed Date", dataIndex: "Meter Installed Date", key: "Meter Installed Date", align: "left" },
    { title: "Last Communicated On", dataIndex: "Last Communicated On", key: "Last Communicated On", align: "left" },
    { title: "Source", dataIndex: "Source", key: "Source", align: "left" },
  ];

  useEffect(() => {
    const today = dayjs();
    setFromDate(today);
    setToDate(today); // ✅ initialize To Date
    setFromDateString(today.format("MMM-YYYY"));
  }, []);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  // ✅ Fetch Grid Data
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
  
      // ✅ Format parameters for API
      let apiUrl = "";
      if (reportType === "monthly") {
        const fromMonth = dayjs(fromDate).format("MMM-YYYY");
        const toMonth = dayjs(toDate).format("MMM-YYYY");
        apiUrl = `/api/server6/MDMS-0.0.1/WS/Exception/getDefectiveMetersReportDetails?FromMonth=${fromMonth}&ToMonth=${toMonth}&HirerachyType=${HirerachyType}&Network=${Network}&OfficeId=${officeid}`;
      } else {
        const fromYear = dayjs(fromDate).format("YYYY");
        const toYear = dayjs(toDate).format("YYYY");
        apiUrl = `/api/server6/MDMS-0.0.1/WS/Exception/getDefectiveMetersYearlyReportDetails?FromYear=${fromYear}&ToYear=${toYear}&HirerachyType=${HirerachyType}&Network=${Network}&OfficeId=${officeid}`;
      }
  
      const dataResponse = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
  
      if (!dataResponse.ok) throw new Error("Failed to fetch data");
      const responseData = await dataResponse.json();
  
      const records = responseData.data || [];
      
      // ✅ Always fallback to records.length (since API doesn’t return total)
      const total = records.length;      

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

  // ✅ Export CSV / Excel / PDF (unchanged)
  const exportCSV = async () => {
    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "DefectiveMetersReport.csv");
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("DefectiveMetersReport");
    const headers = columns.map((col) => col.title);

    const title = `Defective Meters Report on ${dayjs(fromDate).format(reportType === "monthly" ? "MMM-YYYY" : "YYYY")}`;
    worksheet.addRow([title]);
    const mergeRange = `A1:${String.fromCharCode(64 + headers.length)}1`;
    worksheet.mergeCells(mergeRange);
    const mergedCell = worksheet.getCell("A1");
    mergedCell.value = title;
    mergedCell.font = { size: 11, bold: true };
    mergedCell.alignment = { horizontal: "center", vertical: "middle" };

    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: "center" };
    headerRow.eachCell((cell) => {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      cell.alignment = { horizontal: "center", vertical: "middle" };
    });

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

    worksheet.columns.forEach((col) => {
      let maxLength = 0;
      col.eachCell({ includeEmpty: true }, (cell) => {
        const cellValue = cell.value ? cell.value.toString() : "";
        maxLength = Math.max(maxLength, cellValue.length);
      });
      col.width = maxLength < 20 ? 20 : maxLength + 5;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "DefectiveMetersReport.xlsx");
  };

  const exportPDF = async () => {
    const doc = new jsPDF({
      orientation: "landscape",
      format: "a3",
    });

    const headers = columns.map((col) => col.title);
    const rows = data.map((row) => columns.map((col) => row[col.dataIndex] ?? ""));
    const pageWidth = doc.internal.pageSize.getWidth();
    const title = `Defective Meters Report on ${dayjs(fromDate).format(reportType === "monthly" ? "MMM-YYYY" : "YYYY")}`;
    doc.text(title, pageWidth / 2, 20, { align: "center" });

    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [62, 92, 118], textColor: 255 },
    });
    doc.save("DefectiveMetersReport.pdf");
  };

  return (
    <Fragment>
      <div style={{ padding: "5px" }}>
        <NetworkHeirarichy />
        <div style={{ marginTop: "12px", marginLeft: "5px" }}>
          <Row gutter={16} wrap align="middle">
            {/* ✅ Radio Buttons */}
            <Col span={6}>
              <Radio.Group
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
              >
                <Radio value="monthly">Monthly</Radio>
                <Radio value="yearly">Yearly</Radio>
              </Radio.Group>
            </Col>

            {/* ✅ Date Pickers */}
           {/* ✅ Date Pickers */}
{reportType === "monthly" ? (
    <>
      <Col span={6}>
        <FloatingFormItem
          label={<><span style={{ color: "red" }}>*</span> From Month</>}
          value={fromDate}
          style={{ width: "100%" }}
        >
          <DatePicker
            picker="month"
            value={fromDate}
            onChange={(date) => setFromDate(date)}
            format="MMM-YYYY"
            style={{ width: "100%", height: 40 }}
            disabledDate={(current) => current && current > dayjs().endOf("day")}
          />
        </FloatingFormItem>
      </Col>
  
      <Col span={6}>
        <FloatingFormItem
          label={<><span style={{ color: "red" }}>*</span> To Month</>}
          value={toDate}
          style={{ width: "100%" }}
        >
          <DatePicker
            picker="month"
            value={toDate}
            onChange={(date) => setToDate(date)}
            format="MMM-YYYY"
            style={{ width: "100%", height: 40 }}
            disabledDate={(current) => current && current > dayjs().endOf("day")}
          />
        </FloatingFormItem>
      </Col>
    </>
  ) : (
    <>
      <Col span={6}>
        <FloatingFormItem
          label={<><span style={{ color: "red" }}>*</span> From Year</>}
          value={fromDate}
          style={{ width: "100%" }}
        >
          <DatePicker
            picker="year"
            value={fromDate}
            onChange={(date) => setFromDate(date)}
            format="YYYY"
            style={{ width: "100%", height: 40 }}
            disabledDate={(current) => current && current > dayjs().endOf("day")}
          />
        </FloatingFormItem>
      </Col>
  
      <Col span={6}>
        <FloatingFormItem
          label={<><span style={{ color: "red" }}>*</span> To Year</>}
          value={toDate}
          style={{ width: "100%" }}
        >
          <DatePicker
            picker="year"
            value={toDate}
            onChange={(date) => setToDate(date)}
            format="YYYY"
            style={{ width: "100%", height: 40 }}
            disabledDate={(current) => current && current > dayjs().endOf("day")}
          />
        </FloatingFormItem>
      </Col>
    </>
  )}
  

            {/* Submit Button */}
            <Col span={3} style={{ display: "flex", justifyContent: "flex-end",marginLeft:"20px" }}>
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
              <div style={{ width: "100%", marginLeft: 13, marginRight: 15, paddingRight: 33, paddingLeft: 19 }}>
                <div style={{ border: "1px solid #f0f0f0", borderRadius: 4, marginLeft: "-23px", marginRight: "-14px" }}>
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
                  {totalRecords > 0 ? (
                    <>
                      Showing Entities{" "}
                      {(currentPage - 1) * pageSize + 1} to{" "}
                      {Math.min(currentPage * pageSize, totalRecords)} of {totalRecords}
                    </>
                  ) : (
                    "No records found"
                  )}
                </div>
                
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={totalRecords}
                        onChange={(page, pageSize) => fetchGridData(page, pageSize)}
                        size="small"
                        showSizeChanger
                        simple
                        showLessitems
                        pageSizeOptions={["10", "20", "50", "100"]}
                        style={{ marginLeft: "16px" }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Row>
          </div>
        ) : (
          <div style={{ textAlign: "center", marginTop: "20px", color: "#666" }}>
            {loadingStatus}
          </div>
        )}
      </div>
    </Fragment>
  );
};

// ✅ Button Style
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
  
export default DefectiveMetersReport;
