import React, { useState } from "react";
import { Radio, Select, DatePicker, Row, Col, Button, message } from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../../../Others/FloatingFormItem";
import ReactECharts from "echarts-for-react";
import axios from "axios";

const { Option } = Select;

const tokenUrl = "/api/server2/MDMS-0.0.1/oauth/token";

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

const PeerConsumption = () => {
  const [mode, setMode] = useState("monthly");
  const [energyType, setEnergyType] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [monthlyChartData, setMonthlyChartData] = useState(null);
  const [dailyChartData, setDailyChartData] = useState(null);

  const handleSubmit = async () => {
    if (!energyType) {
      message.error("Please select Energy Type");
      return;
    }

    if (mode === "monthly" && !fromDate) {
      message.error("Please select Month");
      return;
    }

    if (mode === "daily") {
      if (!fromDate || !toDate) {
        message.error("Please select From and To Date");
        return;
      }
      if (toDate.isBefore(fromDate, "day")) {
        message.error("To Date must be same or after From Date");
        return;
      }
    }

    try {
      const token = await fetchToken();

      let url = "";
      if (mode === "monthly") {
        const month = fromDate.format("MMM-YYYY");
        url = `/api/server6/MDMS-0.0.1/WS/getMonthlyPeerConsumptionGraph?meterNumber=C1014663&month=${month}&parameter=${energyType}`;
      } else {
        const from = fromDate.format("DD-MMM-YYYY");
        const to = toDate.format("DD-MMM-YYYY");
        url = `/api/server6/MDMS-0.0.1/WS/getDailyPeerConsumptionGraph?fromDate=${from}&meterNumber=C1014663&parameter=${energyType}&toDate=${to}`;
      }

      const { data } = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.status && data.responseCode === 200) {
        if (mode === "monthly") {
          setMonthlyChartData(data);
        } else {
          setDailyChartData(data);
        }
        message.success("Data fetched successfully!");
      } else {
        message.error("Failed to fetch data");
      }
    } catch (error) {
      console.error(error);
      message.error("Error fetching data");
    }
  };

  const getChartOptions = (chartData) => {
    if (!chartData) return {};

    return {
      tooltip: { trigger: "axis" },
      legend: { data: chartData.yData2.map((item) => item.name) },
      xAxis: { type: "category", name: chartData.xName, data: chartData.xData },
      yAxis: { type: "value", name: chartData.yName },
      series: chartData.yData2.map((item) => ({
        name: item.name,
        type: item.type,
        data: item.data,
      })),
    };
  };

  return (
    <div style={{ marginTop: "5px" }} className="paranomic-table">
      {/* Mode Selection */}
      <Row gutter={[16, 16]} align="middle" justify="center">
        <Col xs={24} style={{ textAlign: "center" }}>
          <Radio.Group
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
            }}
          >
            <Radio value="monthly">Monthly</Radio>
            <Radio value="daily">Daily</Radio>
          </Radio.Group>
        </Col>
      </Row>

      {/* Parameter + Dates + Submit */}
      <Row gutter={[16, 16]} style={{ margin: "5px" }}>
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="Parameter" value={energyType}>
            <Select
              value={energyType}
              onChange={(val) => setEnergyType(val)}
              allowClear
              style={{ width: "100%" }}
            >
              <Option value="KWH">kWh</Option>
              <Option value="KVAH">kVAh</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        {mode === "monthly" && (
          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem label="Month" value={fromDate}>
              <DatePicker
                picker="month"
                format="MM-YYYY"
                value={fromDate}
                placeholder=""
                style={{ width: "100%" }}
                onChange={(val) => setFromDate(val)}
                disabledDate={(current) =>
                  current && current > dayjs().endOf("month")
                }
              />
            </FloatingFormItem>
          </Col>
        )}

        {mode === "daily" && (
          <>
            <Col xs={24} sm={12} md={6}>
              <FloatingFormItem label="From Date" value={fromDate}>
                <DatePicker
                  format="DD-MM-YYYY"
                  value={fromDate}
                  placeholder=""
                  style={{ width: "100%" }}
                  onChange={(val) => setFromDate(val)}
                  disabledDate={(current) =>
                    current && current > dayjs().endOf("day")
                  }
                />
              </FloatingFormItem>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <FloatingFormItem label="To Date" value={toDate}>
                <DatePicker
                  format="DD-MM-YYYY"
                  value={toDate}
                  placeholder=""
                  style={{ width: "100%" }}
                  onChange={(val) => setToDate(val)}
                  disabledDate={(current) =>
                    current && current > dayjs().endOf("day")
                  }
                />
              </FloatingFormItem>
            </Col>
          </>
        )}

        <Col span={24} sm={12} md={6}>
          <Button type="primary" onClick={handleSubmit} className="mdms-buttons">
            Submit
          </Button>
        </Col>
      </Row>

      {/* Chart */}
      <div style={{ marginTop: 20 }}>
        {mode === "monthly" && monthlyChartData && (
          <ReactECharts option={getChartOptions(monthlyChartData)} style={{ height: 400 }} />
        )}
        {mode === "daily" && dailyChartData && (
          <ReactECharts option={getChartOptions(dailyChartData)} style={{ height: 400 }} />
        )}
      </div>
    </div>
  );
};

export default PeerConsumption;
