import React, { useState, useEffect } from "react";
import {
  Row,
  TreeSelect,
  Col,
  DatePicker,
  Button,
  message,
  Table,
  Spin,
  Input,
  Pagination,
  Select,
  Modal,
} from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import FloatingFormItem from "../Others/FloatingFormItem";
import NetworkHeirarchyFeeder from "./NetworkHeirarchyFeeder";
import { saveAs } from "file-saver";
import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useSelector } from "react-redux";
import html2canvas from "html2canvas";
const { Option } = Select;

const SAIFIandSAIDIReportUrl =
  "/api/server5/MDMS-0.0.1/WS/Analysis/getSaifiSaidiReport";
const officeid =
  "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";
const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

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

const keyMap = {
  title: "title",
  children: "children",
  value: "value",
  code: "code",
};

const renameKeys = (data, keyMap) => {
  return data.map((item) => {
    const newItem = {
      [keyMap.title]: item.text,
      [keyMap.value]: item.id,
      [keyMap.code]: item.code,
    };
    if (item.inc) {
      newItem[keyMap.children] = renameKeys(item.inc, keyMap);
    }
    return newItem;
  });
};

const SaifiandSaidiReport = () => {
  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [accessToken, setAccessToken] = useState("");
  const [showTable, setShowTable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(null);
  const [consType, setconsType] = useState(null);
  const [fromDate, setFromDate] = useState(dayjs());
  const [fromDateString, setFromDateString] = useState("");
  const [toDate, setToDate] = useState(dayjs());
  const [toDateString, setToDateString] = useState("");
  const [tableData, setTableData] = useState([]);
  const [token, setToken] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalEntries, setTotalEntries] = useState(0);

  // 🔹 Modal state
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [feederData, setFeederData] = useState([]);

  const {
    officeid,
    substation,
    feeder,
    dtr,
    consumerNetwork,
    meterNumber,
    viewType,
  } = useSelector((state) => state.network);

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

  const fetchReportData = async (page = 1, size = pageSize) => {
    try {
      setLoading(true);
      const accessToken = token || (await fetchToken());
      setToken(accessToken);
      const { HirerachyType, Network } = getHierarchyParams();
      const formattedFromDate =
        fromDateString || dayjs(fromDate).format("DD-MMM-YYYY");
      const formattedToDate =
        toDateString || dayjs(toDate).format("DD-MMM-YYYY");

      const url = `${SAIFIandSAIDIReportUrl}?Network=${Network}&Office=${officeid}&fromDate=${formattedFromDate}&toDate=${formattedToDate}`;

      const res = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const data = await res.json();

      if (data.status && Array.isArray(data.data)) {
        setTableData(data.data);
        setTotalEntries(
          data.recordsTotal || data.totalCount || data.data.length || 0
        );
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

  useEffect(() => {
    const fetchTokenAndOffice = async () => {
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
        const headers = { Authorization: `Bearer ${tokenData.access_token}` };
        const officeRes = await fetch(officeid, { headers });
        const officeData = await officeRes.json();
        const transformedOfficeData = renameKeys(
          [officeData.officetree],
          keyMap
        );
        setOfficeids(transformedOfficeData);
        setSelectedOffice(transformedOfficeData[0]?.value);
      } catch (err) {
        console.error("Error fetching data:", err.message);
      } finally {
        setLoadingOffice(false);
      }
    };
    fetchTokenAndOffice();
  }, []);

  const fetchAllData = async () => {
    const { HirerachyType, Network } = getHierarchyParams();
    const formattedFromDate =
      fromDateString || dayjs(fromDate).format("DD-MMM-YYYY");
    const formattedToDate =
      toDateString || dayjs(toDate).format("DD-MMM-YYYY");

    const url = `${SAIFIandSAIDIReportUrl}?Network=${Network}&Office=${officeid}&fromDate=${formattedFromDate}&toDate=${formattedToDate}`;

    const res = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    return data.data || [];
  };

  // 🔹 Click handler for feeder column
  const handleFeederClick = async (record) => {
    setSelectedRow(record);
    setIsModalVisible(true);
    try {
      // Example API (adjust to your backend)
      const { HirerachyType, Network } = getHierarchyParams();
      const formattedFromDate =
        fromDateString || dayjs(fromDate).format("DD-MMM-YYYY");
      const formattedToDate =
        toDateString || dayjs(toDate).format("DD-MMM-YYYY");
      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/Analysis/getSaifiSaidiReportOnclick?Network=${Network}&fromDate=${formattedFromDate}&toDate=${formattedToDate}`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      setFeederData(data.data || []);
    } catch (err) {
      console.error("Error fetching feeder details:", err);
      setFeederData([]);
    }
  };

  const exportCSV = async () => {
    const fullData = await fetchAllData();
    const headers = columns.map((col) => col.title);

    const rows = fullData.map((row, index) =>
      columns.map((col, colIndex) => {
        if (colIndex === 0) return index + 1;
        return row[col.dataIndex] ?? "-";
      })
    );

    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "SAIFIandSAIDIReport.csv");
  };

  const exportExcel = async () => {
    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("SAIFI and SAIDI Report");

    const headers = columns.map((col) => col.title);

    const titleRow = worksheet.addRow([
      `SAIFI and SAIDI Report on ${dayjs().format("DD-MMM-YYYY")}`,
    ]);
    titleRow.font = { bold: true, size: 12 };
    worksheet.mergeCells(1, 1, 1, headers.length);
    worksheet.getCell("A1").alignment = { horizontal: "center" };

    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: "center" };
    });

    fullData.forEach((row, index) => {
      const rowData = columns.map((col, colIndex) => {
        if (colIndex === 0) return index + 1;
        return row[col.dataIndex] ?? "-";
      });
      worksheet.addRow(rowData);
    });

    worksheet.columns.forEach((col) => {
      col.width = 20;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "SAIFIandSAIDIReport.xlsx");
  };

  const exportPDF = async () => {
    const fullData = await fetchAllData();
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "A4",
    });

    const headers = columns.map((col) => col.title);

    const rows = fullData.map((row, index) =>
      columns.map((col, colIndex) => {
        if (colIndex === 0) return index + 1;
        return row[col.dataIndex] ?? "-";
      })
    );

    doc.setFontSize(10);
    doc.text(
      `SAIFI and SAIDI Report on ${dayjs().format("DD-MMM-YYYY")}`,
      doc.internal.pageSize.getWidth() / 2,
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

    doc.save("SAIFIandSAIDIReport.pdf");
  };

  // 🔹 Columns
  const columns = [
    { title: "Circle", dataIndex: "Circle", key: "Circle" },
    { title: "Division", dataIndex: "Division", key: "Division" },
    {
      title: "SubDivision",
      dataIndex: "Sub Division",
      key: "Sub Division",
    },
    { title: "Substation", dataIndex: "SSNAME", key: "SSNAME" },
    {
      title: "Total Feeders transacted during selected period",
      dataIndex: "FeederTransacted",
      key: "FeederTransacted",
      align:"center",
      render: (text, record) => (
        <a
          style={{
            color: "#1677ff", // 🔹 Ant Design primary blue
            fontWeight: 600,
            cursor: "pointer",

          }}
          onClick={() => handleFeederClick(record)}
        >
          {text ?? "-"}
        </a>
      ),
    },    
    {
      title:
        "Feeder wise Total Number of Connected/Active Consumers",
      dataIndex: "Active Consumer",
      key: "Active Consumer",
      align:"center",
    },
    {
      title: "Total No. of Interruptions",
      dataIndex: "Interruptions",
      key: "Interruptions",
      align:"center",
    },
    {
      title: "Total No. of unique interrupted consumers",
      dataIndex: "InterruptedConsumers",
      key: "InterruptedConsumers",
      align:"center",
    },
    { title: "% of Planned Interruptions", dataIndex: "Planned", key: "Planned", align:"center", },
    {
      title: "% of Un-planned Interruptions",
      dataIndex: "Unplanned",
      key: "Unplanned",
      align:"center",
    },
    {
      title: "Total Duration of Power Failure (in Hours)",
      dataIndex: "FailureDuration",
      key: "FailureDuration",
      align:"center",
    },
    {
      title:
        "System Average Interruption Duration Index (SAIDI) Hrs in a day",
      dataIndex: "Saidi",
      key: "Saidi",
      align:"center",
    },
    {
      title:
        "System Average Interruption Frequency Index (SAIFI) in a day",
      dataIndex: "Saifi",
      key: "Saifi",
      align:"center",
    },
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
      <NetworkHeirarchyFeeder />
      <div style={{ marginTop: "17px", marginLeft: "5px" }}>
        {/* Filters */}
        <Row gutter={16} wrap align="middle">
          <Col span={5}>
            <FloatingFormItem label="From Date" value={fromDate}>
              <DatePicker
                value={fromDate}
                onChange={(date) => {
                  setFromDate(date);
                  setFromDateString(date ? dayjs(date).format("DD-MMM-YYYY") : "");
                }}
                format="DD-MMM-YYYY"
                style={{ width: "100%", height: 40 }}
                disabledDate={(current) => current && current > dayjs().endOf("day")}
              />
            </FloatingFormItem>
          </Col>
          <Col span={5}>
            <FloatingFormItem label="To Date" value={toDate}>
              <DatePicker
                value={toDate}
                onChange={(date) => {
                  setToDate(date);
                  setToDateString(date ? dayjs(date).format("DD-MMM-YYYY") : "");
                }}
                format="DD-MMM-YYYY"
                style={{ width: "100%", height: 40 }}
                disabledDate={(current) => current && current > dayjs().endOf("day")}
              />
            </FloatingFormItem>
          </Col>
          <Col span={4}>
            <Button
              onClick={() => {
                fetchReportData(1, pageSize);
                setShowTable(true);
              }}
              loading={loading}
              style={buttonStyle}
            >
              Submit
            </Button>
          </Col>
        </Row>

        {/* Export Buttons */}
        <div style={{ display: "flex", gap: "10px", margin: "10px 0" }}>
          <Button size="middle" style={buttonStyle} onClick={exportExcel}>
            <DownloadOutlined /> Excel
          </Button>
          <Button size="middle" style={buttonStyle} onClick={exportCSV}>
            <DownloadOutlined /> CSV
          </Button>
          <Button size="middle" style={buttonStyle} onClick={exportPDF}>
            <DownloadOutlined /> PDF
          </Button>
        </div>

        {/* Main Table */}
{showTable && (
  <Spin spinning={loading}>
    <Table
      components={{
        header: {
          cell: (props) => (
            <th
              {...props}
              style={{
                ...props.style,
                backgroundColor: "#3e5c76",
                color: "white",
                fontWeight: "bold",
                textAlign: "center",
                borderRadius: 0,
              }}
            />
          ),
        },
      }}
      columns={columns}
      dataSource={tableData.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
      )}
      rowKey={(r, i) => i}
      scroll={{ x: "max-content" }}
      bordered
      pagination={false}
    />
    <div style={{ border: "1px solid #ddd", padding: "7px" }}>
      {renderFooter()}
    </div>
  </Spin>
)}

      </div>
{/* 🔹 Modal with Feeder Details */}
{/* 🔹 Modal with Feeder Details */}
{/* 🔹 Modal with Feeder Details */}
<Modal
title={`Saidi Saifi Onclick`}
open={isModalVisible}
onCancel={() => setIsModalVisible(false)}
footer={null}
width={1000}
>
{/* Export Buttons inside modal */}
<div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
  <Button size="small" style={buttonStyle} onClick={exportExcel}>
    <DownloadOutlined /> Excel
  </Button>
  <Button size="small" style={buttonStyle} onClick={exportCSV}>
    <DownloadOutlined /> CSV
  </Button>
  <Button size="small" style={buttonStyle} onClick={exportPDF}>
    <DownloadOutlined /> PDF
  </Button>
</div>

{/* Feeder Data Table */}
<Table
  components={{
    header: {
      cell: (props) => (
        <th
          {...props}
          style={{
            ...props.style,
            backgroundColor: "#3e5c76",
            color: "white",
            fontWeight: "bold",
            textAlign: "center",
            borderRadius: 0,
          }}
        />
      ),
    },
  }}
  columns={[
    { title: "Circle", dataIndex: "Circle", key: "Circle" },
    { title: "Division", dataIndex: "Division", key: "Division" },
    { title: "Sub Division", dataIndex: "SubDivision", key: "SubDivision" },
    { title: "Feeder code", dataIndex: "Feeder Code", key: "Feeder Code" },
    { title: "Feeder Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Feeder name", dataIndex: "Feeder", key: "Feeder" },
    { title: "Supply Hours", dataIndex: "SupplyHours", key: "SupplyHours" },
    { title: "No.of Consumers", dataIndex: "CONSUMER", key: "CONSUMER" },
    { title: "Total Hours of Supply(HH:MM)", dataIndex: "TotalHoursOfSupply", key: "TotalHoursOfSupply" },
    { title: "Average Hours of Supply in a Day(HH:MM)", dataIndex: "Average Hours of Supply", key: "Average Hours of Supply" },
    { title: "No of power Failure/ Outages", dataIndex: "NoOfPowerFailure", key: "NoOfPowerFailure" },
    { title: "Duration of power Failure/ Outages(HH:MM:SS)", dataIndex: "DurationOfPowerOutage", key: "DurationOfPowerOutage" },
    { title: "Minimum Voltage(kV)", dataIndex: "Voltage", key: "Voltage" },
    { title: "% Availability", dataIndex: "Availability", key: "Availability" },
    { title: "Maximum Current (A)", dataIndex: "Current", key: "Current" },
    { title: "Input Energy (kWH)", dataIndex: "KWH", key: "KWH" },
    { title: "MF", dataIndex: "MF", key: "MF" },
    { title: "CT Ratio", dataIndex: "CT Ratio", key: "CT Ratio" },
    { title: "PT Ratio", dataIndex: "PT Ratio", key: "PT Ratio" },
  ]}
  dataSource={feederData}
  rowKey={(r, i) => i}
  bordered
  pagination={false}
  scroll={{ x: "max-content" }}
/>

{/* ✅ Custom Modal Footer (Single Line) */}
<div
style={{
  border: "1px solid #ddd",
  padding: "6px 10px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  lineHeight: "32px",
  whiteSpace: "nowrap",
  marginTop: "5px",
  marginBottom: "5px",
}}
>
<div>{`Showing Entities 1 to ${feederData.length} of ${feederData.length}`}</div>
<Pagination
  current={1}
  pageSize={10}
  total={feederData.length}
  showSizeChanger
  simple
  showLessItems
  pageSizeOptions={["10", "20", "50", "100"]}
  style={{ transform: "translateY(-2px)" }}  // ✅ lifts dropdown above border
  onChange={(page, size) => {
    console.log("Modal pagination clicked:", page, size);
  }}
/>
</div>


</Modal>

    </div>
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

export default SaifiandSaidiReport;