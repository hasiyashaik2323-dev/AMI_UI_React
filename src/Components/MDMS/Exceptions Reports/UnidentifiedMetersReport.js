import React, { useState } from "react";
import {
  Row,
  Col,
  DatePicker,
  Button,
  message,
  Table,
  Spin,
  Pagination,
  Select,
  Input,
} from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import FloatingFormItem from "../Others/FloatingFormItem";
import { saveAs } from "file-saver";
import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import "jspdf-autotable";

const { Option } = Select;

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";
const UnidentifiedMetersUrl =
  "/api/server6/MDMS-0.0.1/WS/Exception/getUnidentifiedMetersReport";

const fetchToken = async () => {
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
  if (tokenData.access_token) return tokenData.access_token;
  throw new Error("Failed to generate token");
};

const UnidentifiedMetersReport = () => {
  const [date, setDate] = useState(null);
  const [checkName, setCheckName] = useState(null);
  const [meterNumber, setMeterNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [token, setToken] = useState("");
  const [showTable, setShowTable] = useState(false); // 🔹 New state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalEntries, setTotalEntries] = useState(0);

  const {
    officeid,
    substation,
    feeder,
    dtr,
    consumerNetwork,
    meterNumber: reduxMeterNumber,
    viewType,
  } = useSelector((state) => state.network);

  const getHierarchyParams = () => {
    if (reduxMeterNumber && viewType === "network")
      return { HirerachyType: "Network", Network: reduxMeterNumber };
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

  const fetchReportData = async (page = 1, size = pageSize) => {
    try {
      if (!date || !checkName) {
        message.warning("Please select Date and Check Name before submitting");
        return;
      }

      setLoading(true);
      const accessToken = token || (await fetchToken());
      setToken(accessToken);

      const formattedDate = dayjs(date).format("YYYYMMDD");
      const start = (page - 1) * size; // ✅ always a number

      const url = `${UnidentifiedMetersUrl}?CheckName=${checkName}&Date=${formattedDate}&MeterNumber=${meterNumber || ""}&draw=2&length=${size}&start=${start}`;

      const res = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const data = await res.json();

      if (data.status && Array.isArray(data.data)) {
        setTableData(data.data);
        setTotalEntries(data.recordsTotal || data.totalCount || 0);
        setCurrentPage(page);
        setPageSize(size);
      } else {
        setTableData([]);
        setTotalEntries(0);
        message.error("Failed to fetch data");
      }
    } catch (err) {
      console.error(err);
      message.error("Error while fetching report");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllData = async () => {
    const formattedDate = dayjs(date).format("YYYYMMDD");

    const url = `${UnidentifiedMetersUrl}?CheckName=${checkName}&Date=${formattedDate}&MeterNumber=${meterNumber || ""}&draw=1&length=5000000&start=0`;

    const res = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    return data.data || [];
  };

  const exportCSV = async () => {
    const fullData = await fetchAllData();
    const headers = columns.map((col) => col.title);
    const rows = fullData.map((row, i) => [
      i + 1,
      row.MeterNumber,
      row.CheckName,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
      "\n"
    );
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "UnidentifiedMetersReport.csv");
  };

  const exportExcel = async () => {
    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Unidentified Meters");

    const headers = columns.map((col) => col.title);

    const titleRow = worksheet.addRow([
      `Unidentified Meters Report on ${dayjs().format("DD-MMM-YYYY")}`,
    ]);
    titleRow.font = { bold: true, size: 12 };
    worksheet.mergeCells(`A1:C1`);
    worksheet.getCell("A1").alignment = { horizontal: "center" };

    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: "center" };
    });

    fullData.forEach((row, i) => {
      worksheet.addRow([i + 1, row.MeterNumber, row.CheckName]);
    });

    worksheet.columns.forEach((col) => {
      col.width = 30;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "UnidentifiedMetersReport.xlsx");
  };

  const exportPDF = async () => {
    const fullData = await fetchAllData();
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "A4",
    });

    const headers = columns.map((col) => col.title);
    const rows = fullData.map((row, i) => [
      i + 1,
      row.MeterNumber,
      row.CheckName,
    ]);

    doc.setFontSize(10);
    doc.text(
      `Unidentified Meters Report on ${dayjs().format("DD-MMM-YYYY")}`,
      400,
      30,
      { align: "center" }
    );

    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 50,
      styles: { fontSize: 8 },
      headStyles: {
        fillColor: [62, 92, 118],
        textColor: 255,
        halign: "center",
      },
      bodyStyles: { halign: "center" },
    });

    doc.save("UnidentifiedMetersReport.pdf");
  };

  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Check Name", dataIndex: "CheckName", key: "CheckName", align: "left" },
  ];

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>{`Showing Entities ${start} to ${end} of ${totalEntries}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={totalEntries}
            showSizeChanger
            simple
            showLessItems
            pageSizeOptions={["10", "20", "50", "100"]}
            onChange={(page, size) => fetchReportData(page, size ?? pageSize)}
            onShowSizeChange={(page, size) =>
              fetchReportData(page, size ?? pageSize)
            }
          />
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: "16px" }}>
      {/* 🔹 Filters Row */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        {/* Date */}
        <Col span={5}>
          <FloatingFormItem  label={<><span className="text-danger">*</span> Date</>}
                value={date}
                style={{ width: "100%" }}>
            <DatePicker
              value={date}
              onChange={(value) => setDate(value)}
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
              placeholder={null}
            />
          </FloatingFormItem>
        </Col>

        {/* Check Name Dropdown */}
        <Col span={5}>
          <FloatingFormItem label={<><span className="text-danger">*</span> Check Name</>}
                value={checkName}
                style={{ width: "100%" }}
                >
            <Select
              value={checkName}
              onChange={(value) => setCheckName(value)}
              style={{ width: "100%" }}
            >
              <Option value="MIC">MIC_CHECK</Option>
              <Option value="INMC">INMC_CHECK</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        {/* Meter Number Input */}
        <Col span={5}>
          <FloatingFormItem label="Meter Number" value={meterNumber}>
            <Input
              value={meterNumber}
              onChange={(e) => setMeterNumber(e.target.value)}
            />
          </FloatingFormItem>
        </Col>

        {/* Submit Button */}
        <Col span={4} style={{ display: "flex", alignItems: "flex-end" }}>
        <Button
        onClick={() => {
          fetchReportData(1, pageSize);
          setShowTable(true);   // 🔹 show table only after submit
        }}
        loading={loading}
        className="mdms-button"
        style={{
          backgroundColor: "#3e5c76",
          borderColor: "#3e5c76",
          color: "#fff",
          height: "43px",
          width: "100%",
          fontWeight: "500",
          fontSize: "15px",
          marginTop: "2px",
          marginBottom: "0px",
          borderRadius: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Submit
      </Button>      
        </Col>
      </Row>

      {/* 🔹 Export Buttons */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "10px",
          marginTop: "-5px",
        }}
      >
        <Button size="middle" style={buttonStyle} onClick={exportExcel}>
          <DownloadOutlined style={{ fontSize: "14px", marginRight: "6px" }} />
          Excel
        </Button>

        <Button size="middle" style={buttonStyle} onClick={exportCSV}>
          <DownloadOutlined style={{ fontSize: "14px", marginRight: "6px" }} />
          CSV
        </Button>

        <Button size="middle" style={buttonStyle} onClick={exportPDF}>
          <DownloadOutlined style={{ fontSize: "14px", marginRight: "6px" }} />
          PDF
        </Button>
      </div>

    {/* 🔹 Data Table */}
{showTable && (
  <Spin spinning={loading}>
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ overflowX: "auto" }}>
        <Table
          columns={columns}
          dataSource={tableData}
          rowKey={(record, index) => index}
          className="custom-pagination-table"
          scroll={{ x: "max-content" }}
          bordered
          pagination={false}
        />
      </div>
      <div style={{ border: "1px solid #e4d1d1ff", padding: "7px" }}>
        {renderFooter()}
      </div>
    </div>
  </Spin>
)}

    </div>
  );
};

const buttonStyle = {
    backgroundColor: "#3e5c76",
    borderColor: "#3e5c76",
    color: "white",
    borderRadius: "0px", // 🔹 Sharp edges
    padding: "0px 18px",
    height: "32px",
    fontWeight: "500",
    fontSize: "13px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

export default UnidentifiedMetersReport;
