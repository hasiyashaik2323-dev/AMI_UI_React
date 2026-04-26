import React, { useEffect, useState } from "react";
import {
  Table,
  DatePicker,
  Select,
  Button,
  Space,Col,Row,Pagination,
  message as antdMessage,
  Empty,
} from "antd";
import dayjs from "dayjs";
import 'antd/dist/reset.css';
import './SmsTransactionReport.css';
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DownloadOutlined } from '@ant-design/icons';
import FloatingFormItem from "../Others/FloatingFormItem";



const { Option } = Select;

const SmsTransactionReport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState((null));
  const [toDate, setToDate] = useState((null));
  const [module, setModule] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [reportData, setReportData] = useState([]);


  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  const fetchData = async (fromDate, toDate, module, office) => {
    setLoading(true);
    try {
      const tokenResponse = await fetch(tokenUrl, {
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

      if (!tokenResponse.ok) throw new Error("Failed to fetch access token");

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      const formattedFromDate = fromDate.format("YYYYMMDD");
      const formattedToDate = toDate.format("YYYYMMDD");

      const apiUrl = `/api/server5/MDMS-0.0.1/WS/General/getSMSTransactionReport?FromDate=${formattedFromDate}&Module=${module}&TOTAL_COUNT=10&ToDate=${formattedToDate}&draw=2&length=10&start=0`;

      const apiResponse = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!apiResponse.ok) throw new Error("Failed to fetch report");

      const result = await apiResponse.json();
      const cleaned = result?.data?.map((item, idx) => ({
  ...item,
  SNo: idx + 1,
})) || [];

setData(cleaned);
setReportData(cleaned); 
    } catch (error) {
      antdMessage.error(error.message || "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // fetchData(); // Optional: remove auto-fetch if only needed after Submit
  }, []);

  const columns = [
    {
      title: "SNo",
      dataIndex: "SNo",
      key: "SNo",
    },
    {
      title: "Mobile Number",
      dataIndex: "MobileNumber",
      key: "MobileNumber",
    },
    {
      title: "Message",
      dataIndex: "Message",
      key: "Message",
    },
    {
      title: "Request Time",
      dataIndex: "requestTime",
      key: "requestTime",
    },
    {
      title: "Response Time",
      dataIndex: "responseTime",
      key: "responseTime",
    },
    {
      title: "Status",
      dataIndex: "Status",
      key: "Status",
    },
  ];

  // -------------------
  //  Export Functions 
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

  const handleSubmit = () => {
      if (!fromDate || !toDate) {
        antdMessage.warning("Please select all fields");
        return;
      }
  
      fetchData({
        fromDate,
        toDate,
      });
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
    <div style={{ padding: 24 }}>
           <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 20 }}>
  <Col xs={24} sm={12} md={5}>
    <FloatingFormItem label="From Date" value={fromDate}>
      <DatePicker
        value={fromDate}
        onChange={(date) => setFromDate(date)}
        format="YYYY-MM-DD"
        style={{ width: "100%" }}
      />
    </FloatingFormItem>
  </Col>

  <Col xs={24} sm={12} md={5}>
    <FloatingFormItem label="To Date" value={toDate}>
      <DatePicker
        value={toDate}
        onChange={(date) => setToDate(date)}
        format="YYYY-MM-DD"
        style={{ width: "100%" }}
      />
    </FloatingFormItem>
  </Col>

  


   <Col xs={24} sm={12} md={6}>
            <FloatingFormItem
              label="Module"
              value={module}
            >
              <Select
                placeholder="Module"
                style={{ width: "100%" }}
                value={module}
                onChange={(value) => setModule(value)}
              >
               <Option value="MDMS">MDMS</Option>
              <Option value="MDMS">CP</Option>
              </Select>
            </FloatingFormItem>
          </Col>



  <Col xs={24} sm={12} md={4}>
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

      {/* Pagination Custom Table */}
            <Table
              className="custom-table"
              columns={columns}
              dataSource={paginatedData}
              rowKey={(record, index) => record.SNo || record.AccountNumber || index}
              pagination={false}
              scroll={{ x: "max-content" }}
              bordered
              loading={loading}
              footer={renderFooter}
            />

    </div>
  );
};

export default SmsTransactionReport;
