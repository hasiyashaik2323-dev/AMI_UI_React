import React, { useState } from "react";
import { Row, Col, Radio, DatePicker, Select, Spin, message, Button, Modal } from "antd";
import dayjs from "dayjs";
import OfficeComponent from "../NetworkHeirarichy/OfficeComponent";
import FloatingFormItem from "../Others/FloatingFormItem";
import ReactECharts from "echarts-for-react";
import { barChartConfig } from "../Others/ChartConfigurations";
import NetworkwiseConsumptionOnClick from "./NetworkwiseConsumptionOnClick";
import NetworkStrip from "../NetworkHeirarichy/NetworkStrip";

const { Option } = Select;

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

// 🔑 Token fetch function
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

const NetworkwiseConsumption = () => {
  const [selectedOffice, setSelectedOffice] = useState(null);
  const [timeType, setTimeType] = useState("Daily");
  const [flowType, setFlowType] = useState("Import");
  const [chartType, setChartType] = useState("Bar");

  // Inputs
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);
  const [selectedWeekType, setSelectedWeekType] = useState("Weekly");
  const [type, setType] = useState('Consumption');

  const [clickData, setClickData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Chart state
  const [chartOption, setChartOption] = useState(null);
  const [loading, setLoading] = useState(false);

  // Static lists
  const years = Array.from({ length: 10 }, (_, i) => dayjs().year() - i);
  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];
  const weekTypes = ["Weekly", "Weekdays", "Weekends"];

  const handleOfficeChange = (office) => {
    setSelectedOffice(office);
  };

  // ✅ Clear chart immediately when timeType changes
  const handleTimeTypeChange = (val) => {
    setTimeType(val);
    setChartOption(null);
  };

  // 🔥 Build URL dynamically
  const buildUrl = () => {
    if (!selectedOffice) return null;
    const param = flowType === "Import" ? "IMP" : "EXP";

    switch (timeType) {
      case "Daily":
        return `/api/server6/MDMS-0.0.1/WS/getAreawiseConsumptionDailyGraph?Date=${selectedDate.format(
          "YYYYMMDD"
        )}&Office=${selectedOffice}&Param=${param}`;

      case "Weekly":
        return `/api/server6/MDMS-0.0.1/WS/getWeeklyGraph?Month=${months[selectedMonth - 1]}&Office=${selectedOffice}&Param=${param}&Week=${selectedWeekType}&Year=${selectedYear}`;

      case "Monthly":
        return `/api/server6/MDMS-0.0.1/WS/getAreawiseConsumptionmonthlyGraph?Month=${dayjs()
          .month(selectedMonth - 1)
          .year(selectedYear)
          .format("MMM-YYYY")}&Office=${selectedOffice}&Param=${param}`;

      case "Holiday":
        return `/api/server6/MDMS-0.0.1/WS/getHolidayGraph?Office=${selectedOffice}&Param=${param}&Year=${selectedYear}`;

      default:
        return null;
    }
  };

  const onChartClick = (params) => {
    console.log("Clicked data:", params);

    setClickData({
      category: params.name,
      value: params.value,
      seriesName: params.seriesName,
      office: selectedOffice,
      timeType,
      flowType,
      chartType,
      selectedDate: selectedDate ? selectedDate.format("YYYY-MM-DD") : null,
      selectedYear,
      selectedMonth,
      selectedWeekType,

    });
    setIsModalOpen(true);
  };

  const chartEvents = {
    click: onChartClick,
  };

  // 🔥 Fetch data on Submit
  const handleSubmit = async () => {
    const url = buildUrl();
    if (!url) {
      message.warning("Please select an office before submitting");
      return;
    }

    try {
      setLoading(true);
      setChartOption(null); // ✅ Clear chart before fetching

      const token = await fetchToken();
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.status && data.responseCode === 200) {
        const categories = data.xData || [];
        const series =
          data.yData?.map((s) => ({
            name: s.name,
            type: chartType.toLowerCase(),
            data: s.data,
            barWidth: "50%",
            itemStyle: { borderRadius: [5, 5, 0, 0] },
          })) || [];

        if (categories.length && series.length) {
          setChartOption({
            ...barChartConfig(data.xName + " vs " + data.yName, categories, []),
            series,
            legend: { show: true, bottom: 0, left: "center" },
          });
        } else {
          setChartOption(null);
          message.info("No data available for this selection");
        }
      } else {
        setChartOption(null);
        message.error("Failed to fetch data");
      }
    } catch (err) {
      console.error(err);
      setChartOption(null);
      message.error("Error fetching chart data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <Row gutter={16}>
        {/* Office Component */}
        <Col span={24}>
          <NetworkStrip />
        </Col>
      </Row>
        <Row gutter={16}>
        <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group value={type} onChange={(e) => setType(e.target.value)}>
            <Radio value="Consumption">Consumption</Radio>
            <Radio value="Demand">Demand</Radio>
          </Radio.Group>
        </Col>
        {/* Time Type */}
        <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group value={timeType} onChange={(e) => handleTimeTypeChange(e.target.value)}>
            <Radio value="Daily">Daily</Radio>
            <Radio value="Weekly">Weekly</Radio>
            <Radio value="Monthly">Monthly</Radio>
            <Radio value="Holiday">Holiday</Radio>
          </Radio.Group>
        </Col>

        {/* Flow Type */}
        <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group value={flowType} onChange={(e) => setFlowType(e.target.value)}>
            <Radio value="Import">Import</Radio>
            <Radio value="Export">Export</Radio>
          </Radio.Group>
        </Col>

        {/* Chart Type */}
        <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group value={chartType} onChange={(e) => setChartType(e.target.value)}>
            <Radio value="Line">Line</Radio>
            <Radio value="Bar">Bar</Radio>
          </Radio.Group>
        </Col>
      </Row>

      {/* Conditional Inputs */}
      <Row gutter={16} style={{ marginTop: 16 }}>
        {timeType === "Daily" && (
          <Col span={6}>
            <FloatingFormItem label="Select Date" value={selectedDate}>
              <DatePicker
                format="DD-MMM-YYYY"
                value={selectedDate}
                onChange={(d) => setSelectedDate(d)}
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>
        )}

        {timeType === "Weekly" && (
          <>
            <Col span={6}>
              <FloatingFormItem label="Select Year" value={selectedYear}>
                <Select value={selectedYear} onChange={setSelectedYear} style={{ width: "100%" }}>
                  {years.map((y) => (
                    <Option key={y} value={y}>{y}</Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>
            <Col span={6}>
              <FloatingFormItem label="Select Month" value={selectedMonth}>
                <Select value={selectedMonth} onChange={setSelectedMonth} style={{ width: "100%" }}>
                  {months.map((m, i) => (
                    <Option key={i + 1} value={i + 1}>{m}</Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>
            <Col span={6}>
              <FloatingFormItem label="Select Week Type" value={selectedWeekType}>
                <Select value={selectedWeekType} onChange={setSelectedWeekType} style={{ width: "100%" }}>
                  {weekTypes.map((w) => (
                    <Option key={w} value={w}>{w}</Option>
                  ))}
                </Select>
              </FloatingFormItem>
            </Col>
          </>
        )}

        {timeType === "Monthly" && (
          <Col span={6}>
            <FloatingFormItem label="Select Month" value={selectedMonth}>
              <DatePicker
                picker="month"
                format="MMM-YYYY"
                value={dayjs(`${selectedYear}-${selectedMonth}-01`)}
                onChange={(d) => {
                  setSelectedYear(d.year());
                  setSelectedMonth(d.month() + 1);
                }}
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>
        )}

        {( timeType === "Holiday") && (
          <Col span={6}>
            <FloatingFormItem label="Select Year" value={selectedYear}>
              <Select value={selectedYear} onChange={setSelectedYear} style={{ width: "100%" }}>
                {years.map((y) => (
                  <Option key={y} value={y}>{y}</Option>
                ))}
              </Select>
            </FloatingFormItem>
          </Col>
        )}

        <Col span={6} style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
          <Button
            onClick={handleSubmit}
            loading={loading}
            className="mdms-export-buttons"
            type="primary"
          >
            Submit
          </Button>
        </Col>
      </Row>

      {/* Chart Section */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24} style={{ textAlign: "center" }}>
          {loading ? (
            <Spin tip="Loading chart..." />
          ) : chartOption ? (
            <ReactECharts option={chartOption} style={{ height: 400 }} onEvents={chartEvents}/>
          ) : (
            <div
              style={{
                height: 400,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "1px dashed #ccc",
                borderRadius: 8,
                color: "#999",
                fontSize: 16,
                background: "#fafafa",
              }}
            >
              No Data Available
            </div>
          )}
        </Col>
      </Row>

      <Modal
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width="80%"
        centered
      >
        <NetworkwiseConsumptionOnClick clickData={clickData} />
      </Modal>
    </div>
  );
};

export default NetworkwiseConsumption;