import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  DatePicker,
  Button,
  Table,
  Select,
  Pagination,
  message as antdMessage,
} from "antd";
import FloatingFormItem from "./FloatingFormItem";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DownloadOutlined } from "@ant-design/icons";
import { useSelector } from "react-redux";
import NetworkHeirarichyConsumerMeter from "./NetworkHeirarichyConsumerMeter";
import dayjs from "dayjs"; 

const { Option } = Select;

const MonthlyBillingsCount = () => {
  const [officeids, setOfficeids] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState(undefined);

  const [readType, setReadType] = useState(null); 
  const [data, setData] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const [apiUrl, setApiUrl] = useState("");

const [billMonth, setBillMonth] = useState(null); // for Bill Month picker

  const {
    officeid,
    substation,
    feeder,
    dtr,
    consumerNetwork,
    meterNumber,
    viewType,
  } = useSelector((state) => state.network);

  // --- Hierarchy Params ---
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

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
  const officeidAPI =
    "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";

  // --- Office Hierarchy Transform ---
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

  // --- Clean Data Dynamically ---
  const cleanData = (arr) =>
    arr.map((row, index) => ({
      key: row.SNo || index + 1,
      ...row,
    }));

  // --- Fetch Office List ---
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

  // --- Handle Submit ---
const handleSubmit = async () => {
  if (!readType || !fromDate || !toDate || !billMonth) {
    antdMessage.error("Please select ReadType, Bill Month, FromDate, and ToDate");
    return;
  }

  const billMonthStr = dayjs(billMonth).startOf("month").format("DD-MMM-YYYY"); // formatted BillMonth


  let url = "";
  if (readType === "OfficeWise") {
    url = `/api/server6/MDMS-0.0.1/WS/Report/getMonthlyBillingCountOfficeWiseReportDetails?BillMonth=${billMonthStr}&FromDate=${dayjs(fromDate).format("YYYYMMDD")}&Network=ALL&OfficeId=${selectedOffice}&ToDate=${dayjs(toDate).format("YYYYMMDD")}`;
  } else if (readType === "BillGroupWise") {
    url = `/api/server6/MDMS-0.0.1/WS/Report/getMonthlyBillingCountBillGroupWiseReportDetails?BillMonth=${billMonthStr}&FromDate=${dayjs(fromDate).format("YYYYMMDD")}&Network=ALL&OfficeId=${selectedOffice}&ToDate=${dayjs(toDate).format("YYYYMMDD")}`;
  }

  console.log(" Final API:", url);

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

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        
      },
    });

    const result = await res.json();
    console.log(" API Raw Response:", result);

    //  Detect plain array vs object
    let rows = [];
    if (Array.isArray(result)) {
      rows = result;
    } else if (result.data && Array.isArray(result.data)) {
      rows = result.data;
    } else {
      rows = [];
    }

    if (rows.length > 0) {
      const cleaned = cleanData(rows);
      setData(cleaned);
      setReportData(cleaned);
    } else {
      antdMessage.error("No data found");
      setData([]);
      setReportData([]);
    }
  } catch (err) {
    console.error("API Error", err);
    antdMessage.error("API Error");
  } finally {
    setLoading(false);
  }
};


  // --- Table Columns (fixed for OfficeWise API, you can switch if needed) ---
  const columns = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Single Phase Total Meter", dataIndex: "Single Phase Tot Mtr", key: "Single Phase Tot Mtr" },
    { title: "Three Phase Total Meter", dataIndex: "Three Phase Tot Mtr", key: "Three Phase Tot Mtr" },
    { title: "Total", dataIndex: "Total", key: "Total" },
    { title: "Single Phase Bill Meter", dataIndex: "Single Phase Bill Mtr", key: "Single Phase Bill Mtr" },
    { title: "Three Phase Bill Meter", dataIndex: "Three Phase Bill Mtr", key: "Three Phase Bill Mtr" },
    { title: "Total1", dataIndex: "Total1", key: "Total1" },
    { title: "Percentage", dataIndex: "Percentage", key: "Percentage" },
  ];

   const columnsGroup = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Category Name", dataIndex: "Cat Name", key: "Cat Name", render: (text) => (text && text.trim() !== "" ? text : "-"),  },
    { title: "Single Phase Total Meter", dataIndex: "Single Phase Tot Mtr", key: "Single Phase Tot Mtr" },
    { title: "Three Phase Total Meter", dataIndex: "Three Phase Tot Mtr", key: "Three Phase Tot Mtr" },
    { title: "Total", dataIndex: "Total", key: "Total" },
    { title: "Single Phase Bill Meter", dataIndex: "Single Phase Bill Mtr", key: "Single Phase Bill Mtr" },
    { title: "Three Phase Bill Meter", dataIndex: "Three Phase Bill Mtr", key: "Three Phase Bill Mtr" },
    { title: "Total1", dataIndex: "Total1", key: "Total1" },
    { title: "Percentage", dataIndex: "Percentage", key: "Percentage" },
  ];



  // --- Export Functions ---
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("LoadSurvey");
    worksheet.addRow(columns.map((col) => col.title)).font = { bold: true };
    data.forEach((row) => {
      worksheet.addRow(columns.map((col) => row[col.dataIndex]));
    });
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "LoadSurveyReport.xlsx"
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
      "LoadSurveyReport.csv"
    );
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Load Survey Report", 14, 10);
    doc.autoTable({
      head: [columns.map((col) => col.title)],
      body: data.map((row) => columns.map((col) => row[col.dataIndex])),
    });
    doc.save("LoadSurveyReport.pdf");
  };

  // --- Pagination ---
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
            getPopupContainer={(triggerNode) => triggerNode.parentNode}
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

  return (
    <div className="container">
      <div className="form-box">
        <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 20 }}>
          <Col xs={24}>
            <NetworkHeirarichyConsumerMeter />
          </Col>

          {/* Read Type */}
          <Col span={8}>
            <FloatingFormItem
              label={
                <>
                  <span className="text-danger">*</span> Read Types
                </>
              }
              value={readType}
              style={{ width: "100%" }}
            >
              <Select
                value={readType}
                onChange={(val) => {
                  setReadType(val);
                  setFromDate(null);
                  setToDate(null);
                }}
                placeholder=""
                style={{ width: "100%" }}
              >
                <Option value="OfficeWise">OfficeWise</Option>
                <Option value="BillGroupWise">BillGroupWise</Option>
              </Select>
            </FloatingFormItem>
          </Col>

          {/* Bill Month */}


          <Col span={8}>
            <FloatingFormItem
              label={
                <>
                  <span className="text-danger">*</span> Bill Month
                </>
              }
              value={toDate}
              style={{ width: "100%" }}
            >
              <DatePicker
  picker="month"
  value={billMonth}
  onChange={setBillMonth}
  format="MMM-YYYY"
  style={{ width: "100%" }}
/>

            </FloatingFormItem>
          </Col>
          

          {/* From / To Date */}
          {readType && (
            <>
              <Col span={8}>
                <FloatingFormItem
                  label={
                    <>
                      <span className="text-danger">*</span> Reading Date From
                    </>
                  }
                  value={fromDate}
                  style={{ width: "100%" }}
                >
                  <DatePicker
                    value={fromDate}
                    onChange={setFromDate}
                    format="YYYY-MM-DD"
                    style={{ width: "100%" }}
                  />
                </FloatingFormItem>
              </Col>

              <Col span={8}>
                <FloatingFormItem
                  label={
                    <>
                      <span className="text-danger">*</span> To
                    </>
                  }
                  value={toDate}
                  style={{ width: "100%" }}
                >
                  <DatePicker
                    value={toDate}
                    onChange={setToDate}
                    placeholder=""
                    format="YYYY-MM-DD"
                    style={{ width: "100%" }}
                  />
                </FloatingFormItem>
              </Col>
            </>
          )}

          <Col span={8}>
            <Button
              type="primary"
              className="mdms-buttons"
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

      {/* Custom Table */}
      <Table
        className="custom-pagination-table"
  columns={readType === "BillGroupWise" ? columnsGroup : columns}       
   dataSource={paginatedData}
        rowKey={(record) => record.key}
        pagination={false}
        scroll={{ x: "max-content" }}
        bordered
        loading={loading}
        footer={renderFooter}
      />
    </div>
  );
};

export default MonthlyBillingsCount;
