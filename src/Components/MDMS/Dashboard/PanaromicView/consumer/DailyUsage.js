import React, { useState } from "react";
import { Row, Col, Select, DatePicker, Button, message, Modal, Spin } from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../../../Others/FloatingFormItem";
import ReactECharts from "echarts-for-react";
import axios from "axios";
import { barChartConfig } from "../../../Others/ChartConfigurations";

const { Option } = Select;

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

// ✅ Token Generation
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

// ✅ Reusable Empty Chart Config with Axes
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

const DailyUsage = ({ meterId }) => {
  const [parameter, setParameter] = useState(null);
  const [fromMonth, setFromMonth] = useState(null);
  const [toMonth, setToMonth] = useState(null);
  const [usageData, setUsageData] = useState(null);
  const [loadData, setLoadData] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [clickedDate, setClickedDate] = useState(null);
  const [authToken, setAuthToken] = useState(null);

  // For modal chart
  const [modalChartData, setModalChartData] = useState(null);
  const [loadingModal, setLoadingModal] = useState(false);

  const handleSubmit = async () => {
    if (!parameter) {
      message.error("Please select Parameter");
      return;
    }
    if (!fromMonth || !toMonth) {
      message.error("Please select From and To Date");
      return;
    }
    if (toMonth.isBefore(fromMonth, "day")) {
      message.error("To Date must be same or after From Date");
      return;
    }

    try {
      const token = await fetchToken();
      setAuthToken(token);

      const fromDate = fromMonth.format("DD/MM/YYYY");
      const toDate = toMonth.format("DD/MM/YYYY");

      const loadUrl = `/api/server6/MDMS-0.0.1/WS/getDailyLoadPattern?FromDate=${fromDate}&MeterNumber=${meterId}&Parameter=${parameter}&ToDate=${toDate}`;
      const usageUrl = `/api/server6/MDMS-0.0.1/WS/getdailyUsageConsumption?FromDate=${fromDate}&MeterNumber=${meterId}&Parameter=${parameter}&ToDate=${toDate}`;

      const [loadRes, usageRes] = await Promise.all([
        axios.get(loadUrl, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(usageUrl, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (loadRes.data.status) setLoadData(loadRes.data);
      if (usageRes.data.status) setUsageData(usageRes.data);

      if (loadRes.data.status || usageRes.data.status) {
        message.success("Data fetched successfully!");
      } else {
        message.error("Failed to fetch data");
      }
    } catch (error) {
      console.error(error);
      message.error("Error fetching data");
    }
  };

  // ✅ Chart Click -> fetch API for that date
  const handleChartClick = async (params) => {
    if (params && params.name) {
      const date = params.name;
      setClickedDate(date);
      setIsModalVisible(true);
      setLoadingModal(true);
      setModalChartData(null);

      try {
        const token = authToken || (await fetchToken());

        const onClickUrl = `/api/server6/MDMS-0.0.1/WS/getDailyLoadPatternOnClick?Date=${date}&MeterNumber=${meterId}`;
        const res = await axios.get(onClickUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.status && res.data.xData && res.data.yData?.length > 0) {
          setModalChartData(res.data);
        } else {
          message.warning("No data found for selected date");
          setModalChartData(null);
        }
      } catch (err) {
        console.error(err);
        message.error("Error fetching modal data");
      } finally {
        setLoadingModal(false);
      }
    }
  };

  return (
    <div style={{ margin: "10px", marginTop: "20px" }} className="paranomic-table">
      <Row gutter={[16, 16]}>
        {/* Parameter Dropdown */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="Parameter" value={parameter}>
            <Select
              placeholder=""
              value={parameter}
              onChange={(val) => setParameter(val)}
              allowClear
              style={{ width: "100%" }}
            >
              <Option value="KWH">kWh</Option>
              <Option value="KVAH">kVAh</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        {/* From Date */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="From Date" value={fromMonth}>
            <DatePicker
              picker="day"
              format="DD-MMM-YYYY"
              placeholder=""
              value={fromMonth}
              onChange={(val) => setFromMonth(val)}
              style={{ width: "100%" }}
              disabledDate={(current) => current && current > dayjs().endOf("day")}
            />
          </FloatingFormItem>
        </Col>

        {/* To Date */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="To Date" value={toMonth}>
            <DatePicker
              picker="day"
              format="DD-MMM-YYYY"
              placeholder=""
              value={toMonth}
              onChange={(val) => setToMonth(val)}
              style={{ width: "100%" }}
              disabledDate={(current) => current && current > dayjs().endOf("day")}
            />
          </FloatingFormItem>
        </Col>

        {/* Submit Button */}
        <Col xs={24} sm={12} md={6}>
          <Button type="primary" onClick={handleSubmit} className="mdms-buttons">
            Submit
          </Button>
        </Col>
      </Row>

      {/* ✅ Load Consumption Chart */}
      <div style={{ marginTop: "10px" }}>
        {loadData && loadData.status && loadData.yData?.length > 0 ? (
          loadData.yData.map((series, idx) => (
            <div key={idx} style={{ marginBottom: "10px" }}>
              <ReactECharts
                option={{
                  ...barChartConfig("Daily Load Pattern", loadData.xData, series.data),
                  backgroundColor: "#f9f9f9",
                    yAxis: {
                        type: "value",
                        name: "Consumption", // ✅ Always show
                        nameLocation: "middle",
                        nameGap: 50,
                    },
                }}
                style={{ height: 400 }}
                onEvents={{ click: handleChartClick }}
              />
            </div>
          ))
        ) : (
          <ReactECharts
            option={emptyChartConfig("Daily Load Pattern", loadData?.xData || [])}
            style={{ height: 400 }}
          />
        )}
      </div>

      {/* ✅ Usage Consumption Chart */}
      <div style={{ marginTop: "10px" }}>
        {usageData && usageData.status && usageData.yData?.length > 0 ? (
          usageData.yData.map((series, idx) => (
            <div key={idx} style={{ marginBottom: "10px" }}>
              <ReactECharts
                option={{
                  ...barChartConfig("Daily Usage Pattern", usageData.xData, series.data),
                  backgroundColor: "#f9f9f9",
                yAxis: {
                    type: "value",
                    name: "Consumption", // ✅ Always show
                    nameLocation: "middle",
                    nameGap: 50,
                },
                }}
                style={{ height: 400 }}
                onEvents={{ click: handleChartClick }}
              />
            </div>
          ))
        ) : (
          <ReactECharts
            option={emptyChartConfig("Daily Usage Pattern", usageData?.xData || [])}
            style={{ height: 400 }}
          />
        )}
      </div>

      {/* ✅ Modal with Bar Chart */}
      <Modal
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={1100}
      >
        {loadingModal ? (
          <Spin size="large" style={{ display: "flex", justifyContent: "center" }} />
        ) : modalChartData && modalChartData.yData?.length > 0 ? (
          modalChartData.yData.map((series, idx) => (
            <div key={idx} style={{ marginBottom: "10px" }}>
              <ReactECharts
                option={{
                  ...barChartConfig(
                    `Daily Load Pattern on ${clickedDate}`,
                    modalChartData.xData,
                    series.data
                  ),
                  backgroundColor: "#f9f9f9",
                yAxis: {
                    type: "value",
                    name: "Consumption", // ✅ Always show
                    nameLocation: "middle",
                    nameGap: 50,
                },
                }}
                style={{ height: 400 }}
              />
            </div>
          ))
        ) : (
          <ReactECharts
            option={emptyChartConfig(
              `Daily Load Pattern on ${clickedDate}`,
              modalChartData?.xData || []
            )}
            style={{ height: 400 }}
          />
        )}
      </Modal>
    </div>
  );
};

export default DailyUsage;
