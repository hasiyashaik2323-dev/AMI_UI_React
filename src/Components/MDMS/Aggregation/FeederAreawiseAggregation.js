import React, { useEffect, useState } from "react";
import OfficeComponent from "../NetworkHeirarichy/OfficeComponent";
import {
  Col,
  Row,
  Radio,
  Spin,
  message,
  Button,
  DatePicker,
  Select,
  Form,
} from "antd";
import ReactECharts from "echarts-for-react";
import dayjs from "dayjs";
import FloatingFormItem from "../Others/FloatingFormItem"; // ✅ import your floating form item

const { Option } = Select;

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
const categoryTypeUrl = "/api/server5/MDMS-0.0.1/WS/getCategoryType";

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

const FeederAreawiseAggregation = () => {
  const [timeType, setTimeType] = useState("Daily");
  const [flowType, setFlowType] = useState("Import");
  const [chartType, setChartType] = useState("Bar");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [chartData, setChartData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(dayjs()); // default today

  // API URLs
  const getApiUrl = (category, timeType, flowType, selectedDate) => {
    const param = flowType === "Import" ? "IMP" : "EXP";

    if (timeType === "Daily") {
      const dateStr = selectedDate.format("YYYYMMDD"); // e.g. 20230915
      return `/api/server5/MDMS-0.0.1/WS/getFeederAreawiseAggregationDailyGraph?Category=${category}&Date=${dateStr}&Office=100-0&Param=${param}`;
    } else {
      const monthStr = selectedDate.format("MMM-YYYY"); // e.g. Sep-2023
      return `/api/server5/MDMS-0.0.1/WS/getFeederAreawiseAggregationMonthlyGraph?Category=${category}&Month=${monthStr}&Office=100-0&Param=${param}`;
    }
  };

  // Fetch CategoryTypes only once
  useEffect(() => {
    const fetchCategoryTypes = async () => {
      try {
        setLoading(true);
        const token = await fetchToken();

        const res = await fetch(categoryTypeUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (data?.status && Array.isArray(data.data)) {
          const uniqueCategories = [
            ...new Set(data.data.map((item) => item.CategoryType)),
          ];
          setCategories(uniqueCategories);
        } else {
          message.error("Failed to load Category Types");
        }
      } catch (err) {
        console.error(err);
        message.error("Error fetching Category Types");
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryTypes();
  }, []);

  // Submit button handler
  const handleSubmit = async () => {
    try {
      setLoading(true);
      const token = await fetchToken();
      const url = getApiUrl(selectedCategory, timeType, flowType, selectedDate);

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data?.status && Array.isArray(data?.yData)) {
        setChartData(data);
      } else {
        setChartData(null);
        message.warning("No chart data found");
      }
    } catch (err) {
      console.error(err);
      message.error("Error fetching chart data");
    } finally {
      setLoading(false);
    }
  };

  // Chart config
  const getChartOptions = () => {
    if (!chartData) return {};

    return {
      tooltip: { trigger: "axis" },
      legend: { data: chartData.yData.map((item) => item.name) },
      xAxis: {
        type: "category",
        data: chartData.xData,
        name: chartData.xName || "X",
      },
      yAxis: {
        type: "value",
        name: chartData.yName || "Y",
      },
      series: chartData.yData.map((item) => ({
        name: item.name,
        type: chartType.toLowerCase(),
        data: item.data,
      })),
    };
  };

  return (
    <div style={{ padding: 16 }}>
      <Form layout="vertical">
        <Row gutter={16}>
          <Col span={8}>
            <OfficeComponent />
          </Col>

          {/* CategoryType Dropdown with FloatingFormItem */}
          <Col span={8}>
            {loading ? (
              <Spin />
            ) : (
              <FloatingFormItem label="Category Type" value={selectedCategory} required>
                <Select
                  placeholder="Select Category Type"
                  style={{ width: "100%" }}
                  value={selectedCategory}
                  onChange={(val) => setSelectedCategory(val)}
                  allowClear
                >
                  {categories.map((cat, index) => (
                    <Option key={index} value={cat}>
                      {cat}
                    </Option>
                  ))}
                </Select>
              </FloatingFormItem>
            )}
          </Col>
        </Row>

        <Row gutter={16} style={{ marginTop: 16 }}>
          {/* Time Type */}
          <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
            <Radio.Group
              value={timeType}
              onChange={(e) => setTimeType(e.target.value)}
            >
              <Radio value="Daily">Daily</Radio>
              <Radio value="Monthly">Monthly</Radio>
            </Radio.Group>
          </Col>

          {/* Flow Type */}
          <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
            <Radio.Group
              value={flowType}
              onChange={(e) => setFlowType(e.target.value)}
            >
              <Radio value="Import">Import</Radio>
              <Radio value="Export">Export</Radio>
            </Radio.Group>
          </Col>

          {/* Chart Type */}
          <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
            <Radio.Group
              value={chartType}
              onChange={(e) => setChartType(e.target.value)}
            >
              <Radio value="Line">Line</Radio>
              <Radio value="Bar">Bar</Radio>
            </Radio.Group>
          </Col>

          {/* Date Picker with FloatingFormItem */}
          <Col span={6}>
            <FloatingFormItem label="Select Date" value={selectedDate}>
              {timeType === "Daily" ? (
                <DatePicker
                  format="DD-MMM-YYYY"
                  value={selectedDate}
                  style={{ width: "100%" }}
                  onChange={(date) => setSelectedDate(date)}
                />
              ) : (
                <DatePicker
                  picker="month"
                  format="MMM-YYYY"
                  value={selectedDate}
                  style={{ width: "100%" }}
                  onChange={(date) => setSelectedDate(date)}
                />
              )}
            </FloatingFormItem>
          </Col>
        </Row>

        <Row style={{ marginTop: 16 }}>
          <Col span={24} style={{ textAlign: "center" }}>
            <Button type="primary" onClick={handleSubmit} className="mdms-export-buttons">
              Submit
            </Button>
          </Col>
        </Row>
      </Form>

      {/* Chart Display */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
          {loading ? (
            <Spin />
          ) : chartData ? (
            <ReactECharts option={getChartOptions()} style={{ height: 400 }} />
          ) : (
            <p style={{ textAlign: "center" }}>No Data Available</p>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default FeederAreawiseAggregation;
