// src/components/FrequencyIndexReport.js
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
import { useSelector, useDispatch } from "react-redux";
import { setViewType } from "../redux/networkSlice";
import NetworkHeirarichyConsumerMeter from "../Others/NetworkHeirarichyConsumerMeter"; // ✅ fixed path

const { Option } = Select;

const FrequencyIndexReport = () => {
  const dispatch = useDispatch();

  // Force hierarchy to show full network view
  useEffect(() => {
    dispatch(setViewType("network"));
  }, [dispatch]);

  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [data, setData] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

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
      return { HirerachyType: "NetworkId", Network: meterNumber };
    if (consumerNetwork && viewType === "network")
      return { HirerachyType: "NetworkId", Network: consumerNetwork };
    if (dtr && viewType === "network")
      return { HirerachyType: "NetworkId", Network: dtr };
    if (feeder && viewType === "network")
      return { HirerachyType: "NetworkId", Network: feeder };
    if (substation && viewType === "network")
      return { HirerachyType: "NetworkId", Network: substation };
    if (viewType === "network")
      return { HirerachyType: "NetworkId", Network: "ALL" };
    return { HirerachyType: "Office", Network: "ALL" };
  };

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  // --- Clean Data Dynamically ---
  const cleanData = (arr) =>
    arr.map((row, index) => ({
      key: row.SNo || index + 1,
      ...row,
    }));

  // --- Fetch Report Data ---
  const fetchData = async ({ fromDate, toDate, office, page, pageSize }) => {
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

      const { HirerachyType, Network } = getHierarchyParams();
      const formattedFromDate = fromDate.format("DD-MMM-YYYY");
      const formattedToDate = toDate.format("DD-MMM-YYYY");

      const apiUrl = `/api/server6/MDMS-0.0.1/WS/Report/getFrequencyIndexReport?HirerachyType=${HirerachyType}&FromDate=${formattedFromDate}&ToDate=${formattedToDate}&NetworkId=${Network}&OfficeId=${office}&TOTAL_COUNT=${pageSize}&draw=2&length=${pageSize}&start=${
        (page - 1) * pageSize
      }`;

      const apiResponse = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!apiResponse.ok) throw new Error("Failed to fetch report");

      const result = await apiResponse.json();
      const cleaned = cleanData(result?.data || []);
      setData(cleaned);
      setReportData(cleaned); // sync reportData
      setCurrentPage(1); // Reset page
    } catch (error) {
      antdMessage.error(error.message || "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  // --- Handle Submit ---
  const handleSubmit = () => {
    if (!fromDate || !toDate || !officeid) {
      antdMessage.warning("Please select all fields");
      return;
    }

    fetchData({
      fromDate,
      toDate,
      office: officeid,
      page: currentPage,
      pageSize,
    });
  };

  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Office", dataIndex: "Office", key: "Office" },
    { title: "Substation Name", dataIndex: "Substation Name", key: "Substation Name" },
    { title: "Feeder Name", dataIndex: "Feeder Name", key: "Feeder Name" },
    { title: "DTR Name", dataIndex: "Dtr Name", key: "Dtr Name" },
    { title: "Meter Number", dataIndex: "Meter Number", key: "Meter Number" },
    { title: "Element Type", dataIndex: "Element Type", key: "Element Type" },
    { title: "HES Vendor Name", dataIndex: "HES Vendor Name", key: "HES Vendor Name" },
    { title: "Date Time", dataIndex: "Date Time", key: "Date Time" },
    { title: "Frequency", dataIndex: "Frequency", key: "Frequency" },
    { title: "Threshold", dataIndex: "Threshold", key: "Threshold" },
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
          <Col span={8}>
            <FloatingFormItem label="From Date" value={fromDate}>
              <DatePicker
                value={fromDate}
                onChange={setFromDate}
                format="YYYY-MM-DD"
                className="network-select"
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>
          <Col span={8}>
            <FloatingFormItem label="To Date" value={toDate}>
              <DatePicker
                value={toDate}
                onChange={setToDate}
                format="YYYY-MM-DD"
                className="network-select"
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>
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
        columns={columns}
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

export default FrequencyIndexReport;
