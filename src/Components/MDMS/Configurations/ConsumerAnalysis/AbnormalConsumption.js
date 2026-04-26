import React, { useEffect, useState } from "react";
import { Col, Row, Table, Spin, Modal, Pagination } from "antd";
import ReactECharts from "echarts-for-react";
import dayjs from "dayjs";

const AbnormalConsumptionGraph = ({ office, month }) => {
  const [data, setData] = useState([]);
  const [Tabledata, setTableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedSlice, setSelectedSlice] = useState(null);
  const [metersPagination, setMetersPagination] = useState({ current: 1, pageSize: 10 });

  const [modalOpen, setModalOpen] = useState(false);
  const [meterDetails, setMeterDetails] = useState({ xData: [], yData: [] });

  const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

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
        `/api/server6/MDMS-0.0.1/WS/getAbnormalConsumptionGraph?Month=${month}&Office=${office}`,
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
        `/api/server6/MDMS-0.0.1/WS/getConsumerAnalysisAbnormalConsumptionMeter?Month=${month}&Office=${office}&Status=${status}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();

      const formatted = json.data.map((item, index) => ({
        key: index,
        meters: item["AbnormalConsumptionGrid"],
      }));

      setTableData(formatted);
    } catch (err) {
      console.error("Failed to fetch table data:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch Meter Details for Modal Chart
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
        `/api/server6/MDMS-0.0.1/WS/getAbnormalConsumptionOnclickGraph?Date=${nextMonth}01&MeterNumber=${meterNumber}&OfficeId=100-0`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      console.log("Meter Details API Response:", json);

      if (json && json.status && Array.isArray(json.yData)) {
        setMeterDetails({
          xData: json.xData || [],
          yData: json.yData || [],
        });
      } else {
        setMeterDetails({ xData: [], yData: [] });
      }

      setModalOpen(true);
    } catch (err) {
      console.error("Failed to fetch meter details:", err);
      setMeterDetails({ xData: [], yData: [] });
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Chart Options
  const chartOptions = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c}",
    },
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
          formatter: (params) =>
            params.percent === 0 ? "" : `${params.percent.toFixed(1)}%`,
          fontSize: 12,
          fontWeight: "bold",
        },
      },
    ],
  };

  // ✅ Handle click on chart slice
  const onChartClick = (params) => {
    let status = "";

    if (params.name.toLowerCase().includes("normal")) {
      status = "Normal";
    } else if (params.name.toLowerCase().includes("high")) {
      status = "High";
    }

    setSelectedStatus(status);
    setSelectedSlice({
      status,
      color: params.color,
      value: params.value,
      percentage: params.percent,
    });

    if (status) {
      fetchGraphDataTable(status);
    }
  };

  // ✅ Table Columns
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

  useEffect(() => {
    setLoading(true);
    fetchGraphData();
    fetchGraphDataTable(""); // default load
  }, [office, month]);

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
                Abnormal Consumption Graph for{" "}
                {dayjs(month, "YYYYMM").format("MMM-YYYY")}
              </h5>

              <ReactECharts
                option={chartOptions}
                style={{ height: "400px" }}
                onEvents={{ click: onChartClick }}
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
              style={{ borderRadius: "4px" }}
              className="custom-pagination-table"
            />
            <div className="custom-footer">
              <div className="footer-left">
                Showing Entities{" "}
                {metersPagination.pageSize * (metersPagination.current - 1) + 1}{" "}
                to{" "}
                {Math.min(
                  metersPagination.pageSize * metersPagination.current,
                  Tabledata.length
                )}{" "}
                of {Tabledata.length}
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
                  onChange={(page, size) =>
                    setMetersPagination({ current: page, pageSize: size })
                  }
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
        title={`Abnormal Consumption`}
        footer={null}
        centered
        width="80vw"
        style={{
          top: 20,
          padding: 0,
          maxWidth: "90vw",
        }}
        bodyStyle={{
          padding: "12px 16px",
          height: "70vh",
          overflowY: "auto",
        }}
      >
        {meterDetails && meterDetails.xData.length > 0 ? (
          <ReactECharts
            option={{
              tooltip: {
                trigger: "axis",
                axisPointer: { type: "shadow" },
                formatter: (params) => {
                  let tooltip = `<b>${params[0].axisValue}</b><br/>`;
                  params.forEach((item) => {
                    tooltip += `${item.seriesName}: <b>${item.data}</b><br/>`;
                  });
                  return tooltip;
                },
              },
              legend: {
                data: meterDetails.yData.map((s) => s.name),
                orient: "horizontal",
                bottom: 0,
                textStyle: { fontSize: 12 },
              },
              grid: {
                left: "5%",
                right: "5%",
                bottom: "15%",
                top: "10%",
                containLabel: true,
              },
              xAxis: {
                type: "category",
                name: "Month",
                data: meterDetails.xData,
                axisLabel: {
                  rotate: 0,
                  fontSize: 12,
                },
              },
              yAxis: {
                type: "value",
                name: "Consumption",
                axisLabel: { fontSize: 12 },
                splitLine: { show: true },
                axisLine: {
                  show: true,
                },
              },
              series: meterDetails.yData.map((series) => ({
                name: series.name,
                type: "bar",
                barWidth: "35%",
                itemStyle: {
                  color: (params) => {
                    if (params.value < 0) return "#5470C6"; // 🔴 negative = red
                    if (series.name === "kWh") return "#4caf50"; // ✅ positive kWh = green
                    if (series.name === "kVAh") return "#2196f3"; // ✅ positive kVAh = blue
                    return "#ff9800"; // fallback
                  },
                },
                data: series.data || [],
              })),
            }}
            style={{ height: "400px", width: "100%" }}
          />
        ) : (
          <p>No details available</p>
        )}
      </Modal>
    </div>
  );
};

export default AbnormalConsumptionGraph;
