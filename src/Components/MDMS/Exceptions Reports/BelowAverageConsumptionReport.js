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
} from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import FloatingFormItem from "../Others/FloatingFormItem";
import NetworkHeirarichy from "../NetworkHeirarichy/NetworkHeirarichy";
import { saveAs } from "file-saver";
import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useSelector } from "react-redux";
import html2canvas from "html2canvas";
const { Option } = Select;

const BelowAverageConsumptionReportUrl =
  "/api/server5/MDMS-0.0.1/WS/Exception/getBelowAverageConsumptionReportDetails";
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

const BelowAverageConsumptionReport = () => {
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
  const [threshold, setThreshold] = useState("");
  const [tableData, setTableData] = useState([]);
  const [token, setToken] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10); // ✅ user can change
  const [totalEntries, setTotalEntries] = useState(0);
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

  // ✅ Fetch report data
  const fetchReportData = async (page = 1, size = pageSize) => {
    try {
      setLoading(true);
      const accessToken = token || (await fetchToken());
      setToken(accessToken);
      const { HirerachyType, Network } = getHierarchyParams();
      const formattedDate = dayjs(date || fromDate).format("MMM-YYYY");
      const url = `${BelowAverageConsumptionReportUrl}?HirerachyType=${HirerachyType}&Month=${formattedDate}&Network=${Network}&OfficeId=${officeid}&Threshold=${threshold}`;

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
        setPageSize(size); // ✅ update when user changes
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

  // ✅ Fetch Token + Office List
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

  // ✅ Fetch All Data (for Export)
  const fetchAllData = async () => {
    const { HirerachyType, Network } = getHierarchyParams();
    const formattedDate = dayjs(date || fromDate).format("MMM-YYYY");
    const url = `${BelowAverageConsumptionReportUrl}?HirerachyType=${HirerachyType}&Month=${formattedDate}&Network=${Network}&OfficeId=${officeid}&Threshold=${threshold}`;

    const res = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    return data.data || [];
  };

  // ✅ Export Functions
  const exportCSV = async () => {
    const fullData = await fetchAllData();
    const headers = columns.map((col) => col.title);
  
    const rows = fullData.map((row, index) =>
      columns.map((col, colIndex) => {
        if (colIndex === 0) return index + 1; // SNo
        return row[col.dataIndex] ?? "-";
      })
    );
  
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
      "\n"
    );
  
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "BelowAverageConsumptionReport.csv");
  };
  
  const exportExcel = async () => {
    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Below Average Consumption Report");
  
    const headers = columns.map((col) => col.title);
  
    // Title row
    const titleRow = worksheet.addRow([
      `Below Average Consumption Report on ${dayjs().format("MMM-YYYY")}`,
    ]);
    titleRow.font = { bold: true, size: 12 };
    worksheet.mergeCells(1, 1, 1, headers.length); // merge across all headers
    worksheet.getCell("A1").alignment = { horizontal: "center" };
  
    // Header row
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: "center" };
    });
  
    // Data rows
    fullData.forEach((row, index) => {
      const rowData = columns.map((col, colIndex) => {
        if (colIndex === 0) return index + 1; // SNo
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
    saveAs(blob, "BelowAverageConsumptionReport.xlsx");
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
        if (colIndex === 0) return index + 1; // ✅ For SNo column
        return row[col.dataIndex] ?? "-";      // ✅ Map by dataIndex
      })
    );
  
    doc.setFontSize(10);
    doc.text(
      `Below Average Consumption Report on ${dayjs().format("MMM-YYYY")}`,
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
  
    doc.save("BelowAverageConsumptionReport.pdf");
  };
  

  // ✅ Table Columns
  const columns = [
    { title: "Sl No", dataIndex: "Sl No", key: "Sl No", align: "left", render: (text) => text ?? "-" },
    { title: "Office Name", dataIndex: "Office Name", key: "Office Name", align: "left", render: (text) => text ?? "-" },
    { title: "Substation", dataIndex: "Substation", key: "Substation", align: "left", render: (text) => text ?? "-" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder", align: "left", render: (text) => text ?? "-" },
    { title: "DTR", dataIndex: "DTR", key: "DTR", align: "left", render: (text) => text ?? "-" },
    { title: "Meter Number", dataIndex: "Meter Number", key: "Meter Number", align: "left", render: (text) => text ?? "-" },
    { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name", align: "left", render: (text) => text ?? "-" },
    { title: "Customer Account Number", dataIndex: "Customer Account No", key: "Customer Account No", align: "left", render: (text) => text ?? "-" },
    { title: "Address 1", dataIndex: "Address1", key: "Address1", align: "left" , render: (text) => text ?? "-"},
    { title: "Meter Type", dataIndex: "Meter Type", key: "Meter Type", align: "left", render: (text) => text ?? "-" },
    { title: "Category Name", dataIndex: "Category Name", key: "Category Name", align: "left", render: (text) => text ?? "-" },
    { title: "Tariff", dataIndex: "Tariff", key: "Tariff", align: "left", render: (text) => text ?? "-" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load", align: "left", render: (text) => text ?? "-" },
    { title: "Month1", dataIndex: "Month1", key: "Month1", align: "left", render: (text) => text ?? "-" },
    { title: "Month2", dataIndex: "Month2", key: "Month2", align: "left", render: (text) => text ?? "-" },
    { title: "Month3", dataIndex: "Month3", key: "Month3", align: "left", render: (text) => text ?? "-" },
    { title: "Present Month", dataIndex: "Present Month", key: "Present Month", align: "left", render: (text) => text ?? "-" },
    { title: "Average", dataIndex: "Average", key: "Average", align: "left", render: (text) => text ?? "-" },
    { title: "Thres", dataIndex: "Thres", key: "Thres", align: "left", render: (text) => text ?? "-" },
    { title: "Threshold Percent", dataIndex: "Threshold Percent", key: "Threshold Percent", align: "left", render: (text) => text ?? "-" },
  ];
  
  // ✅ Footer with Pagination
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
    <div style={{ padding: "5px" }}>
    <NetworkHeirarichy />
    <div style={{ marginTop: "12px", marginLeft: "5px" }}>
      <Row gutter={16} wrap align="middle">

        {/* Consumer Type Dropdown */}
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

        <Col span={5}>
        <FloatingFormItem
        label={
          <>
            <span className="text-danger">*</span> Month
          </>
        }
        value={fromDate}
        style={{ width: "100%" }}
      >
        <DatePicker
          value={fromDate}
          onChange={(date) => {
            setFromDate(date);
            setFromDateString(date ? dayjs(date).format("MMM-YYYY") : "");
          }}
          format="MMM-YYYY"   // ✅ Full date format
          placeholder=""
          style={{
            width: "100%",
            height: 40,
          }}
          disabledDate={(current) =>
            current && current > dayjs().endOf("day") // ✅ restrict future dates
          }
        />
      </FloatingFormItem>      
        </Col>

        {/* Submit Button */}
        <Col span={4} style={{ display: "flex", alignItems: "flex-end" }}>
          <Button
            onClick={() => {
              fetchReportData(1, pageSize);
              setShowTable(true);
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

      {/* Export Buttons */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "10px",
          marginTop: "-5px",
          padding:"16px",
          marginLeft:"-15px",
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

      {/* Data Table */}
      {showTable && (
        <Spin spinning={loading}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ overflowX: "auto" }}>
            <Table
            columns={columns}
            dataSource={tableData.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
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
    </div>
  );
};

const buttonStyle = {
  backgroundColor: "#3e5c76",
  borderColor: "#3e5c76",
  color: "white",
  borderRadius: "0px",
  padding: "0px 18px",
  height: "32px",
  fontWeight: "500",
  fontSize: "13px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export default BelowAverageConsumptionReport;
