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

const ABTMetersLoadProfileUrl =
  "/api/server6/MDMS-0.0.1/WS/MeterParameters/getABTMetersLoadProfile";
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

const ABTMetersLoadProfile = () => {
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

      const formattedDate = dayjs(date || fromDate).format("YYYYMMDD");
      const url = `${ABTMetersLoadProfileUrl}?Date=${formattedDate}`;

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
    const formattedDate = dayjs(date || fromDate).format("YYYYMMDD");
    const url =  `${ABTMetersLoadProfileUrl}?Date=${formattedDate}`;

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
    saveAs(blob, "ABTMetersLoadProfile.csv");
  };
  
  const exportExcel = async () => {
    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("ABT Meters Load Profile Report");
  
    const headers = columns.map((col) => col.title);
  
    // Title row
    const titleRow = worksheet.addRow([
      `ABT Meters Load Profile Report on ${dayjs().format("DD-MMM-YYYY")}`,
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
    saveAs(blob, "ABTMetersLoadProfile.xlsx");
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
      `ABT Meters Load Profile Report on ${dayjs().format("DD-MMM-YYYY")}`,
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
  
    doc.save("ABTMetersLoadProfile.pdf");
  };

  // ✅ Table Columns
  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo", align: "left", render: (text) => text ?? "-" },
    { title: "SubstationName", dataIndex: "SubstationName", key: "SubstationName", align: "left", render: (text) => text ?? "-" },
    { title: "MeterNumber", dataIndex: "MeterNumber", key: "MeterNumber", align: "left", render: (text) => text ?? "-" },
    { title: "00:15 Import", dataIndex: "00:15  Import", key: "00:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "00:30 Import", dataIndex: "00:30  Import", key: "00:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "00:45 Import", dataIndex: "00:45  Import", key: "00:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "01:00 Import", dataIndex: "01:00  Import", key: "01:00  Import", align: "left", render: (text) => text ?? "-" },
    { title: "01:15 Import", dataIndex: "01:15  Import", key: "01:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "01:30 Import", dataIndex: "01:30  Import", key: "01:30  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "01:45 Import", dataIndex: "01:45  Import", key: "01:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "02:00 Import", dataIndex: "02:00  Import", key: "02:00  Import", align: "left", render: (text) => text ?? "-" },
    { title: "02:15  Import", dataIndex: "02:15  Import", key: "02:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "02:30 Import", dataIndex: "02:30  Import", key: "02:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "02:45 Import", dataIndex: "02:45  Import", key: "02:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "03:00 Import", dataIndex: "03:00  Import", key: "03:00  Import", align: "left", render: (text) => text ?? "-" },
    { title: "03:15 Import", dataIndex: "03:15  Import", key: "03:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "03:30 Import", dataIndex: "03:30  Import", key: "03:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "03:45 Import", dataIndex: "03:45  Import", key: "03:45  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "04:00 Import", dataIndex: "04:00  Import", key: "04:00  Import", align: "left", render: (text) => text ?? "-" },
    { title: "04:15 Import", dataIndex: "04:15  Import", key: "04:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "04:30 Import", dataIndex: "04:30  Import", key: "04:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "04:45 Import", dataIndex: "04:45  Import", key: "04:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "05:00 Import", dataIndex: "05:00  Import", key: "05:00  Import", align: "left", render: (text) => text ?? "-" },
    { title: "05:15 Import", dataIndex: "05:15  Import", key: "05:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "05:30 Import", dataIndex: "05:30  Import", key: "05:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "05:45 Import", dataIndex: "05:45  Import", key: "05:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "06:00 Import", dataIndex: "06:00  Import", key: "06:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "06:15 Import", dataIndex: "06:15  Import", key: "06:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "06:30 Import", dataIndex: "06:30  Import", key: "06:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "06:45 Import", dataIndex: "06:45  Import", key: "06:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "07:00 Import", dataIndex: "07:00  Import", key: "07:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "07:15 Import", dataIndex: "07:15  Import", key: "07:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "07:30 Import", dataIndex: "07:30  Import", key: "07:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "07:45 Import", dataIndex: "07:45  Import", key: "07:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "08:00 Import", dataIndex: "08:00  Import", key: "08:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "08:15 Import", dataIndex: "08:15  Import", key: "08:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "08:30 Import", dataIndex: "08:30  Import", key: "08:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "08:45 Import", dataIndex: "08:45  Import", key: "08:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "09:00 Import", dataIndex: "09:00  Import", key: "09:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "09:15 Import", dataIndex: "09:15  Import", key: "09:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "09:30 Import", dataIndex: "09:30  Import", key: "09:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "09:45 Import", dataIndex: "09:45  Import", key: "09:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "10:00 Import", dataIndex: "10:00  Import", key: "10:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "10:15 Import", dataIndex: "10:15  Import", key: "10:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "10:30 Import", dataIndex: "10:30  Import", key: "10:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "10:45 Import", dataIndex: "10:45  Import", key: "10:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "11:00 Import", dataIndex: "11:00  Import", key: "11:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "11:15 Import", dataIndex: "11:15  Import", key: "11:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "11:30 Import", dataIndex: "11:30  Import", key: "11:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "11:45 Import", dataIndex: "11:45  Import", key: "11:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "12:00 Import", dataIndex: "12:00  Import", key: "12:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "12:15 Import", dataIndex: "12:15  Import", key: "12:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "12:30 Import", dataIndex: "12:30  Import", key: "12:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "12:45 Import", dataIndex: "12:45  Import", key: "12:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "13:00 Import", dataIndex: "13:00  Import", key: "13:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "13:15 Import", dataIndex: "13:15  Import", key: "13:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "13:30 Import", dataIndex: "13:30  Import", key: "13:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "13:45 Import", dataIndex: "13:45  Import", key: "13:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "14:00 Import", dataIndex: "14:00  Import", key: "14:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "14:15 Import", dataIndex: "14:15  Import", key: "14:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "14:30 Import", dataIndex: "14:30  Import", key: "14:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "14:45 Import", dataIndex: "14:45  Import", key: "14:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "15:00 Import", dataIndex: "15:00  Import", key: "15:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "15:15 Import", dataIndex: "15:15  Import", key: "15:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "15:30 Import", dataIndex: "15:30  Import", key: "15:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "15:45 Import", dataIndex: "15:45  Import", key: "15:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "16:00 Import", dataIndex: "16:00  Import", key: "16:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "16:15 Import", dataIndex: "16:15  Import", key: "16:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "16:30 Import", dataIndex: "16:30  Import", key: "16:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "16:45 Import", dataIndex: "16:45  Import", key: "16:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "17:00 Import", dataIndex: "17:00  Import", key: "17:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "17:15 Import", dataIndex: "17:15  Import", key: "17:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "17:30 Import", dataIndex: "17:30  Import", key: "17:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "17:45 Import", dataIndex: "17:45  Import", key: "17:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "18:00 Import", dataIndex: "18:00  Import", key: "18:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "18:15 Import", dataIndex: "18:15  Import", key: "18:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "18:30 Import", dataIndex: "18:30  Import", key: "18:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "18:45 Import", dataIndex: "18:45  Import", key: "18:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "19:00 Import", dataIndex: "19:00  Import", key: "19:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "19:15 Import", dataIndex: "19:15  Import", key: "19:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "19:30 Import", dataIndex: "19:30  Import", key: "19:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "19:45 Import", dataIndex: "19:45  Import", key: "19:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "20:00 Import", dataIndex: "20:00  Import", key: "20:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "20:15 Import", dataIndex: "20:15  Import", key: "20:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "20:30 Import", dataIndex: "20:30  Import", key: "20:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "20:45 Import", dataIndex: "20:45  Import", key: "20:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "21:00 Import", dataIndex: "21:00  Import", key: "21:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "21:15 Import", dataIndex: "21:15  Import", key: "21:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "21:30 Import", dataIndex: "21:30  Import", key: "21:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "21:45 Import", dataIndex: "21:45  Import", key: "21:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "22:00 Import", dataIndex: "22:00  Import", key: "22:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "22:15 Import", dataIndex: "22:15  Import", key: "22:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "22:30 Import", dataIndex: "22:30  Import", key: "22:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "22:45 Import", dataIndex: "22:45  Import", key: "22:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "23:00 Import", dataIndex: "23:00  Import", key: "23:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "23:15 Import", dataIndex: "23:15  Import", key: "23:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "23:30 Import", dataIndex: "23:30  Import", key: "23:30  Import", align: "left", render: (text) => text ?? "-" },
    { title: "23:45 Import", dataIndex: "23:45  Import", key: "23:45  Import", align: "left", render: (text) => text ?? "-" },
    { title: "24:00 Import", dataIndex: "24:00  Import", key: "24:00  Import", align: "left" , render: (text) => text ?? "-"},
    { title: "00:15 Import", dataIndex: "00:15  Import", key: "00:15  Import", align: "left", render: (text) => text ?? "-" },
    { title: "00:30 Export", dataIndex: "00:30  Export", key: "00:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "00:45 Export", dataIndex: "00:45  Export", key: "00:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "01:00 Export", dataIndex: "01:00  Export", key: "01:00  Export", align: "left", render: (text) => text ?? "-" },
    { title: "01:15 Export", dataIndex: "01:15  Export", key: "01:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "01:30 Export", dataIndex: "01:30  Export", key: "01:30  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "01:45 Export", dataIndex: "01:45  Export", key: "01:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "02:00 Export", dataIndex: "02:00  Export", key: "02:00  Export", align: "left", render: (text) => text ?? "-" },
    { title: "02:15  Export", dataIndex: "02:15  Export", key: "02:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "02:30 Export", dataIndex: "02:30  Export", key: "02:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "02:45 Export", dataIndex: "02:45  Export", key: "02:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "03:00 Export", dataIndex: "03:00  Export", key: "03:00  Export", align: "left", render: (text) => text ?? "-" },
    { title: "03:15 Export", dataIndex: "03:15  Export", key: "03:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "03:30 Export", dataIndex: "03:30  Export", key: "03:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "03:45 Export", dataIndex: "03:45  Export", key: "03:45  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "04:00 Export", dataIndex: "04:00  Export", key: "04:00  Export", align: "left", render: (text) => text ?? "-" },
    { title: "04:15 Export", dataIndex: "04:15  Export", key: "04:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "04:30 Export", dataIndex: "04:30  Export", key: "04:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "04:45 Export", dataIndex: "04:45  Export", key: "04:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "05:00 Export", dataIndex: "05:00  Export", key: "05:00  Export", align: "left", render: (text) => text ?? "-" },
    { title: "05:15 Export", dataIndex: "05:15  Export", key: "05:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "05:30 Export", dataIndex: "05:30  Export", key: "05:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "05:45 Export", dataIndex: "05:45  Export", key: "05:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "06:00 Export", dataIndex: "06:00  Export", key: "06:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "06:15 Export", dataIndex: "06:15  Export", key: "06:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "06:30 Export", dataIndex: "06:30  Export", key: "06:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "06:45 Export", dataIndex: "06:45  Export", key: "06:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "07:00 Export", dataIndex: "07:00  Export", key: "07:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "07:15 Export", dataIndex: "07:15  Export", key: "07:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "07:30 Export", dataIndex: "07:30  Export", key: "07:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "07:45 Export", dataIndex: "07:45  Export", key: "07:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "08:00 Export", dataIndex: "08:00  Export", key: "08:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "08:15 Export", dataIndex: "08:15  Export", key: "08:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "08:30 Export", dataIndex: "08:30  Export", key: "08:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "08:45 Export", dataIndex: "08:45  Export", key: "08:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "09:00 Export", dataIndex: "09:00  Export", key: "09:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "09:15 Export", dataIndex: "09:15  Export", key: "09:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "09:30 Export", dataIndex: "09:30  Export", key: "09:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "09:45 Export", dataIndex: "09:45  Export", key: "09:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "10:00 Export", dataIndex: "10:00  Export", key: "10:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "10:15 Export", dataIndex: "10:15  Export", key: "10:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "10:30 Export", dataIndex: "10:30  Export", key: "10:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "10:45 Export", dataIndex: "10:45  Export", key: "10:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "11:00 Export", dataIndex: "11:00  Export", key: "11:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "11:15 Export", dataIndex: "11:15  Export", key: "11:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "11:30 Export", dataIndex: "11:30  Export", key: "11:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "11:45 Export", dataIndex: "11:45  Export", key: "11:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "12:00 Export", dataIndex: "12:00  Export", key: "12:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "12:15 Export", dataIndex: "12:15  Export", key: "12:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "12:30 Export", dataIndex: "12:30  Export", key: "12:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "12:45 Export", dataIndex: "12:45  Export", key: "12:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "13:00 Export", dataIndex: "13:00  Export", key: "13:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "13:15 Export", dataIndex: "13:15  Export", key: "13:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "13:30 Export", dataIndex: "13:30  Export", key: "13:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "13:45 Export", dataIndex: "13:45  Export", key: "13:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "14:00 Export", dataIndex: "14:00  Export", key: "14:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "14:15 Export", dataIndex: "14:15  Export", key: "14:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "14:30 Export", dataIndex: "14:30  Export", key: "14:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "14:45 Export", dataIndex: "14:45  Export", key: "14:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "15:00 Export", dataIndex: "15:00  Export", key: "15:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "15:15 Export", dataIndex: "15:15  Export", key: "15:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "15:30 Export", dataIndex: "15:30  Export", key: "15:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "15:45 Export", dataIndex: "15:45  Export", key: "15:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "16:00 Export", dataIndex: "16:00  Export", key: "16:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "16:15 Export", dataIndex: "16:15  Export", key: "16:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "16:30 Export", dataIndex: "16:30  Export", key: "16:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "16:45 Export", dataIndex: "16:45  Export", key: "16:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "17:00 Export", dataIndex: "17:00  Export", key: "17:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "17:15 Export", dataIndex: "17:15  Export", key: "17:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "17:30 Export", dataIndex: "17:30  Export", key: "17:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "17:45 Export", dataIndex: "17:45  Export", key: "17:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "18:00 Export", dataIndex: "18:00  Export", key: "18:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "18:15 Export", dataIndex: "18:15  Export", key: "18:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "18:30 Export", dataIndex: "18:30  Export", key: "18:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "18:45 Export", dataIndex: "18:45  Export", key: "18:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "19:00 Export", dataIndex: "19:00  Export", key: "19:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "19:15 Export", dataIndex: "19:15  Export", key: "19:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "19:30 Export", dataIndex: "19:30  Export", key: "19:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "19:45 Export", dataIndex: "19:45  Export", key: "19:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "20:00 Export", dataIndex: "20:00  Export", key: "20:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "20:15 Export", dataIndex: "20:15  Export", key: "20:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "20:30 Export", dataIndex: "20:30  Export", key: "20:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "20:45 Export", dataIndex: "20:45  Export", key: "20:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "21:00 Export", dataIndex: "21:00  Export", key: "21:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "21:15 Export", dataIndex: "21:15  Export", key: "21:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "21:30 Export", dataIndex: "21:30  Export", key: "21:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "21:45 Export", dataIndex: "21:45  Export", key: "21:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "22:00 Export", dataIndex: "22:00  Export", key: "22:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "22:15 Export", dataIndex: "22:15  Export", key: "22:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "22:30 Export", dataIndex: "22:30  Export", key: "22:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "22:45 Export", dataIndex: "22:45  Export", key: "22:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "23:00 Export", dataIndex: "23:00  Export", key: "23:00  Export", align: "left" , render: (text) => text ?? "-"},
    { title: "23:15 Export", dataIndex: "23:15  Export", key: "23:15  Export", align: "left", render: (text) => text ?? "-" },
    { title: "23:30 Export", dataIndex: "23:30  Export", key: "23:30  Export", align: "left", render: (text) => text ?? "-" },
    { title: "23:45 Export", dataIndex: "23:45  Export", key: "23:45  Export", align: "left", render: (text) => text ?? "-" },
    { title: "24:00 Export", dataIndex: "24:00  Export", key: "24:00  Export", align: "left" , render: (text) => text ?? "-"},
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

export default ABTMetersLoadProfile;
