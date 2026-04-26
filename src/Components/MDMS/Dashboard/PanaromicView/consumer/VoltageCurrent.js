import React, { useState } from "react";
import { Row, Col, DatePicker, Button, message, Spin } from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../../../Others/FloatingFormItem";
import ReactECharts from "echarts-for-react";
import { barChartConfig } from "../../../Others/ChartConfigurations";

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

// 🔑 Token fetch function
const fetchToken = async () => {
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

    const tokenData = await tokenRes.json();
    if (tokenData.access_token) {
      return tokenData.access_token;
    } else {
      throw new Error("Failed to generate token");
    }
  } catch (err) {
    console.error("Token fetch error:", err);
    throw err;
  }
};

// 🛠️ Empty chart config
const emptyChartConfig = (titleText, xData = []) => ({
  backgroundColor: "#f9f9f9",
  title: { text: titleText, left: "center", top: 20 },
  xAxis: {
    type: "category",
    data: xData, // ✅ show categories if available
    name: "Date",
    nameLocation: "middle",
    nameGap: 30,
    axisLabel: { rotate: xData.length > 10 ? 45 : 0 },
  },
  yAxis: {
    type: "value",
    name: "Consumption",
    nameLocation: "middle",
    nameGap: 50,
    min: 0,
    max: 5, // ✅ fixed scale (can be removed for auto)
  },
  series: [],
  graphic: {
    type: "text",
    left: "center",
    top: "middle",
    style: {
      text: "No Data Found",
      fill: "#999",
      fontSize: 18,
      fontWeight: "bold",
    },
  },
});

const VoltageCurrent = ({ meterId }) => {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!fromDate || !toDate) {
      message.error("Please select From and To Date");
      return;
    }
    if (toDate.isBefore(fromDate, "day")) {
      message.error("To Date must be same or after From Date");
      return;
    }

    try {
      setLoading(true);

      const token = await fetchToken();

      const fromDateStr = fromDate.format("DD/MM/YYYY");
      const toDateStr = toDate.format("DD/MM/YYYY");

      const url = `/api/server6/MDMS-0.0.1/WS/getPanaromicVoltage?FromDate=${encodeURIComponent(
        fromDateStr
      )}&MeterNumber=${meterId}&ToDate=${encodeURIComponent(toDateStr)}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.status && data.responseCode === 200) {
        setChartData(data);
        message.success("Data fetched successfully!");
      } else {
        message.error("No data found for given dates.");
        setChartData(null);
      }
    } catch (err) {
      console.error("API error:", err);
      message.error("Failed to fetch data.");
      setChartData(null);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Always use common bar chart config
  const chartOptions =
    chartData && chartData.yData2?.length > 0
      ? {
          ...barChartConfig(`Voltage for MeterNumber - ${meterId}`, chartData.xData, []),
          legend: {
            data: chartData.yData2.map((s) => s.name),
          },
          yAxis: {
            type: "value",
            name: chartData.yName,
          },
          series: chartData.yData2.map((s) => ({
            ...s,
            type: "bar", // ✅ keep bar chart consistent
            data: s.data,
            itemStyle: {
              color:
                s.name === "Voltage(V)"
                  ? "#1890ff"
                  : s.name === "High Voltage Limit"
                  ? "#ff4d4f"
                  : s.name === "Low Voltage Limit"
                  ? "#52c41a"
                  : undefined,
            },
          })),
        }
      : emptyChartConfig(`Voltage for MeterNumber - ${meterId}`, chartData?.xData || []);

  return (
    <div style={{ margin: "10px", marginTop: "20px" }} className="paranomic-table">
      <Row gutter={[16, 16]}>
        {/* From Date */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="From Date" value={fromDate}>
            <DatePicker
              picker="date"
              format="DD-MMM-YYYY"
              value={fromDate}
              onChange={(val) => setFromDate(val)}
              style={{ width: "100%" }}
              disabledDate={(current) =>
                current && current > dayjs().endOf("day")
              }
            />
          </FloatingFormItem>
        </Col>

        {/* To Date */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="To Date" value={toDate}>
            <DatePicker
              picker="date"
              format="DD-MMM-YYYY"
              value={toDate}
              onChange={(val) => setToDate(val)}
              style={{ width: "100%" }}
              disabledDate={(current) =>
                current && current > dayjs().endOf("day")
              }
            />
          </FloatingFormItem>
        </Col>

        {/* Submit Button */}
        <Col xs={24} sm={12} md={6}>
          <Button
            type="primary"
            onClick={handleSubmit}
            className="mdms-buttons"
            disabled={loading}
          >
            {loading ? "Loading..." : "Submit"}
          </Button>
        </Col>
      </Row>

      {/* Chart */}
      <Row style={{ marginTop: "20px" }}>
        <Col span={24}>
          {loading ? (
            <Spin size="large" />
          ) : (
            <ReactECharts option={chartOptions} style={{ height: "400px" }} />
          )}
        </Col>
      </Row>
    </div>
  );
};

export default VoltageCurrent;
