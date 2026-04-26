import React, { useState } from "react";
import { Row, Col, DatePicker, Button, Table, message, Spin } from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../../Others/FloatingFormItem";
import ReactECharts from "echarts-for-react";

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

const fetchToken = async () => {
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

  const tokenData = await tokenRes.json();
  if (tokenData.access_token) return tokenData.access_token;
  throw new Error("Failed to generate token");
};

const SignalStrength = () => {
  const [startDate, setStartDate] = useState(dayjs("2023-05-01"));
  const [endDate, setEndDate] = useState(dayjs("2025-05-01"));
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [chartData, setChartData] = useState(null);

  const formatDate = (date) => dayjs(date).format("YYYYMMDD");

  const handleSubmit = async () => {
    if (!startDate || !endDate) {
      message.error("Please select start and end dates!");
      return;
    }

    setLoading(true);
    try {
      const token = await fetchToken();

      // 1️⃣ Fetch Table Data
      const tableUrl = `/api/server6/MDMS-0.0.1/WS/getSignalStrengthGrid?FromDate=${formatDate(
        startDate
      )}&ToDate=${formatDate(endDate)}`;
      const tableRes = await fetch(tableUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const tableJson = await tableRes.json();
      if (tableJson.status && tableJson.data) {
        setTableData(tableJson.data);
      } else {
        setTableData([]);
        message.warning("No table data found!");
      }

      // 2️⃣ Fetch Chart Data
      const chartUrl = `/api/server6/MDMS-0.0.1/WS/getSignalStrengthGraph?FromDate=${formatDate(
        startDate
      )}&ToDate=${formatDate(endDate)}`;
      const chartRes = await fetch(chartUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const chartJson = await chartRes.json();
      if (chartJson.status && chartJson.yData) {
        const values = chartJson.yData.map((item) => item.data[0]);
        const total = values.reduce((a, b) => a + b, 0);
        const percentages = values.map((v) =>
          total > 0 ? ((v / total) * 100).toFixed(2) : 0
        );

        setChartData({
          labels: chartJson.yData.map((item) => item.name),
          values: percentages,
        });
      } else {
        setChartData(null);
        message.warning("No chart data found!");
      }
    } catch (err) {
      console.error(err);
      message.error("API call failed!");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: "Meter Number", dataIndex: "Meter Number", key: "Meter Number" },
    { title: "Poor", dataIndex: "Poor", key: "Poor" },
    { title: "Average", dataIndex: "Average", key: "Average" },
    { title: "Good", dataIndex: "Good", key: "Good" },
    { title: "Excellent", dataIndex: "Excellent", key: "Excellent" },
  ];

  // 🔹 ECharts Config
  const getChartOptions = () => {
    if (!chartData) return {};
    return {
      tooltip: {
        trigger: "axis",
        formatter: (params) => `${params[0].name}: ${params[0].value}%`,
      },
      xAxis: {
        type: "category",
        data: chartData.labels,
      },
      yAxis: {
        type: "value",
        min: 0,
        max: 100,
        axisLabel: {
          formatter: "{value}%",
        },
      },
      series: [
        {
          name: "Signal Strength (%)",
          type: "bar",
          data: chartData.values,
          itemStyle: {
            color: (params) =>
              ["#EE6666", "#FAC858", "#91CC75", "#5470C6"][params.dataIndex % 4],
          },
        },
      ],
    };
  };

  return (
    <div style={{ maxWidth: "100%", margin: "10px" }} className="paranomic-table">
      {/* Date Inputs and Submit */}
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={8}>
          <FloatingFormItem label="From Date" value={startDate}>
            <DatePicker
              style={{ width: "100%" }}
              value={startDate}
              onChange={(date) => setStartDate(date)}
            />
          </FloatingFormItem>
        </Col>
        <Col span={8}>
          <FloatingFormItem label="To Date" value={endDate}>
            <DatePicker
              style={{ width: "100%" }}
              value={endDate}
              onChange={(date) => setEndDate(date)}
            />
          </FloatingFormItem>
        </Col>
        <Col span={8}>
          <Button
            type="primary"
            className="mdms-export-buttons"
            onClick={handleSubmit}
            loading={loading}
          >
            Submit
          </Button>
        </Col>
      </Row>

      {/* Loader */}
      {loading && <Spin size="large" />}


        {/* Chart */}
      {!loading && chartData && (
        <div style={{ marginTop: 30 }}>
          <ReactECharts option={getChartOptions()} style={{ height: 400 }} />
        </div>
      )}


      {/* Table */}
      {!loading && tableData.length > 0 && (
        <Table
          rowKey="Meter Number"
          columns={columns}
          dataSource={tableData}
          className="custom-tables"
          bordered
          pagination={false}
        />
      )}
    </div>
  );
};

export default SignalStrength;
