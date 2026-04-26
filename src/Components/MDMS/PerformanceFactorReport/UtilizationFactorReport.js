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
import { DownloadOutlined } from '@ant-design/icons';
import { useSelector } from "react-redux";
import NetworkHeirarichy from "../NetworkHeirarichy/NetworkHeirarichy";

const { Option } = Select;


const UtilizationFactorReport = () => {
  const [officeids, setOfficeids] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
//Pagination code
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [reportData, setReportData] = useState([]);

  const { officeid, substation, feeder, dtr, consumerNetwork, meterNumber, viewType } =
    useSelector((state) => state.network);

  const getHierarchyParams = () => {
    if (meterNumber && viewType === "network") return { HirerachyType: "Network", Network: meterNumber };
    if (consumerNetwork && viewType === "network") return { HirerachyType: "Network", Network: consumerNetwork };
    if (dtr && viewType === "network") return { HirerachyType: "Network", Network: dtr };
    if (feeder && viewType === "network") return { HirerachyType: "Network", Network: feeder };
    if (substation && viewType === "network") return { HirerachyType: "Network", Network: substation };
    if (viewType === "network") return { HirerachyType: "Network", Network: "ALL" };
    return { HirerachyType: "Office", Network: "ALL" };
  };

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
  const officeidAPI = "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";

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

  const cleanData = (arr) => {
    return arr.map((row, index) => {
      return {
        SNo: row.SNo || index + 1,
        OfficeName: row.OfficeName || "-",
        Substation: row.Substation || "-",
        Feeder: row.Feeder || "-",
        DTRName: row.DTRName || "-",
        DTRCode: row["DTR Code"] || "-",
        DTRCapacity: row["DTR Capacity"] || "-",
        MaxKVA: row["MAX KVA"] || "-",
        UtilizationFactor: row["Utilization Factor"] || "-",
      };
    });
  };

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

      const formattedFromDate = fromDate.format("YYYYMMDD");
      const formattedToDate = toDate.format("YYYYMMDD");

      const apiUrl = `/api/server5/MDMS-0.0.1/WS/PerformanceFactorReport/getUtilizationFactorReportDetails?HirerachyType=${HirerachyType}&FromDate=${formattedFromDate}&ToDate=${formattedToDate}&Network=${Network}&OfficeId=${officeid}&TOTAL_COUNT=${pageSize}&draw=2&length=${pageSize}&start=${(page - 1) * pageSize}`;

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
           setReportData(cleaned); // ✅ sync reportData
           setCurrentPage(1); // Reset page
         } catch (error) {
           antdMessage.error(error.message || "Unknown error occurred");
         } finally {
           setLoading(false);
         }
       };

  const handleSubmit = () => {
    if (!fromDate || !toDate || !selectedOffice) {
      antdMessage.warning("Please select all fields");
      return;
    }

    fetchData({
      fromDate,
      toDate,
      office: selectedOffice,
      page,
      pageSize,
    });
  };

  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "DTR Code", dataIndex: "DTRCode", key: "DTRCode" },
    { title: "DTR Capacity", dataIndex: "DTRCapacity", key: "DTRCapacity" },
    { title: "MAX KVA", dataIndex: "MaxKVA", key: "MaxKVA" },
    { title: "Utilization Factor", dataIndex: "UtilizationFactor", key: "UtilizationFactor" },
  ];

  // Export functions
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Utilization Factor");

    worksheet.addRow(columns.map(col => col.title)).font = { bold: true };

    data.forEach((row) => {
      worksheet.addRow(columns.map(col => row[col.dataIndex]));
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "UtilizationFactorReport.xlsx"
    );
  };

  const exportCSV = () => {
    const header = columns.map(col => col.title).join(",");
    const rows = data.map((row) =>
      columns.map(col => row[col.dataIndex]).join(",")
    );
    const csvContent = [header, ...rows].join("\n");

    saveAs(
      new Blob([csvContent], { type: "text/csv;charset=utf-8;" }),
      "UtilizationFactorReport.csv"
    );
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Utilization Factor Report", 14, 10);
    doc.autoTable({
      head: [columns.map(col => col.title)],
      body: data.map((row) => columns.map(col => row[col.dataIndex])),
    });
    doc.save("UtilizationFactorReport.pdf");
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
            <NetworkHeirarichy />
          </Col>
          <Col span={8}>
            <FloatingFormItem label="From Date" value={fromDate}>
              <DatePicker
                value={fromDate}
                onChange={setFromDate}
                format="YYYY-MM-DD"
                className="network-select"
                style={{width:'100%'}}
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
                                style={{width:'100%'}}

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

export default UtilizationFactorReport;
