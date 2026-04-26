import React, { useState, useEffect } from "react";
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
  TreeSelect,
} from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import FloatingFormItem from "../Others/FloatingFormItem";
import { saveAs } from "file-saver";
import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";

const { Option } = Select;

const SignalStrengthReportUrl =
  "/api/server6/MDMS-0.0.1/WS/MeterParameters/getRSSISignalStrength";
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

const SignalStrengthReport = () => {
  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState("");
  const [date, setDate] = useState(null);
  const [checkName, setCheckName] = useState(null);
  const [meterNumber, setMeterNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [token, setToken] = useState("");
  const [showTable, setShowTable] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalEntries, setTotalEntries] = useState(0);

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

  const keyMap = {
    title: "title",
    children: "children",
    value: "value",
    code: "code",
  };

  // 🔹 Fetch office hierarchy (reusable)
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
      const transformedOfficeData = renameKeys([officeData.officetree], keyMap);
      setOfficeids(transformedOfficeData);
      setSelectedOffice(transformedOfficeData[0]?.value);
    } catch (err) {
      console.error("Error fetching data:", err.message);
    } finally {
      setLoadingOffice(false);
    }
  };

  useEffect(() => {
    fetchTokenAndOffice();
  }, []);

  // 🔹 Reload Component (reset filters + table + re-fetch office list)
  const reloadComponent = () => {
    setShowTable(false);
    setTableData([]);
    setCurrentPage(1);
    setPageSize(10);
    setTotalEntries(0);

    // Reset filters
    setSelectedOffice(undefined);
    setDate(null);
    setMeterNumber("");

    // Re-fetch office hierarchy
    fetchTokenAndOffice();

    message.success("Report reset successfully!");
  };

  const fetchReportData = async (page = 1, size = pageSize) => {
    try {
      setLoading(true);
      const accessToken = token || (await fetchToken());
      setToken(accessToken);

      const formattedDate = dayjs(date).format("YYYYMMDD");
      const start = (page - 1) * size;

      const url = `${SignalStrengthReportUrl}?ConsumerFilter=${
        meterNumber || ""
      }&Date=${formattedDate}&Office=${
        selectedOffice || ""
      }&draw=2&length=${size}&start=${start}`;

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
    if (!date) {
      message.warning("Please select Date before exporting");
      return [];
    }

    const formattedDate = dayjs(date).format("YYYYMMDD");

    const url = `${SignalStrengthReportUrl}?ConsumerFilter=${
      meterNumber || ""
    }&Date=${formattedDate}&Office=${
      selectedOffice || ""
    }&draw=2&length=${totalEntries || 10000}&start=0`;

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

    const rows = fullData.map((row, i) =>
      columns.map((col, colIndex) =>
        colIndex === 0 ? i + 1 : row[col.dataIndex] ?? "-"
      )
    );

    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "SignalStrengthReport.csv");
  };

  const exportExcel = async () => {
    if (!date) {
      message.warning("Please select Date before exporting");
      return;
    }

    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Signal Strength Report");

    const headers = columns.map((col) => col.title);

    const title = `Signal Strength Report on ${dayjs(date).format(
      "DD-MMM-YYYY"
    )}`;
    const titleRow = worksheet.addRow([title]);
    titleRow.font = { bold: true, size: 11 };
    worksheet.mergeCells(1, 1, 1, headers.length);
    worksheet.getCell("A1").alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    worksheet.addRow([]);

    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: "center", vertical: "middle" };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });

    fullData.forEach((row, i) => {
      const dataRow = worksheet.addRow(
        columns.map((col, colIndex) =>
          colIndex === 0 ? i + 1 : row[col.dataIndex] ?? "-"
        )
      );
      dataRow.eachCell((cell) => {
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });
    });

    worksheet.columns.forEach((col) => {
      let maxLength = 0;
      col.eachCell({ includeEmpty: true }, (cell) => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) maxLength = columnLength;
      });
      col.width = maxLength < 20 ? 20 : maxLength + 5;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "SignalStrengthReport.xlsx");
  };

  const exportPDF = async () => {
    const fullData = await fetchAllData();
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "A4",
    });

    const headers = columns.map((col) => col.title);
    const rows = fullData.map((row, i) =>
      columns.map((col, colIndex) =>
        colIndex === 0 ? i + 1 : row[col.dataIndex] ?? "-"
      )
    );

    doc.setFontSize(10);
    doc.text(
      `Signal Strength Report on ${dayjs(date).format("DD-MMM-YYYY")}`,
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

    doc.save("SignalStrengthReport.pdf");
  };

  const columns = [
    { title: "SI. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Meter Number", dataIndex: "Meter Number", key: "Meter Number" },
    {
      title: "Consumer Number",
      dataIndex: "Consumer Number",
      key: "Consumer Number",
    },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" ,align: "left" },
    { title: "Feeder Name", dataIndex: "Feeder Name", key: "Feeder Name",align: "left"  },
    { title: "Sub Division", dataIndex: "SubDivision", key: "SubDivision" ,align: "left" },
    { title: "Vendor Name", dataIndex: "VendorName", key: "VendorName",align: "left"  },
    { title: "RSSI Value", dataIndex: "RSSIValue", key: "RSSIValue" },
    { title: "Date & Time", dataIndex: "Read Date", key: "Read Date" },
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

        {/* Meter Number Input */}
        <Col span={5}>
          <FloatingFormItem label="Consumer or MeterNumber" value={meterNumber}>
            <Input
              value={meterNumber}
              onChange={(e) => setMeterNumber(e.target.value)}
            />
          </FloatingFormItem>
        </Col>

        {/* Date */}
        <Col span={5}>
          <FloatingFormItem
            label={
              <>
                <span className="text-danger">*</span> Date
              </>
            }
            value={date}
            style={{ width: "100%" }}
          >
            <DatePicker
              value={date}
              onChange={(value) => setDate(value)}
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
              placeholder={null}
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
  borderRadius: "0px",
  padding: "0px 18px",
  height: "32px",
  fontWeight: "500",
  fontSize: "13px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export default SignalStrengthReport;
