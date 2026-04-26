import React, { useState } from "react";
import { Row, Col, Button, Table, message as antdMessage,Select,
  Pagination, } from "antd";
import { useSelector } from "react-redux";
import NetworkHeirarichy from "../NetworkHeirarichy/NetworkHeirarichy";

const StopMetersReport = () => {
  const [officeids, setOfficeids] = useState([]);
   const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState([]);
  const { Option } = Select;

    // Pagination
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

  // Redux state
  const { officeid, substation, feeder, dtr, consumerNetwork, meterNumber, viewType } =
    useSelector((state) => state.network);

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

  // --- Token API URL ---
  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
    const officeidAPI =
    "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";

  // --- Clean Data Function ---
  const cleanData = (arr) =>
    arr.map((row, index) => ({
      key: row.SNo || index + 1,
      SNo: row.SNo || index + 1,
      OfficeName: row.OfficeName || "-",
      Substation: row.Substation || "-",
      Feeder: row.Feeder || "-",
      DTRName: row["DTR Name"] || row.DTRName || "-",
      MeterNumber: row.MeterNumber || "-",
      ConsumerName: row["Consumer Name"] || row.ConsumerName || "-",
      ConsumerNo: row["Consumer No"] || row.ConsumerNo || "-",
      LastReadingDate: row["Last Reading Date"] || row.LastReadingDate || "-",
      LastReading: row["Last Reading"] || row.LastReading || "-",
    }));

  // --- Function to get access token ---
  const getAccessToken = async () => {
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

      if (!tokenRes.ok) throw new Error("Failed to fetch token");

      const tokenData = await tokenRes.json();

      return tokenData.access_token;
    } catch (err) {
      console.error("Token fetch error:", err);
      return null;
    }
  };

  // --- Fetch Data ---
// -------------------
const fetchData = async () => {
  console.log("selectedOffice:", officeid);
  if (!officeid) {
    antdMessage.warning("Please select an office");
    return;  
  }

  setLoading(true);
  try {
    // Get access token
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

    if (!tokenResponse.ok) throw new Error("Failed to fetch token");
    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    const { HirerachyType, Network } = getHierarchyParams();

     const apiUrl = `/api/server6/MDMS-0.0.1/WS/Report/getStopMetersReportDetails?HirerachyType=${HirerachyType}&Network=${Network}&OfficeId=${officeid}`;
      

    console.log("API URL:", apiUrl);

    const apiResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!apiResponse.ok) throw new Error("Failed to fetch report data");

    const result = await apiResponse.json();

    // Backend response expected: result.data
    const cleaned = cleanData(result.data || []);
    // setData(cleaned);
    setReportData(cleaned);
  } catch (error) {
    antdMessage.error(error.message || "Unknown error occurred");
  } finally {
    setLoading(false);
  }
};


  // --- Handle Submit ---
  const handleSubmit = () => {
  fetchData();
};



  // Pagination start
  const totalEntries = reportData.length;
  const paginatedData = reportData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);
    return (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 16px" }}>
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

    // Pagination end


  // --- Table Columns ---
  const Columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "OfficeName", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "DTRName", dataIndex: "DTRName", key: "DTRName" },
    { title: "MeterNumber", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Consumer Name", dataIndex: "ConsumerName", key: "ConsumerName" },
    { title: "Consumer No", dataIndex: "ConsumerNo", key: "ConsumerNo" },
    {
      title: "Last Reading Date",
      dataIndex: "LastReadingDate",
      key: "LastReadingDate",
      render: (text) => text || "-",
    },
    { title: "Last Reading", dataIndex: "LastReading", key: "LastReading" },
  ];

  return (
    <div style={{ padding: "5px" }}>
      <NetworkHeirarichy />


      <div style={{ marginTop: "12px", marginLeft: "5px" }}>
        <Row gutter={[16, 16]} wrap align="middle">
          <Col xs={24} sm={12} md={8}>
            <Button
              type="primary"
              size="small"
  onClick={fetchData}             
   className="mdms-buttons"
            >
              Submit
            </Button>
          </Col>
        </Row>
      </div>

     {/* Table */}
           <Table
             className="custom-table"
             columns={Columns}
             dataSource={paginatedData}
             rowKey={(record, index) => record.SNo || index}
             pagination={false}
             scroll={{ x: "max-content" }}
             bordered
             loading={loading}
             footer={renderFooter}
           />
    </div>
  );
};

export default StopMetersReport;
