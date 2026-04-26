import React, { useEffect, useState } from "react";
import { Col, Row, Table, Spin, Modal, Pagination } from "antd";
import ReactECharts from "echarts-for-react";
import dayjs from "dayjs";
import { EditOutlined } from "@ant-design/icons";

const DemandViolationGraph = ({ office, month }) => {
  const [data, setData] = useState([]);
  const [Tabledata, setTableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedSlice, setSelectedSlice] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [metersPagination, setMetersPagination] = useState({ current: 1, pageSize: 10 });
  const [meterDetailsPagination, setMeterDetailsPagination] = useState({ current: 1, pageSize: 10 });
  const [reportPagination, setReportPagination] = useState({ current: 1, pageSize: 10 });
  const [modalOpen, setModalOpen] = useState(false);
  const [meterDetails, setMeterDetails] = useState({ consumer: {}, billing: [] });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [reportData, setReportData] = useState([]);
  const [reportLoading, setReportLoading] = useState(false);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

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
        `/api/server5/MDMS-0.0.1/WS/getDemandViolationGraph?Month=${month}&Office=${office}`,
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
        `/api/server5/MDMS-0.0.1/WS/getConsumerAnalysisDemandViolationMeters?Month=${month}&Office=${office}&Status=${status}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
  
      const json = await res.json();
  
      const formatted = json.data.map((item, index) => ({
        key: index,
        meters: item["ConsumerAnalysisViolated"],
      }));
  
      setTableData(formatted);
    } catch (err) {
      console.error("Failed to fetch table data:", err);
    } finally {
      setLoading(false);
    }
  };
  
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
        `/api/server5/MDMS-0.0.1/WS/getHighandLowConsumptionMeterDetailsDataTable?Date=${nextMonth}01&MeterNumber=${meterNumber}&Office=100-0&Status=Violated`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      console.log("Meter Details:", json);

      const consumerDetails = json.data?.[0] || {};
      const billingData = consumerDetails.billingData || json.data || [];

      setMeterDetails({
        consumer: consumerDetails,
        billing: billingData,
      });

      setPagination({
        current: 1,
        pageSize: 10,
        total: billingData.length,
      });

      setModalOpen(true);
    } catch (err) {
      console.error("Failed to fetch meter details:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchViolatedReport = async (status) => {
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

      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getDemandViolationGrid?Date=20250401&TOTAL_COUNT=10&draw=2&length=50000&officeId=100-0&start=0&status=Violated`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const json = await res.json();
      setReportData(json.data || []);
    } catch (err) {
      console.error("Failed to fetch Violated Report:", err);
      setReportData([]);
    } finally {
      setReportLoading(false);
    }
  };

  const fetchNonViolatedReport = async (date = 20250401) => {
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
  
      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getDemandViolationGrid?Date=${date}&TOTAL_COUNT=10&draw=2&length=50000&officeId=${office}&start=${(currentPage - 1) * pageSize}&status=Non%20Violated`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
  
      const json = await res.json();
      setReportData(json.data || []);
      setPagination({
        current: currentPage,
        pageSize,
        total: json.recordsTotal || 0,
      });
    } catch (err) {
      console.error("Failed to fetch Non Violated Report:", err);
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
      align: "left",
      top: "85%",
      textStyle: {
        fontSize: 13,
        color: "#1890ff",
        fontWeight: "bold",
      },
      data: [
        {
          name: selectedSlice.status,
          icon: "circle",
          itemStyle: { color: selectedSlice.color },
        },
      ],
      selectedMode: true,
    });
  }

  useEffect(() => {
    setLoading(true);
    fetchGraphData();
    fetchGraphDataTable("");
  }, [office, month]);

  useEffect(() => {
    setPagination((prev) => ({ ...prev, current: 1 }));
  }, [Tabledata]);

  const onLegendClick = (params) => {
    if (params.name && selectedSlice && params.name === selectedSlice.status) {
      setModalData(selectedSlice);
      setIsModalOpen(true);
    }
  };

  const chartOptions = {
    tooltip: { trigger: "item", formatter: "{b}: {c}" },
    legend: legends,
    grid: { right: 120 },
    series: [
      {
        name: "Demand Violation",
        type: "pie",
        radius: "60%",
        center: ["35%", "50%"],
        data: data,
        label: {
          show: true,
          position: "inside",
          formatter: (params) => `${params.percent.toFixed(1)}%`,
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

  const onChartClick = (params) => {
    let status = "";
    let reportType = "";
  
    if (params.name.toLowerCase().includes("non")) {
      status = "Non Violated";
      reportType = "non_violated";
    } else if (params.name.toLowerCase().includes("violated")) {
      status = "Violated";
      reportType = "violated";
    }
  
    setSelectedStatus(status);
    setSelectedSlice({
      status,
      color: params.color,
      value: params.value,
      percentage: params.percent,
      type: reportType,
    });
  
    // ✅ First, fetch table data based on slice clicked
    if (status) {
      fetchGraphDataTable(status);
    }
  
    // ✅ Fetch report data ONLY if modal is opened
    if (reportType === "violated") {
      fetchViolatedReport();
    } else if (reportType === "non_violated") {
      fetchNonViolatedReport(); // ❌ Do not pass status here!
    }
  };
  
  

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
                  Demand Violation Graph for{" "}
                  {dayjs(month, "YYYYMM").format("MMM-YYYY")}
                </h5>

              <ReactECharts
                option={chartOptions}
                style={{ height: "400px" }}
                onEvents={{ click: onChartClick, legendselectchanged: onLegendClick }}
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

      {/* Meter Details Modal */}
      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        title={`Demand Violation`}
        footer={null}
        centered
        width="185vw"
        style={{
          top: 0,
          padding: 0,
          height: "80vh",
          maxWidth: "185vh",
          marginLeft: "42px",
        }}
        bodyStyle={{
          padding: "12px 16px",
          height: "100%",
          overflowY: "auto",
        }}
      >
        {meterDetails?.billing?.length > 0 ? (
          <>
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
                <Col span={12}><b>Office Name:</b> {meterDetails.consumer.OfficeName}</Col>
                <Col span={12}><b>Substation:</b> {meterDetails.consumer.Substation}</Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}><b>Feeder:</b> {meterDetails.consumer.Feeder}</Col>
                <Col span={12}><b>DTR:</b> {meterDetails.consumer.DTR}</Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}><b>Meter Number:</b> {meterDetails.consumer.MeterNumber}</Col>
                <Col span={12}><b>Consumer Number:</b> {meterDetails.consumer.ConsumerNumber}</Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}><b>Consumer Name:</b> {meterDetails.consumer.ConsumerName}</Col>
                <Col span={12}><b>Santioned Load:</b> {meterDetails.consumer.ContractedLoad}</Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}><b>Max Demand:</b> {meterDetails.consumer.Demand}</Col>
                <Col span={12}><b>Occured Date:</b> {meterDetails.consumer.DemandDate}</Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}><b>Latitude:</b> {meterDetails.consumer.Latitude}</Col>
                <Col span={12}><b>Longitude:</b> {meterDetails.consumer.Longitude}</Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}><b>Route Id:</b> {meterDetails.consumer.RouteId}</Col>
              </Row>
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
  {modalData.type === "violated"
    ? "Violated"
    : "Non Violated"}
</h6>

    {/* ✅ Added hyperlinks based on slice type */}
    {modalData.type === "violated" ? (
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          fetchViolatedReport(selectedStatus);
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
          fetchNonViolatedReport();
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
          modalData?.type === "violated"
            ? [
                { title: "SNo", dataIndex: "SNo", key: "SNo" },
                { title: "Office Name", dataIndex: "Office Name", key: "Office Name" },
                { title: "Substation Name", dataIndex: "Substation Name", key: "Substation Name" },
                { title: "Feeder Name", dataIndex: "Feeder Name", key: "Feeder Name" },
                { title: "DTR Name", dataIndex: "DTR Name", key: "DTR Name" },
                { title: "Customer Number", dataIndex: "Customer Number", key: "Customer Number" },
                { title: "Customer Name", dataIndex: "Customer Name", key: "Customer Name" },
                { title: "Meter Number", dataIndex: "Meter Number", key: "Meter Number" },
                { title: "Meter Type", dataIndex: "Meter Type", key: "Meter Type" },
                { title: "Meter Category", dataIndex: "Meter Category", key: "Meter Category" },
                { title: "Latitude", dataIndex: "Latitude", key: "Latitude" },
                { title: "Longitude", dataIndex: "Longitude", key: "Longitude" },
                { title: "Route ID", dataIndex: "Route ID", key: "Route ID" },
                { title: "Sanctioned Load", dataIndex: "Sanctioned Load", key: "Sanctioned Load" },
                { title: "Demand", dataIndex: "Demand", key: "Demand" },
                { title: "Max Demand Occurred Date & Time", dataIndex: "Max Demand Occurred Date & Time", key: "Max Demand Occurred Date & Time" },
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
              { title: "Meter Type", dataIndex: "Meter Type", key: "Meter Type" },
              { title: "Meter Category", dataIndex: "Meter Category", key: "Meter Category" },
              { title: "Latitude", dataIndex: "Latitude", key: "Latitude" },
              { title: "Longitude", dataIndex: "Longitude", key: "Longitude" },
              { title: "Route ID", dataIndex: "Route ID", key: "Route ID" },
              { title: "Sanctioned Load", dataIndex: "Sanctioned Load", key: "Sanctioned Load" },
              { title: "Demand", dataIndex: "Demand", key: "Demand" },
              { title: "Max Demand Occurred Date & Time", dataIndex: "Max Demand Occurred Date & Time", key: "Max Demand Occurred Date & Time" },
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

export default DemandViolationGraph;
