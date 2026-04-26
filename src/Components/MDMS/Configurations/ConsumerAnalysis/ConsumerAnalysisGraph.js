import React, { useEffect, useState } from "react";
import { Col, Row, Table, Spin, Modal,Pagination } from "antd";   // ✅ Modal imported
import ReactECharts from "echarts-for-react";
import dayjs from "dayjs";
import { EditOutlined } from "@ant-design/icons";

const ConsumerAnalysisGraph = ({ office, month }) => {
  const [data, setData] = useState([]);
  const [Tabledata, setTableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedSlice, setSelectedSlice] = useState(null);  
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
   // ✅ Pagination states
   const [metersPagination, setMetersPagination] = useState({ current: 1, pageSize: 10 });
   const [meterDetailsPagination, setMeterDetailsPagination] = useState({ current: 1, pageSize: 10 });
   const [reportPagination, setReportPagination] = useState({ current: 1, pageSize: 10 });

  // ✅ Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [meterDetails, setMeterDetails] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [reportData, setReportData] = useState([]);
  const [reportLoading, setReportLoading] = useState(false);
  

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  // ✅ Fetch Graph Data
  const fetchGraphData = async () => {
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
      const token = tokenData.access_token;

      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getBillingStatusGraph?Month=${month}&Office=${office}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      const { xData, ydata1 } = json;

      const formattedData = xData.map((label, index) => ({
        name: label,
        value: ydata1[index],
      }));

      setData(formattedData);
    } catch (err) {
      console.error("Failed to fetch chart data:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch Table Data with status filter
  const fetchGraphDataTable = async (status) => {
    try {
      setLoading(true);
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
      const token = tokenData.access_token;

      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getBillingStatusMeters?Month=${month}&Office=${office}&Status=${status}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();

      const formatted = json.data.map((item, index) => ({
        key: index,
        meters: item["EobMeters"],
      }));

      setTableData(formatted);
    } catch (err) {
      console.error("Failed to fetch table data:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch Meter Details when clicking edit
  const fetchMeterDetails = async (meterNumber) => {
    try {
      setLoading(true);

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
      const token = tokenData.access_token;
      const nextMonth = dayjs(month, "YYYYMM").add(1, "month").format("YYYYMM");
      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getBillingStatusMeterDataTable?Date=${nextMonth}01&MeterNumber=${meterNumber}&Status=EOB_Collected`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      console.log("Meter Details:", json);

      // ✅ Save meter details and open modal
      setMeterDetails(json);
      setPagination({
        current: 1,
        pageSize: 10,
        total: json.data.length,   // ✅ total records for footer
      });
      
      setModalOpen(true);

    } catch (err) {
      console.error("Failed to fetch meter details:", err);
    } finally {
      setLoading(false);
    }
  };
  // ✅ Fetch Collected Report
  const fetchCollectedReport = async (status) => {
    try {
      setReportLoading(true);
  
      // Fetch token first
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
      const token = tokenData.access_token;
      const nextMonth = dayjs(month, "YYYYMM").add(1, "month").format("YYYYMM");
      // Fetch report data
      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getEOBCollectedGrid?Date=${nextMonth}01&TOTAL_COUNT=10&draw=2&length=45002&officeId=${office}&start=0`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      const json = await res.json();
  
      // ✅ Assuming the response contains the data as shown in your screenshot
      setReportData(json.data || []);
    } catch (err) {
      console.error("Failed to fetch collected report:", err);
      setReportData([]);
    } finally {
      setReportLoading(false);
    }
  };
  
  
  // ✅ Fetch Not Collected Report
  const fetchNotCollectedReport = async (date = "20250401") => {
    try {
      setReportLoading(true);
  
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
      const token = tokenData.access_token;
      const nextMonth = dayjs(month, "YYYYMM").add(1, "month").format("YYYYMM");
      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getEOBNotCollectedGrid?Date=${date}&TOTAL_COUNT=10&draw=2&length=18842&officeId=${office}&start=${(currentPage - 1) * pageSize}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
  
      const json = await res.json();
      console.log("Not Collected Report:", json);
  
      setReportData(json.data || []);
      setPagination({
        current: currentPage,
        pageSize,
        total: json.recordsTotal || 0,
      });
    } catch (err) {
      console.error("Failed to fetch not collected report:", err);
    } finally {
      setReportLoading(false);
    }
  };
  
  const legends = [
    {
      orient: "vertical",
      right: 0,
      top: "top",
      align: "left",
      textStyle: { fontSize: 12 },
    },
  ];
  
  if (selectedSlice) {
    legends.push({
      orient: "vertical",
      top: "top",
      align:'left',
      top: "85%", // inside chart below default legend
      textStyle: {
        fontSize: 13,
        color: "#1890ff",
        fontWeight: "bold",
      },
      data: [
        {
          name: selectedSlice.status,
          icon: "circle",
          itemStyle: {
            color: selectedSlice.color,
          },
        },
      ],
      selectedMode: true,
    });
  }
  
  // Run when props change
  useEffect(() => {
    setLoading(true);
    fetchGraphData();
    fetchGraphDataTable(""); // default load
  }, [office, month]);

  // Reset pagination whenever new table data arrives
  useEffect(() => {
    setPagination((prev) => ({ ...prev, current: 1 }));
  }, [Tabledata]);

  const onLegendClick = (params) => {
    if (params.name && selectedSlice && params.name === selectedSlice.status) {
        setModalData(selectedSlice);
      setIsModalOpen(true);
    }
  };
  

  // ✅ Chart Options with click event
  const chartOptions = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c}",
    },
    legend: legends,
    grid: { right: 120 },
    series: [
      {
        name: "Billing Status",
        type: "pie",
        radius: "60%",
        center: ["35%", "50%"],
        data: data,
        label: {
            show: true,
            position: "inside",
            formatter: (params) => {
              return params.value === 0 ? "" : `${params.percent.toFixed(1)}%`;
            },
            fontSize: 12,
            fontWeight: "bold",
          },
          
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0, 0, 0, 0.5)",
          },
        },
      },
    ],
  };

  // ✅ Handle click on chart slice
  const onChartClick = (params) => {
    let status = "";
    let reportType = "";
  
    // Determine status and report type based on clicked slice
    if (params.name.toLowerCase().includes("notcollected")) {
      status = "Monthly_Billing_Profile_NotCollected";
      reportType = "not_collected";
    } else if (params.name.toLowerCase().includes("collected")) {
      status = "Monthly_Billing_Profile_Collected";
      reportType = "collected";
    }
  
    // ✅ FIX: Include `type` when setting selected slice
    setSelectedStatus(status);
    setSelectedSlice({
      status,
      color: params.color,
      value: params.value,
      percentage: params.percent,
      type: reportType,  // <-- ADD THIS
    });
  
    // ✅ Keep your existing bottom table fetch logic
    if (status) {
      fetchGraphDataTable(status);
    }
  
    // ✅ Call report services WITHOUT opening modal
    if (reportType === "collected") {
      fetchCollectedReport(status);
    } else if (reportType === "not_collected") {
      fetchNotCollectedReport();
    }
  };
  
// ✅ Table Columns (Meter number is clickable)
const tableColumns = [
  {
    title: <span style={{ fontWeight: "bold", color: "#fff" }}>Meters</span>,
    dataIndex: "meters",
    key: "meters",
    align: "left",
    onHeaderCell: () => ({
      style: {
        backgroundColor: "#3e5c76",
        color: "#fff",
        fontWeight: "600",
        textAlign: "left",
      },
    }),
    render: (text) => (
      <span
        style={{ color: "#1890ff", cursor: "pointer" }}
        onClick={() => fetchMeterDetails(text)}
      >
        {text}
      </span>
    ),
  },
];

const meterNumber =
Array.isArray(meterDetails?.data) && meterDetails.data.length > 0
  ? meterDetails.data[0].MeterNumber
  : "";
  
  return (
    <div style={{ padding: "15px" }}>
        <Row gutter={16}>
          {/* Graph */}
          <Col xs={24} md={12}>
            {loading ? (
              <Spin />
            ) : (
              <div
                style={{
                  backgroundColor: "#868b8f10",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                  padding: "20px",
                  borderRadius: "4px",
                }}
              >
                <h5
                  style={{
                    textAlign: "left",
                    marginBottom: "12px",
                    fontWeight: "600",
                    fontSize: "14px",
                    color: "#003366",
                  }}
                >
                  Billing Status Graph for{" "}
                  {dayjs(month, "YYYYMM").format("MMM-YYYY")}
                </h5>

                <ReactECharts
                  option={chartOptions}
                  style={{ height: "400px" }}
                  onEvents={{ click: onChartClick,
                  legendselectchanged: onLegendClick, 
                  }}
                />
              </div>
            )}
          </Col>

        {/* Table */}
        <Col xs={24} md={12}>
        <div className="table-wrapper-with-footer">
          <Table
            rowKey="key"
            dataSource={Tabledata.slice(
              (metersPagination.current - 1) * metersPagination.pageSize,
              metersPagination.current * metersPagination.pageSize
            )}
            columns={tableColumns}
            bordered
            size="small"
            pagination={false}
            style={{ borderRadius: "4px", }}
            className="custom-pagination-table"
          />
          <div className="custom-footer">
            <div className="footer-left">
              Showing Entities {metersPagination.pageSize * (metersPagination.current - 1) + 1} to{" "}
              {Math.min(metersPagination.pageSize * metersPagination.current, Tabledata.length)} of {Tabledata.length}
            </div>
            <div className="footer-right">
              <Pagination
                current={metersPagination.current}
                pageSize={metersPagination.pageSize}
                total={Tabledata.length}
                showSizeChanger
                simple
                showLessItems
                pageSizeOptions={["10", "20", "30", "50"]}
                onChange={(page, size) => setMetersPagination({ current: page, pageSize: size })}
              />
            </div>
          </div>
        </div>
      </Col>


        </Row>
   

      {/* ✅ Modal for Meter Details */}
      <Modal
      open={modalOpen}
      onCancel={() => setModalOpen(false)}
      title={`Billing Status`}
      footer={null}
      centered // ✅ ensures true center
      width="185vw"
      style={{
        top: 0,
        padding: 0,
        height: "80vh",   // ✅ same as width (square shape)
        maxWidth: "185vh", // ✅ force square: width = height
        marginLeft:"42px",
      }}
      bodyStyle={{
        padding: "12px 16px",
        height: "100%",
        overflowY: "auto", // ✅ scrolling inside
      }}
    >
{meterDetails && meterDetails.data && meterDetails.data.length > 0 ? (
  <>
    {/* --- Consumer Info Section --- */}
    <div
      style={{
        background: "#f9f9f9",
        padding: "16px",
        marginBottom: "16px",
        borderRadius: "8px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
      }}
    >
      <Row gutter={16}>
        <Col span={12}><b>Office Name:</b> {meterDetails.data[0].OfficeName}</Col>
        <Col span={12}><b>Substation:</b> {meterDetails.data[0].Substation}</Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}><b>Feeder:</b> {meterDetails.data[0].Feeder}</Col>
        <Col span={12}><b>DTR:</b> {meterDetails.data[0].DTR}</Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}><b>Meter Number:</b> {meterDetails.data[0].MeterNumber}</Col>
        <Col span={12}><b>Consumer Number:</b> {meterDetails.data[0].AccountNumber}</Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}><b>Consumer Name:</b> {meterDetails.data[0].Name}</Col>
        <Col span={12}><b>Sanctioned Load:</b> {meterDetails.data[0].ConsMaxDemand}</Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}><b>Latitude:</b> {meterDetails.data[0].Latitude}</Col>
        <Col span={12}><b>Longitude:</b> {meterDetails.data[0].Longitude}</Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}><b>Route ID:</b> {meterDetails.data[0].RouteId}</Col>
      </Row>
    </div>

    {/* --- Billing Data Table with custom footer --- */}
    <div className="table-wrapper-with-footer">
      <Table
        rowKey="ResetDate"
        dataSource={meterDetails.data.slice(
            (currentPage - 1) * pageSize,
            currentPage * pageSize
          )}
          
        bordered
        size="small"
        pagination={false}
        className="custom-pagination-table"
        scroll={{ x: "max-content" }}
        columns={[
          { title: "Time", dataIndex: "ResetDate", key: "ResetDate" },
          { title: "TOU Code", dataIndex: "TOUCode", key: "TOUCode" },
          { title: "kWh Import", dataIndex: "ActiveEnergyKWHImport", key: "ActiveEnergyKWHImport" },
          { title: "kWh Export", dataIndex: "ActiveEnergykWhExport", key: "ActiveEnergykWhExport" },
          { title: "kVAh Import", dataIndex: "ApparentEnergykVAhImport", key: "ApparentEnergykVAhImport" },
          { title: "kVAh Export", dataIndex: "ApparentEnergykVAhExport", key: "ApparentEnergykVAhExport" },
          { title: "Avg Pf", dataIndex: "AvgPf", key: "AvgPf" },
          { title: "Max Demand", dataIndex: "MaxDemand", key: "MaxDemand" },
        ]}
      />

      {/* ✅ Custom Footer with light gray border */}
      <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "8px 12px",
        borderBottom: "1px solid #e8e8e8",
        borderLeft: "1px solid #e8e8e8",
        borderRight: "1px solid #e8e8e8",
        background: "#fafafa",
      }}
    >
      {/* Left side text */}
      <div>
        Showing Entities {pageSize * (currentPage - 1) + 1} to{" "}
        {Math.min(pageSize * currentPage, pagination.total)} of {pagination.total}
      </div>
    
      {/* Right side pagination */}
      <Pagination
        current={currentPage}
        pageSize={pageSize}
        total={pagination.total}
        showSizeChanger
        simple
        showLessItems
        pageSizeOptions={["10", "20", "30", "50"]}
        style={{ marginBottom: 6 }}   // ✅ small gap above pagination
        onChange={(page, size) => {
          setCurrentPage(page);
          setPageSize(size);
        }}
      />
    </div>
    
      
      
    </div>
  </>
) : (
  <p>No details available</p>
)}
</Modal>

<Modal
open={isModalOpen}
onCancel={() => setIsModalOpen(false)}
footer={null}
width={1200}
>
{modalData && (
  <div>
  <h6 style={{ marginBottom: "-4px", fontWeight: "600", fontSize: "16px" }}>
  {modalData.type === "collected"
    ? "Monthly Billing Profile Collected"
    : "Monthly Billing Profile Not Collected"}
</h6>

    {/* ✅ Added hyperlinks based on slice type */}
    {modalData.type === "collected" ? (
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          fetchCollectedReport(selectedStatus);
        }}
        style={{
          color: "#1890ff",
          textDecoration: "underline",
          fontWeight: "500",
          cursor: "pointer",
          marginBottom: "15px",
          display: "inline-block",
        }}
      >
      </a>
    ) : (
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          fetchNotCollectedReport();
        }}
        style={{
          color: "#fa541c",
          textDecoration: "underline",
          fontWeight: "500",
          cursor: "pointer",
          marginBottom: "15px",
          display: "inline-block",
        }}
      >
      </a>
    )}
  </div>
)}


{/* ✅ Table / Loader Section */}
{reportLoading ? (
    <Spin
      size="large"
      style={{ display: "block", textAlign: "center", margin: "20px 0" }}
    />
  ) : reportData && reportData.length > 0 ? (
    <div className="table-wrapper-with-footer">
      <Table
        rowKey={(record, index) => index}
        dataSource={reportData.slice(
          (currentPage - 1) * pageSize,
          currentPage * pageSize
        )}
        columns={
          modalData?.type === "collected"
            ? [
                { title: "SNo", dataIndex: "SNo", key: "SNo" },
                { title: "Office Name", dataIndex: "Office Name", key: "Office Name" },
                { title: "Substation Name", dataIndex: "Substation Name", key: "Substation Name" },
                { title: "Feeder Name", dataIndex: "Feeder Name", key: "Feeder Name" },
                { title: "DTR Name", dataIndex: "DTR Name", key: "DTR Name" },
                { title: "Customer Number", dataIndex: "Customer Number", key: "Customer Number" },
                { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name" },
                { title: "Meter Number", dataIndex: "Meter Number", key: "Meter Number" },
                { title: "TOU Code", dataIndex: "TOU Code", key: "TOU Code" },
                { title: "Tou kWh Import", dataIndex: "Tou kWh Import", key: "Tou kWh Import" },
                { title: "Tou kWh Export", dataIndex: "Tou kWh Export", key: "Tou kWh Export" },
                { title: "Tou kVArh Import", dataIndex: "Tou kVArh Import", key: "Tou kVArh Import" },
                { title: "Tou kVArh Export", dataIndex: "Tou kVArh Export", key: "Tou kVArh Export" },
                { title: "Tou kVAh Import", dataIndex: "Tou kVAh Import", key: "Tou kVAh Import" },
                { title: "Tou kVAh Export", dataIndex: "Tou kVAh Export", key: "Tou kVAh Export" },
              ]
            : [
                { title: "SNo", dataIndex: "SNo", key: "SNo" },
                { title: "Office Name", dataIndex: "Office Name", key: "Office Name" },
                { title: "Substation Name", dataIndex: "Substation Name", key: "Substation Name" },
                { title: "Feeder Name", dataIndex: "Feeder Name", key: "Feeder Name" },
                { title: "DTR Name", dataIndex: "DTR Name", key: "DTR Name" },
                { title: "Customer Number", dataIndex: "Customer Number", key: "Customer Number" },
                { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name" },
                { title: "Meter Number", dataIndex: "Meter Number", key: "Meter Number" },
                { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load" },
                { title: "Meter Type", dataIndex: "Meter Type", key: "Meter Type" },
                { title: "Meter Category", dataIndex: "Meter Category", key: "Meter Category" },
                { title: "Route ID", dataIndex: "Route ID", key: "Route ID" },
                { title: "Latitude", dataIndex: "Latitude", key: "Latitude" },
                { title: "Longitude", dataIndex: "Longitude", key: "Longitude" },
              ]
        }
        pagination={false}
        bordered
        size="small"
        scroll={{ x: "max-content" }}
        className="custom-pagination-table"  // ✅ SAME STYLE AS FIRST MODAL
      />
  
      {/* ✅ Custom Footer with Pagination */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "8px 12px",
          borderBottom: "1px solid #e8e8e8",
          borderLeft: "1px solid #e8e8e8",
          borderRight: "1px solid #e8e8e8",
          background: "#fafafa",
        }}
      >
        {/* Left Side Text */}
        <div>
          Showing Entities {pageSize * (currentPage - 1) + 1} to{" "}
          {Math.min(pageSize * currentPage, reportData.length)} of {reportData.length}
        </div>
  
        {/* Right Side Pagination */}
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={reportData.length}
          showSizeChanger
          simple
          showLessItems
          pageSizeOptions={["10", "20", "30", "50"]}
          style={{ marginBottom: 6 }}
          onChange={(page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          }}
        />
      </div>
    </div>
  ) : (
    <p>No report data available</p>
  )}  
  
</Modal>
    </div>
  );
};

export default ConsumerAnalysisGraph;
