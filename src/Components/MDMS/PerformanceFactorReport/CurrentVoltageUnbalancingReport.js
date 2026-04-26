import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  DatePicker,
  Button,
  Table,Select,Pagination,
  message as antdMessage,
} from "antd";
import FloatingFormItem from "../Others/FloatingFormItem";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DownloadOutlined } from "@ant-design/icons";
import NetworkHeirarchy from "./NetworkHeirarchy";

const { Option } = Select;

  const CurrentVoltageUnbalancingReport = () => {
  const [officeids, setOfficeids] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [toDate, setToDate] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  //Pagination code
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [reportData, setReportData] = useState([]);
  

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
  const officeidAPI =
    "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";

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

  // Clean nulls → "-"
  // Replace spaces with underscores so it matches column dataIndex
const cleanData = (arr) =>
  arr.map((row, index) => {
    const newRow = { key: index };
    Object.entries(row).forEach(([k, v]) => {
     newRow[k] = v ?? "-";

    });
    return newRow;
  });


  // Fetch office list on mount
  useEffect(() => {
    const fetchOffices = async () => {
      try {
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

        if (!tokenRes.ok) throw new Error("Failed to fetch access token");
        const tokenData = await tokenRes.json();
        const token = tokenData.access_token;

        const officeRes = await fetch(officeidAPI, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const officeJson = await officeRes.json();
        const transformed = renameKeys([officeJson.officetree], keyMap);
        setOfficeids(transformed);
        setSelectedOffice(transformed[0]?.value);
      } catch (err) {
        console.error("Error fetching office list:", err);
      }
    };

    fetchOffices();
  }, []);

  // -------------------
  // Fetch Data Dynamically
  // -------------------
  const fetchData = async ({  toDate, office }) => {
    setLoading(true);
    try {
      // Get token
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

      // Format dates
      const formattedToDate = toDate.format("YYYYMMDD");

      // API URL
      const apiUrl = `/api/server5/MDMS-0.0.1/WS/PerformanceFactorReport/getCurrentVoltageUnbalancingReportDetails?Date=${formattedToDate}&OfficeId=${office}&Network=ALL`;

      const apiResponse = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      const textResult = await apiResponse.text();
      console.log("API raw response:", textResult); // Debug what backend sends

      let result;
      try {
        result = JSON.parse(textResult);
      } catch (e) {
        throw new Error(
          "Backend did not return valid JSON. Response was: " +
            textResult.slice(0, 200)
        );
      }
//  Now pagination works
      const cleaned = cleanData(result?.data || []);
    setData(cleaned);
    setReportData(cleaned); 
  } catch (error) {
    antdMessage.error(error.message || "Unknown error occurred");
  } finally {
    setLoading(false);
  }
};

  // -------------------
  // Submit Handler
  // -------------------
  const handleSubmit = () => {
    if ( !toDate || !selectedOffice) {
      antdMessage.warning("Please select all fields");
      return;
    }

    fetchData({
      toDate,
      office: selectedOffice,
    });
  };

  // -------------------
  // Table Columns (fixed keys)
  // -------------------
  const columns = [
  { title: "SNo", dataIndex: "SNo", key: "SNo" },
  { title: "Fiscal Period", dataIndex: "Fiscal Period", key: "Fiscal Period" },
  { title: "Fiscal Time", dataIndex: "Fiscal Time", key: "Fiscal Time" },
  { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
  { title: "SSName", dataIndex: "SSName", key: "SSName" },
  { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
{ title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },


  { title: "DTR Capacity", dataIndex: "DTR Capacity", key: "DTR Capacity" },
  { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },

  { title: "Max R Phase", dataIndex: "Max R Phase", key: "Max R Phase" },
  { title: "Max Y Phase", dataIndex: "Max Y Phase", key: "Max Y Phase" },
  { title: "Max B Phase", dataIndex: "Max B Phase", key: "Max B Phase" },

  { title: "Min R Phase", dataIndex: "Min R Phase", key: "Min R Phase" },
  { title: "Min Y Phase", dataIndex: "Min Y Phase", key: "Min Y Phase" },
  { title: "Min B Phase", dataIndex: "Min B Phase", key: "Min B Phase" },

  { title: "Avg R Phase", dataIndex: "Avg R Phase", key: "Avg R Phase" },
  { title: "Avg Y Phase", dataIndex: "Avg Y Phase", key: "Avg Y Phase" },
  { title: "Avg B Phase", dataIndex: "Avg B Phase", key: "Avg B Phase" },

  { title: "Max R Phase Vol", dataIndex: "Max R Phase Vol", key: "Max R Phase Vol" },
  { title: "Max Y Phase Vol", dataIndex: "Max Y Phase Vol", key: "Max Y Phase Vol" },
  { title: "Max B Phase Vol", dataIndex: "Max B Phase Vol", key: "Max B Phase Vol" },

  { title: "Min R Phase Vol", dataIndex: "Min R Phase Vol", key: "Min R Phase Vol" },
  { title: "Min Y Phase Vol", dataIndex: "Min Y Phase Vol", key: "Min Y Phase Vol" },
  { title: "Min B Phase Vol", dataIndex: "Min B Phase Vol", key: "Min B Phase Vol" },

  { title: "Avg R Phase Vol", dataIndex: "Avg R Phase Vol", key: "Avg R Phase Vol" },
  { title: "Avg Y Phase Vol", dataIndex: "Avg Y Phase Vol", key: "Avg Y Phase Vol" },
  { title: "Avg B Phase Vol", dataIndex: "Avg B Phase Vol", key: "Avg B Phase Vol" },

  { title: "Cal C Avg", dataIndex: "Cal C Avg", key: "Cal C Avg" },
  { title: "Cal V Avg", dataIndex: "Cal V Avg", key: "Cal V Avg" },

  { title: "Current Unbalance", dataIndex: "Current Unbalance", key: "Current Unbalance" },
  { title: "Voltage Unbalance", dataIndex: "Voltage Unbalance", key: "Voltage Unbalance" },
];






  // -------------------
  // Export Functions
  // -------------------
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Current Voltage Unbalancing Report Details");

    worksheet.addRow(columns.map((col) => col.title)).font = { bold: true };

    data.forEach((row) => {
      worksheet.addRow(columns.map((col) => row[col.dataIndex]));
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "Current Voltage Unbalancing Report Details.xlsx"
    );
  };

  const exportCSV = () => {
    const header = columns.map((col) => col.title).join(",");
    const rows = data.map((row) =>
      columns.map((col) => row[col.dataIndex]).join(",")
    );
    const csvContent = [header, ...rows].join("\n");

    saveAs(
      new Blob([csvContent], { type: "text/csv;charset=utf-8;" }),
      "Current Voltage Unbalancing Report Details.csv"
    );
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("CurrentVoltageUnbalancingReportDetails", 14, 10);
    doc.autoTable({
      head: [columns.map((col) => col.title)],
      body: data.map((row) => columns.map((col) => row[col.dataIndex])),
    });
    doc.save("Current Voltage Unbalancing Report Details.pdf");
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
      // Pagination logic end
      


  return (
    <div className="container">
      <div className="form-box">
        <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 20 }}>
          <Col xs={24}>
            <NetworkHeirarchy />
          </Col>

          
         {/* To Date */}
          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem label="Date" value={toDate}>
              <DatePicker
                value={toDate}
                placeholder=""
                onChange={(date) => setToDate(date)}
                format="YYYY-MM-DD"
                className="network-select"
                
              />
            </FloatingFormItem>
          </Col>

          {/* Submit Button */}
           <Col span={8}  className="mb-3 d-flex justify-content-center"
            xs={24}
            sm={12}
            md={6}
            style={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}
          >
            <Button
              type="primary"
              className="mdms-buttons"
              style={{ marginTop: 5, width: "100px" }}
              onClick={handleSubmit}
            >
              Submit
            </Button>
          </Col>
        </Row>
        
      </div>

      {/* Export Buttons */}
      <div style={{ margin: "8px 0 12px 8px" }}>
        <Button
          size="sm"
          icon={<DownloadOutlined />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            marginRight: "8px",
          }}
          onClick={exportExcel}
        >
          Excel
        </Button>
        <Button
          size="sm"
          icon={<DownloadOutlined />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            marginRight: "8px",
          }}
          onClick={exportCSV}
        >
          CSV
        </Button>
        <Button
          size="sm"
          icon={<DownloadOutlined />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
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

export default CurrentVoltageUnbalancingReport;
