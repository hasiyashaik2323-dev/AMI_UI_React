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

const BillingExceptionUrl =
  "/api/server6/MDMS-0.0.1/WS/Exception/getBillingExceptionReportDetails";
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

const BillingExceptionReport = () => {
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

      const formattedDate = dayjs(date || fromDate).format("DD-MMM-YYYY");
      const url = `${BillingExceptionUrl}?Month=${formattedDate}&OfficeId=${selectedOffice}&Type=${consType || "ALL"}`;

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
    const formattedDate = dayjs(date || fromDate).format("DD-MMM-YYYY");
    const url = `${BillingExceptionUrl}?Month=${formattedDate}&OfficeId=${selectedOffice}&Type=${consType || "ALL"}`;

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
    const rows = fullData.map((row, i) => [
      i + 1,
      row.MeterNumber,
      row.CheckName,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
      "\n"
    );
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "BillingExceptionReport.csv");
  };

  const exportExcel = async () => {
    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Billing Exception Report");

    const headers = columns.map((col) => col.title);

    const titleRow = worksheet.addRow([
      `Billing Exception Report on ${dayjs().format("MMM-YYYY")}`,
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
    saveAs(blob, "BillingExceptionReport.xlsx");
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
      `Billing Exception Report on ${dayjs().format("MMM-YYYY")}`,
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

    doc.save("BillingExceptionReport.pdf");
  };

  // ✅ Table Columns
  const columns = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName", align: "left" },
    {
      title: "Consumer Number",
      dataIndex: "Customer Account No",
      key: "Customer Account No",
      align: "left",
    },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber", align: "left" },
    {
      title: "Meter Installed Date",
      dataIndex: "Meter Installed Date",
      key: "Meter Installed Date",
      align: "left",
    },
    {
      title: "Request Date",
      dataIndex: "requestTime",
      key: "requestTime",
      align: "left",
      render: (text) => text ?? "-",
    },
    {
      title: "Message",
      dataIndex: "Message",
      key: "Message",
      align: "left",
      render: (text) => text ?? "-",
    },
    { title: "Consumer Type", dataIndex: "Type", key: "Type", align: "left" },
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

        {/* Consumer Type Dropdown */}
        <Col span={5}>
          <FloatingFormItem
            label={
              <span>
                <span style={{ color: "red" }}>*</span> Cons Type
              </span>
            }
            value={consType}
          >
            <Select
              value={consType}
              onChange={(value) => setconsType(value)}
              style={{ width: "100%" }}
            >
              <Option value="ALL">ALL</Option>
              <Option value="POST">POST</Option>
              <Option value="PRE">PRE</Option>
              <Option value="NET">NET</Option>
            </Select>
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
              picker="month"
              value={fromDate}
              onChange={(date) => {
                setFromDate(date);
                setFromDateString(date ? dayjs(date).format("MMM-YYYY") : "");
              }}
              format="MMM-YYYY"
              placeholder=""
              style={{
                width: "100%",
                height: 40,
              }}
              disabledDate={(current) =>
                current && current > dayjs().endOf("month")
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

export default BillingExceptionReport;
