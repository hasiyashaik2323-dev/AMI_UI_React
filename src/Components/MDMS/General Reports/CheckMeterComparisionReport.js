import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  DatePicker,
  Button,
  Table,
  Pagination, Select,
  message as antdMessage,
  Space,
} from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../Others/FloatingFormItem";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DownloadOutlined } from '@ant-design/icons';


const { Option } = Select;

const OheckMeterComparisionReport = () => {
  const [fromDate, setFromDate] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState([]);
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  const fetchData = async ({ fromDate }) => {
    setLoading(true);
    try {
      // Step 1: Get access token
      const tokenRes = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "password",
          username: "Admin",
          password: "Admin@123",
          client_id: "fooClientId",
          client_secret: "secret",
        }),
      });

      if (!tokenRes.ok) throw new Error("Failed to fetch token");
      const tokenData = await tokenRes.json();
      const accessToken = tokenData.access_token;

      // Step 2: Format date (to YYYYMMDD)
const formattedFromDate = fromDate.format("YYYYMMDD");

// Step 3: Call Outage Correlation Report API
      const apiUrl = `/api/server5/MDMS-0.0.1/WS/General/getCheckMeterComparisionReport?FromDate=${formattedFromDate}&TOTAL_COUNT=10&draw=1&length=10&start=0`;

      const apiRes = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!apiRes.ok) throw new Error("Failed to fetch outage correlation data");

      const result = await apiRes.json();
      const cleaned = result?.data?.map((item, idx) => ({
  ...item,
  SNo: idx + 1,
})) || [];

setData(cleaned);
setReportData(cleaned); 

    } catch (err) {
      antdMessage.error(err.message || "Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (!fromDate) {
      antdMessage.warning("Please select a date");
      return;
    }

    fetchData({ fromDate });
  };

  const columns = [
  { title: "S.No", dataIndex: "SNo", key: "SNo" },
  { title: "Main Meter Number", dataIndex: "MainMeterNumber", key: "MainMeterNumber" },
  { title: "Date", dataIndex: "Date", key: "Date" },
  { title: "Main Meter Active Energy Import (kWh)", dataIndex: "MainMeterActiveEnergyImport(kWh)", key: "MainMeterActiveEnergyImport(kWh)" },
  { title: "Main Meter Apparent Energy Import (kWh)", dataIndex: "MainMeterApparentEnergyImport(kWh)", key: "MainMeterApparentEnergyImport(kWh)" },
  { title: "Check Meter Number", dataIndex: "CheckMeterNumber", key: "CheckMeterNumber" },
  { title: "Check Meter Active Energy Import (kWh)", dataIndex: "CheckMeterActiveEnergyImport(kWh)", key: "CheckMeterActiveEnergyImport(kWh)" },
  { title: "Check Meter Apparent Energy Import (kWh)", dataIndex: "CheckMeterAcpparentEnergyImport(kWh)", key: "CheckMeterAcpparentEnergyImport(kWh)" },
  { title: "Active Energy Deviation (%)", dataIndex: "ActiveEnergyDeviation%", key: "ActiveEnergyDeviation%" },
  { title: "Apparent Energy Deviation (%)", dataIndex: "ApparentEnergyDeviation%", key: "ApparentEnergyDeviation%" },
];




    // -------------------
    //  Export Functions (Fixed for SMS Report Data)
    // -------------------
    const exportExcel = async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("SMS Transaction Report");
  
      worksheet.addRow([
        "SNo",
        "Mobile Number",
        "Message",
        "Request Time",
        "Response Time",
        "Status",
      ]).font = { bold: true };
  
      data.forEach((row) => {
        worksheet.addRow([
          row.SNo,
          row.MobileNumber,
          row.Message,
          row.requestTime,
          row.responseTime,
          row.Status,
        ]);
      });
  
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        "smsTransactionReport.xlsx"
      );
    };
  
    const exportCSV = () => {
      const header = "SNo,Mobile Number,Message,Request Time,Response Time,Status";
      const rows = data.map((row) =>
        [row.SNo, row.MobileNumber, row.Message, row.requestTime, row.responseTime, row.Status].join(",")
      );
      const csvContent = [header, ...rows].join("\n");
  
      saveAs(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }), "smsTransactionReport.csv");
    };
  
    const exportPDF = () => {
      const doc = new jsPDF();
      doc.text("SMS Transaction Report", 14, 10);
      doc.autoTable({
        head: [["SNo", "Mobile Number", "Message", "Request Time", "Response Time", "Status"]],
        body: data.map((row) => [
          row.SNo,
          row.MobileNumber,
          row.Message,
          row.requestTime,
          row.responseTime,
          row.Status,
        ]),
      });
      doc.save("smsTransactionReport.pdf");
    };
  
// Pagination logic start
  const totalEntries = reportData.length;

  const paginatedData = reportData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);

     return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "8px 16px",
        }}
      >
        <div>{`Showing entries ${start} to ${end} of ${totalEntries}`}</div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pagination
            simple
            current={currentPage}
            pageSize={pageSize}
            total={totalEntries}
            onChange={(page) => setCurrentPage(page)}
          />
          <Select
            size="small"
            value={pageSize}
            onChange={(value) => {
              setPageSize(value);
              setCurrentPage(1);
            }}
            getPopupContainer={triggerNode => triggerNode.parentNode}
          >
            <Option value={10}>10 / page</Option>
            <Option value={20}>20 / page</Option>
            <Option value={30}>30 / page</Option>
            <Option value={50}>50 / page</Option>
          </Select>


        </div>
      </div>
    );
  };
// Pagination logic start

  return (
    <div style={{ padding: 20 }}>
      <Row gutter={16} align="middle" style={{ marginBottom: 20 }}>
        <Col>
          <FloatingFormItem label="From Date" value={fromDate}>
              <DatePicker
                value={fromDate}
                onChange={(date) => setFromDate(date)}
                format="YYYY-MM-DD"
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          

        </Col>

        {/* Submit Button */}
                  <Col xs={24} sm={12} md={2}>
                    <Button
                      type="primary"
                      className="mdms-buttons"
                      onClick={handleSubmit}
                    >
                      Submit
                    </Button>
                  </Col>
      </Row>


{/* Export Buttons */}
      <div
        className="d-flex align-items-center"
        style={{
          marginLeft: "8px",
          marginBottom: "12px", // Extra space before the table
        }}
      >
        <Button
          size="sm"
          icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            borderRadius: 0,
            paddingLeft: 16,
            paddingRight: 16,
            height: "30px",
            marginRight: "8px",
          }}
          onClick={exportExcel}
        >
          Excel
        </Button>
        <Button
          size="sm"
          icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            borderRadius: 0,
            paddingLeft: 16,
            paddingRight: 16,
            height: "30px",
            marginRight: "8px",
          }}
          onClick={exportCSV}
        >
          CSV
        </Button>
        <Button
          size="sm"
          icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            borderRadius: 0,
            paddingLeft: 16,
            paddingRight: 16,
            height: "30px",
          }}
          onClick={exportPDF}
        >
          PDF
        </Button>
      </div>


     <Table
                 className="custom-table"
                 columns={columns}
                 dataSource={paginatedData}
                 rowKey={(record, index) => record.SNo || record.AccountNumber || index}
                 pagination={false}
                 scroll={{ x: "max-content" }}
                 bordered
                 footer={renderFooter}
               />
    </div>
  );
};

export default OheckMeterComparisionReport;
