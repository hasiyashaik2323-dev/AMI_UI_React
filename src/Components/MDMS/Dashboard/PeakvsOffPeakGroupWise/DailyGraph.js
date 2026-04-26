import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  Select,
  Spin,
  message,
  Radio,
  Checkbox,
  DatePicker,
  Button,
  Table,
  Tabs,
  Pagination,
} from "antd";
import OfficeComponent from "../../NetworkHeirarichy/OfficeComponent";
import FloatingFormItem from "../../Others/FloatingFormItem";
import dayjs from "dayjs";
import ReactECharts from "echarts-for-react";
import { barChartConfig } from "../../Others/ChartConfigurations";

const { Option } = Select;
const { TabPane } = Tabs;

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

const DailyGraph = () => {
  const [office, setOffice] = useState("100-0");
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [loading, setLoading] = useState(false);

  const [period, setPeriod] = useState("daily");
  const [modes, setModes] = useState(["Peak", "Off-Peak", "Normal"]);
  const [chartType, setChartType] = useState("line");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const [graphData, setGraphData] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const [periodDetailsData, setPeriodDetailsData] = useState([]);

  const [activeTab, setActiveTab] = useState("graph"); // ✅ controlled tab

  // 📌 Pagination states for TimePeriod Table
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const consumerlist = `/api/server6/MDMS-0.0.1/WS/getConsumerGroups?Office=${office}`;
  const periodDetails = `/api/server6/MDMS-0.0.1/WS/gettodPeriodDetails`;

  // 🔽 Fetch consumer groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoading(true);
        const token = await fetchToken();

        const res = await fetch(consumerlist, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch consumer groups");

        const json = await res.json();
        if (json.status && json.data) {
          setGroups(json.data);
        } else {
          setGroups([]);
          message.warning("No consumer groups found");
        }
      } catch (err) {
        message.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGroups();
  }, [office]);

  // 🔽 Fetch period details once
  useEffect(() => {
    const fetchPeriodDetails = async () => {
      try {
        const token = await fetchToken();
        const res = await fetch(periodDetails, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch period details");

        const json = await res.json();
        if (json.status && json.data) {
          setPeriodDetailsData(json.data);
        }
      } catch (err) {
        message.error(err.message);
      }
    };
    fetchPeriodDetails();
  }, []);

  // 🔽 Fetch Graph Data when "Submit" is clicked
  const handleSubmit = async () => {
    if (!selectedGroup || !fromDate || !toDate || modes.length === 0) {
      message.warning("Please select all required fields");
      return;
    }

    try {
      setLoading(true);
      setSubmitted(true);

      const token = await fetchToken();

      // normalize Off-Peak → OffPeak
      const normalizedModes = modes.map((m) =>
        m === "Off-Peak" ? "OffPeak" : m
      );

      // build all params except Param
      const params = new URLSearchParams({
        FromDate:
          period === "daily"
            ? dayjs(fromDate).format("YYYYMMDD")
            : dayjs(fromDate).format("YYYYMM"),
        ToDate:
          period === "daily"
            ? dayjs(toDate).format("YYYYMMDD")
            : dayjs(toDate).format("YYYYMM"),
        GroupName: selectedGroup,
        Period: period,
      });

      // append Param manually with raw commas
      const queryString = `${params.toString()}&Param=${normalizedModes.join(",")}`;

      // 🔀 Switch API based on period
      const endpoint =
        period === "daily"
          ? "/api/server6/MDMS-0.0.1/WS/getDailyGraph"
          : "/api/server6/MDMS-0.0.1/WS/getMonthlyGraph";

      const graphurl = `${endpoint}?${queryString}`;
      console.log("Graph URL:", graphurl);

      const res = await fetch(graphurl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch graph data");

      const json = await res.json();
      setGraphData(json);
      setActiveTab("graph"); // ✅ auto-switch to Graph tab on submit
    } catch (err) {
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Chart config
  const chartOption =
    graphData && graphData.status
      ? {
          ...barChartConfig(
            `${selectedGroup} - ${period.toUpperCase()}`,
            graphData.xData,
            graphData.yData.map((d) => ({
              name: d.name,
              type: chartType,
              data: d.data,
            }))
          ),
          legend: { show: true, bottom: 0 },
        }
      : null;

  // ✅ Table columns
  const columns = [
    { title: "Period", dataIndex: "Period", key: "Period" },
    { title: "From", dataIndex: "FromPeriod", key: "FromPeriod" },
    { title: "To", dataIndex: "ToPeriod", key: "ToPeriod" },
    { title: "Created On", dataIndex: "CreateDate", key: "CreateDate" },
  ];

  // 📌 Pagination logic for TimePeriod Table
  const totalEntries = periodDetailsData.length;
  const paginatedData = periodDetailsData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0px",
        }}
      >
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
            getPopupContainer={(triggerNode) => triggerNode.parentNode}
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

  return (
    <div style={{ margin: "5px" }}>
      {/* Office + Consumer Dropdown */}
      <Row gutter={16} align="middle" style={{ marginBottom: 20 }}>
        <Col span={12}>
          <OfficeComponent value={office} onChange={setOffice} />
        </Col>
        <Col span={12}>
          <div style={{ marginTop: "10px", marginRight: "5px" }}>
            {loading ? (
              <Spin />
            ) : (
              <FloatingFormItem label="Consumer Group" value={selectedGroup}>
                <Select
                  style={{ width: "100%" }}
                  value={selectedGroup}
                  onChange={setSelectedGroup}
                  showSearch
                  optionFilterProp="children"
                >
                  {groups.map((g, idx) => (
                    <Option key={idx} value={g.groups}>
                      {g.groups}
                    </Option>
                  ))}
                </Select>
              </FloatingFormItem>
            )}
          </div>
        </Col>
      </Row>

      {/* Controls */}
      <Row
        gutter={16}
        align="middle"
        style={{ marginBottom: 20, marginLeft: 10 }}
      >
        <Col span={8}>
          <Radio.Group
            onChange={(e) => {
              setPeriod(e.target.value);
              setFromDate(null);
              setToDate(null); // reset when switching
            }}
            value={period}
          >
            <Radio value="daily">Daily</Radio>
            <Radio value="monthly">Monthly</Radio>
          </Radio.Group>
        </Col>
        <Col span={8}>
          <Checkbox.Group
            options={["Peak", "Off-Peak", "Normal"]}
            value={modes}
            onChange={setModes}
          />
        </Col>
        <Col span={8}>
          <Radio.Group
            onChange={(e) => setChartType(e.target.value)}
            value={chartType}
          >
            <Radio value="line">Line</Radio>
            <Radio value="bar">Bar</Radio>
          </Radio.Group>
        </Col>
      </Row>

      {/* Dates + Submit */}
      <Row
        gutter={16}
        align="middle"
        style={{ marginBottom: 20, marginLeft: 5 }}
      >
        <Col span={8}>
          <FloatingFormItem label="From Date" value={fromDate}>
            <DatePicker
              style={{ width: "100%" }}
              picker={period === "monthly" ? "month" : "date"}
              format={period === "monthly" ? "MMM-YYYY" : "DD-MMM-YYYY"}
              value={fromDate}
              onChange={(date) => setFromDate(date)}
            />
          </FloatingFormItem>
        </Col>
        <Col span={8}>
          <FloatingFormItem label="To Date" value={toDate}>
            <DatePicker
              style={{ width: "100%" }}
              picker={period === "monthly" ? "month" : "date"}
              format={period === "monthly" ? "MMM-YYYY" : "DD-MMM-YYYY"}
              value={toDate}
              onChange={(date) => setToDate(date)}
            />
          </FloatingFormItem>
        </Col>
        <Col span={8}>
          <Button
            type="primary"
            onClick={handleSubmit}
            className="mdms-export-buttons"
          >
            Submit
          </Button>
        </Col>
      </Row>

      {/* ✅ Controlled Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key)}
        type="card"
        tabBarGutter={10}
        className="my-tabs"
      >
        <TabPane tab="Graph" key="graph">
          {submitted && chartOption ? (
            <ReactECharts option={chartOption} style={{ height: "400px" }} />
          ) : (
            <p style={{ textAlign: "center" }}>Submit to view graph</p>
          )}
        </TabPane>
        <TabPane tab="Time Period" key="timeperiod">
          <div style={{ margin: "5px" }}>
            <Table
              dataSource={paginatedData}
              columns={columns}
              className="custom-table"
              rowKey={(record, index) => index}
              pagination={false}
              footer={renderFooter}
            />
          </div>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default DailyGraph;
