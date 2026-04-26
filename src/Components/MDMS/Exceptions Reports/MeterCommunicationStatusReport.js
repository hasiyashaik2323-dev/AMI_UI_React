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
  Pagination,
  Select,
} from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import FloatingFormItem from "../Others/FloatingFormItem";
import { saveAs } from "file-saver";
import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import "jspdf-autotable";

const { Option } = Select;

const MeterCommunicationStatusReportUrl =
  "/api/server6/MDMS-0.0.1/WS/Exception/getMeterCommunicationStatusReport";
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

const MeterCommunicationStatusReport = () => {
  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [accessToken, setAccessToken] = useState("");
  const [showTable, setShowTable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(null);
  const [reportType, setreportType] = useState(null);
  const [fromDate, setFromDate] = useState(dayjs());
  const [fromDateString, setFromDateString] = useState("");
  const [tableData, setTableData] = useState([]);
  const [token, setToken] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10); // ✅ user can change
  const [totalEntries, setTotalEntries] = useState(0);

  // ✅ Fetch report data
const fetchReportData = async (page = 1, size = pageSize) => {
    try {
      setLoading(true);
      const accessToken = token || (await fetchToken());
      setToken(accessToken);
  
      const formattedDate = dayjs(date || fromDate).format("YYYYMMDD");
      const start = (page - 1) * size;   // 🔹 calculate start dynamically
  
      const url = `${MeterCommunicationStatusReportUrl}?CommunicationStatus=${reportType}&Date=${formattedDate}&Office=${selectedOffice}&draw=2&length=${size}&start=${start}`;
  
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
        setPageSize(size); // ✅ update page size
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
    const formattedDate = dayjs(date || fromDate).format("YYYYMMDD");
  
    // 🔹 fetch everything (large length & start=0)
    const url = `${MeterCommunicationStatusReportUrl}?CommunicationStatus=${reportType}&Date=${formattedDate}&Office=${selectedOffice}&draw=1&length=5000000&start=0`;
  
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
    saveAs(blob, "MeterCommunicationStatusReport.csv");
  };
  
  const exportExcel = async () => {
    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Meter Communication Status Report");
  
    const headers = columns.map((col) => col.title);
  
    // Title row
    const titleRow = worksheet.addRow([
      `Meter Communication Status Report on ${dayjs().format("DD-MMM-YYYY")}`,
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
    saveAs(blob, "MeterCommunicationStatusReport.xlsx");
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
      `Meter Communication Status Report on ${dayjs().format("DD-MMM-YYYY")}`,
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
  
    doc.save("MeterCommunicationStatusReport.pdf");
  };
  
  // ✅ Table Columns
  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo", render: (text) => text ?? "-" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName", align: "left", render: (text) => text ?? "-" },
    { title: "SS Name", dataIndex: "SSName", key: "SSName", align: "left", render: (text) => text ?? "-" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName", align: "left" , render: (text) => text ?? "-"},
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName", align: "left" , render: (text) => text ?? "-"},
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber", align: "left", render: (text) => text ?? "-" },
    { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name", align: "left", render: (text) => text ?? "-" },
    { title: "Consumer Number", dataIndex: "CustomerId", key: "CustomerId", align: "left", render: (text) => text ?? "-"},
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load", align: "left", render: (text) => text ?? "-" },
    { title: "Meter Category", dataIndex: "Meter Category", key: "Meter Category", align: "left", render: (text) => text ?? "-" },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE", align: "left", render: (text) => text ?? "-" },
    { title: "Meter Last Communicated", dataIndex: "MeterLastCommunicated", key: "MeterLastCommunicated", align: "left", render: (text) => text ?? "-" },
    { title: "Duration(Days:hh:mm:ss)", dataIndex: "Duration", key: "Duration", align: "left", render: (text) => text ?? "-" },
    { title: "Meter Installed Date", dataIndex: "Meter Installed Date", key: "Meter Installed Date", align: "left", render: (text) => text ?? "-" },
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
    <div style={{ padding: "16px" }}>
      {/* Filters Row */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={5}>
          <FloatingFormItem
            label={
              <span>
                <span style={{ color: "red" }}>*</span> Office
              </span>
            }
            value={selectedOffice}
          >
            <TreeSelect
              style={{ width: "100%" }}
              value={selectedOffice}
              dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
              treeData={officeids}
              placeholder=""
              treeDefaultExpandAll
              showSearch
              onChange={(value) => setSelectedOffice(value)}
            />
          </FloatingFormItem>
        </Col>

        <Col span={5}>
          <FloatingFormItem
            label={
              <>
                <span className="text-danger">*</span> Date
              </>
            }
            value={fromDate}
            style={{ width: "100%" }}
          >
          <DatePicker
          value={fromDate}
          onChange={(date) => {
            setFromDate(date);
            setFromDateString(date ? dayjs(date).format("YYYYMMDD") : "");
          }}
          format="DD-MMM-YYYY"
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

        {/* Report Type Dropdown */}
        <Col span={5}>
          <FloatingFormItem
            label={
              <span>
                <span style={{ color: "red" }}>*</span> Report Type
              </span>
            }
            value={reportType}
          >
            <Select
              value={reportType}
              onChange={(value) => setreportType(value)}
              style={{ width: "100%" }}
            >
              <Option value="MeterCommunicated">Meter Communicated</Option>
              <Option value="MeterNotCommunicated">Meter Not Communicated</Option>
            </Select>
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
            dataSource={tableData}
            rowKey={(record, index) => index}
            size="small"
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
  borderRadius: "0px",
  padding: "0px 18px",
  height: "32px",
  fontWeight: "500",
  fontSize: "13px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export default MeterCommunicationStatusReport;
