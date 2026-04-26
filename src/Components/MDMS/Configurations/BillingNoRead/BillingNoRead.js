import { Fragment, useState, useEffect } from "react";
import { TreeSelect, DatePicker, Table, Pagination } from "antd";
import { Container, Form, Button, Row, Col } from "react-bootstrap";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import ExcelJS from "exceljs";
import dayjs from "dayjs";
import { DownloadOutlined } from "@ant-design/icons";
import FloatingFormItem from "../../Others/FloatingFormItem";

const BillingNoRead = () => {
  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState("");
  const [fromDate, setFromDate] = useState(dayjs());
  const [fromDateString, setFromDateString] = useState("");
  const [data, setData] = useState([]);
  const [date, setDate] = useState(dayjs());
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "OfficeName", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "MeterNumber", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name", render: (text) => text ?? "-" },
    {
      title: "Customer Account No",
      dataIndex: "Customer Account No",
      key: "Customer Account No",
    },
    { title: "SSName", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "Feeder Name", key: "Feeder Name" },
    { title: "Meter Category", dataIndex: "Meter Category", key: "Meter Category" },
    { title: "METERTYPE", dataIndex: "METERTYPE", key: "METERTYPE" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load" },
    { title: "DTRName", dataIndex: "DTRName", key: "DTRName" },
  ];

  useEffect(() => {
    const today = dayjs();
    setFromDate(today);
    setFromDateString(today.format("MMM-YYYY"));
  }, []);

  const officeid =
    "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";
  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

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

      const dataResponse = await fetch(
        `/api/server5/MDMS-0.0.1/WS/Exception/getBillingNoReadReportDetails?Month=${fromDateString}&OfficeId=${selectedOffice}`,
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        }
      );

      if (!dataResponse.ok) throw new Error("Failed to fetch data");
      const responseData = await dataResponse.json();
      setData(responseData.data || []);
      setPagination((prev) => ({
        ...prev,
        current: page,
        pageSize,
        total: responseData.totalCount || responseData.recordsTotal || 0,
      }));
      if ((responseData.data || []).length === 0)
        setLoadingStatus("Data Not Found");
    } catch (err) {
      console.error(err.message);
      setLoadingStatus("Error fetching data");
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
        const transformedOfficeData = renameKeys([officeData.officetree], keyMap);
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
    try {
      const dataResponse = await fetch(
        `/api/server5/MDMS-0.0.1/WS/Exception/getBillingNoReadReportDetails?Month=${fromDateString}&OfficeId=${selectedOffice}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!dataResponse.ok) throw new Error("Failed to fetch full data");
      const json = await dataResponse.json();
      return json.data || [];
    } catch (err) {
      console.error("Export error:", err);
      return [];
    }
  };

  const exportCSV = async () => {
    const fullData = await fetchAllData();
    const headers = columns.map((col) => col.title);

    const colWidths = columns.map((col, i) => {
      const maxDataLength = Math.max(
        ...fullData.map((row) => String(row[col.dataIndex] ?? "").length)
      );
      return Math.max(headers[i].length, maxDataLength);
    });

    const padValue = (val, width) => `"${String(val ?? "").padEnd(width, " ")}"`;

    const paddedHeaders = headers.map((h, i) => padValue(h, colWidths[i]));

    const paddedRows = fullData.map((row) =>
      columns.map((col, i) => padValue(row[col.dataIndex], colWidths[i])).join(",")
    );

    const csvContent = [paddedHeaders.join(","), ...paddedRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "BillingNoRead.csv");
  };

  const exportExcel = async () => {
    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("DATA AVAILABILITY REPORT");
  
    const headers = columns.map((col) => col.title);
  
    const formattedDate = dayjs().format("MMM-YYYY");
  
    const titleRow = worksheet.addRow([
      `Billing No Read Report on ${formattedDate}`,
    ]);
    titleRow.font = { bold: false, size: 11 };
  
    const mergeRange = `A1:${String.fromCharCode(64 + headers.length)}1`;
    worksheet.mergeCells(mergeRange);
  
    worksheet.getCell("A1").alignment = {
      horizontal: "center",
      vertical: "middle",
    };
  
    // ✅ Make headers bold
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true }; // <-- Changed here
  
    headerRow.eachCell((cell) => {
      cell.alignment = { horizontal: "center", vertical: "middle" };
      cell.font = { bold: true }; // <-- Also ensuring each cell is bold
    });
  
    fullData.forEach((row) => {
      const newRow = worksheet.addRow(
        columns.map((col) => row[col.dataIndex] ?? "")
      );
      newRow.eachCell((cell) => {
        cell.alignment = { horizontal: "center", vertical: "middle" };
      });
    });
  
    worksheet.columns.forEach((column) => {
      column.width = 22;
    });
  
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "BillingNoRead.xlsx");
  };
  
  const exportPDF = async () => {
    const fullData = await fetchAllData();
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "A4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const formattedDate = dayjs().format("MMM-YYYY");

    doc.setFontSize(9);
    doc.text(
      `Billing No Read Report on ${formattedDate}`,
      pageWidth / 2,
      30,
      { align: "center" }
    );

    const headers = columns.map((col) => col.title);
    const rows = fullData.map((row) =>
      columns.map((col) => row[col.dataIndex] ?? "")
    );

    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 50,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        lineColor: [200, 200, 200],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [62, 92, 118],
        textColor: [255, 255, 255],
        halign: "center",
        lineColor: [200, 200, 200],
        lineWidth: 0.5,
      },
      bodyStyles: { halign: "center" },
      theme: "grid",
      margin: { left: 40, right: 40 },
      tableWidth: pageWidth - 90,
    
      // ✅ Fix width alignment
      columnStyles: {
        0: { cellWidth: 38 },   // Sno
        1: { cellWidth: 65 },   // OfficeName
        2: { cellWidth: 80 },   // MeterNumber
        3: { cellWidth: 95 },  // Customer Name
        4: { cellWidth: 80 },   // Customer Account No
        5: { cellWidth: 80 },   // SSName
        6: { cellWidth: 90 },   // Feeder Name
        7: { cellWidth: 70 },   // Meter Category
        8: { cellWidth: 50 },   // Meter Type
        9: { cellWidth: 60 },   // Contracted Load
        10: { cellWidth: 90 }, // DTRName
      },
    
      didDrawPage: function () {
        const now = new Date();
        const pageNo = "Page No: " + doc.internal.getNumberOfPages();
        const generatedDate = dayjs(now).format("DD-MMM-YYYY HH:mm");
        doc.setFontSize(8);
        doc.text(pageNo, pageWidth - 50, pageHeight - 10);
        doc.text(`Generated on: ${generatedDate}`, 40, pageHeight - 10);
      },
    });
    

    doc.save("BillingNoRead.pdf");
  };

  return (
    <Fragment>
      <Container fluid>
      <Form className="m-1 mt-3">
      <Row className="m-1 align-items-end" style={{ marginLeft: 13 }}>
            <Col xs={12} lg={3} className="mb-2" style={{ maxWidth: "250px" }}>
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

            <Col
              xs={12}
              lg={3}
              className="mb-2"
              style={{ maxWidth: "250px" }}
            >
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
                  format="MMM-YYYY"
                  style={{ width: "100%", height: 40 }}
                  value={date}
                  onChange={(value) => {
                    setDate(value);
                    setFromDateString(value ? value.format("MMM-YYYY") : "");
                  }}
                  disabledDate={(current) =>
                    current && current > dayjs().endOf("month")
                  }
                />
              </FloatingFormItem>
            </Col>

            <Col xs={12} lg={2} className="mb-3 d-flex align-items-center">
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  setLoadingStatus("Loading Data");
                  fetchGridData(1, pagination.pageSize);
                }}
                className="mdms-button"
                style={{ marginTop: 5, width: "94%" }}
              >
                Submit
              </Button>
            </Col>
          </Row>
        </Form>

        {data.length > 0 ? (
          <div>
            <div
              className="d-flex justify-content-between align-items-center px-2 my-2 flex-wrap"
              style={{ marginTop: 0 }}
            >
              <div
                className="d-flex align-items-center"
                style={{ marginLeft: 13, marginTop: "-10px" }}
              >
                <Button size="small" style={buttonStyle} onClick={exportExcel}>
                  <DownloadOutlined
                    style={{ fontSize: "12px", marginRight: "4px" }}
                  />{" "}
                  Excel
                </Button>
                <Button size="small" style={buttonStyle} onClick={exportCSV}>
                  <DownloadOutlined
                    style={{ fontSize: "12px", marginRight: "4px" }}
                  />{" "}
                  CSV
                </Button>
                <Button size="small" style={buttonStyle} onClick={exportPDF}>
                  <DownloadOutlined
                    style={{ fontSize: "12px", marginRight: "4px" }}
                  />{" "}
                  PDF
                </Button>
              </div>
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
              <div style={{ border: "1px solid #f0f0f0", borderRadius: 4 }}>
              <Table
              columns={columns}
              dataSource={data.slice(
                (currentPage - 1) * pageSize,
                currentPage * pageSize
              )}
              rowKey="SNo"
              bordered
              size="small"
              pagination={false}
              className="custom-pagination-table"
            />
            
            {/* Custom footer inside the same border */}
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
                {data.length > 0 ? (
                  <>
                    Showing Entities{" "}
                    {Math.min((currentPage - 1) * pageSize + 1, data.length)} to{" "}
                    {Math.min(currentPage * pageSize, data.length)} of {data.length}
                  </>
                ) : (
                  "No records found"
                )}
              </div>
            
              {/* Pagination aligned with 1/27 before 10/page */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={data.length}
                showSizeChanger
                simple
                showLessItems
                pageSizeOptions={["10", "20", "30", "50"]}
                onChange={(page, size) => {
                  setCurrentPage(page);
                  setPageSize(size);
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
      </Container>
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

const submitButtonStyle = {
  backgroundColor: "#3e5c76",
  borderColor: "#3e5c76",
  width: "50%",
  height: "38px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export default BillingNoRead;
