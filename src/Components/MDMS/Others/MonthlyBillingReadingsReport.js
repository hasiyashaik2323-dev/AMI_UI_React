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

const { Option } = Select;

const MonthlyBillingReadingsReport = () => {
  const [officeids, setOfficeids] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  
  const [billGroup, setBillGroup] = useState(undefined);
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

  // --- Generate Columns Dynamically ---
  const generateColumns = (data) => {
    if (!data || data.length === 0) return [];
    return Object.keys(data[0]).map((key) => ({
      title: key,
      dataIndex: key,
      key,
    }));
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

  // --- Fetch Report Data ---
const fetchData = async ({ office, page, pageSize }) => {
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

    //  Only required parameters
    const apiUrl = `/api/server6/MDMS-0.0.1/WS/Report/getmonthlyBillingReadingsReport?Network=${Network}&Bill%20Group=${billGroup || "ALL"}&OfficeId=${office}&Report%20Type=ALL&TOTAL_COUNT=10&draw=2&length=${pageSize}&start=${(page - 1) * pageSize}`;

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
    setReportData(cleaned);
    setCurrentPage(1);
  } catch (error) {
    antdMessage.error(error.message || "Unknown error occurred");
  } finally {
    setLoading(false);
  }
};

  // --- Handle Submit ---
  const handleSubmit = () => {
  if (!selectedOffice || !billGroup) {
    antdMessage.warning("Please select all fields");
    return;
  }

  fetchData({
    office: selectedOffice,
    page: currentPage,
    pageSize,
  });
};


  const columns =[
  { title: "S.No", dataIndex: "Sl No", key: "Sl No" },
  { title: "Meter Number", dataIndex: "Meter Number", key: "Meter Number" },
  { title: "Current Date", dataIndex: "Current Date", key: "Current Date" },
  { title: "History1 Date", dataIndex: "History1 Date", key: "History1 Date" },
  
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

          

          {/* Bill Group Select */}
          <Col span={8}>
            <FloatingFormItem 
             label={
                <>
                  <span className="text-danger">*</span> Bill Group
                </>
              }
            value={billGroup}
             style={{ width: "100%" }}
            >
              <Select
                value={billGroup}
                onChange={(val) => setBillGroup(val)}
                placeholder=""
                style={{ width: "100%" }}
              >
                <Option value="WC">WC</Option>
                <Option value="CT">CT</Option>
              </Select>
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

export default MonthlyBillingReadingsReport;
