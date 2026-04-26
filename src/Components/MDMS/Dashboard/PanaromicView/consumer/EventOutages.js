import React, { useState } from "react";
import { DatePicker, Row, Col, Button, Table, message ,Pagination } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import dayjs from "dayjs";
import FloatingFormItem from "../../../Others/FloatingFormItem";
import ReactECharts from "echarts-for-react";
import { pieChartConfig } from "../../../Others/ChartConfigurations";

const tokenUrl = "/api/server2/MDMS-0.0.1/oauth/token";

const EventOutages = () => {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  // ✅ Separate States
  const [outageData, setOutageData] = useState([]);
  const [outageGraphData, setOutageGraphData] = useState([]);

  const [eventData, setEventData] = useState([]);
  const [eventGraphData, setEventGraphData] = useState([]);

  const [outagePagination, setOutagePagination] = useState({
    current: 1,
    pageSize: 5,
  });
  const [eventPagination, setEventPagination] = useState({
    current: 1,
    pageSize: 5,
  });

  const [loading, setLoading] = useState(false);

  const paginatedOutageData = outageData.slice(
    (outagePagination.current - 1) * outagePagination.pageSize,
    outagePagination.current * outagePagination.pageSize
  );

  const paginatedEventData = eventData.slice(
    (eventPagination.current - 1) * eventPagination.pageSize,
    eventPagination.current * eventPagination.pageSize
  );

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
    return tokenData.access_token;
  };

  const handleSubmit = async () => {
    if (!startDate || !endDate) {
      message.warning("Please select both start and end dates");
      return;
    }

    try {
      setLoading(true);
      const token = await fetchToken();

      const fromDate = dayjs(startDate).format("MM/DD/YYYY");
      const toDate = dayjs(endDate).format("MM/DD/YYYY");

      // ✅ Outages Grid
      const outagesUrl = `/api/server6/MDMS-0.0.1/WS/getOutRagesGrid?FromDate=${encodeURIComponent(
        fromDate
      )}&MeterCategory=Consumer&MeterNumber=C1017206&ToDate=${encodeURIComponent(
        toDate
      )}`;

      const outageRes = await fetch(outagesUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const outageResult = await outageRes.json();

      if (outageResult.status && Array.isArray(outageResult.data)) {
        setOutageData(outageResult.data);
      } else {
        setOutageData([]);
        message.warning("No outages data available");
      }

      // ✅ Outages Graph
      const outageGraphUrl = `/api/server6/MDMS-0.0.1/WS/getOutRagesGraph?FromDate=${encodeURIComponent(
        fromDate
      )}&MeterNumber=C1017206&ToDate=${encodeURIComponent(toDate)}`;

      const outageGraphRes = await fetch(outageGraphUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const outageGraphResult = await outageGraphRes.json();

      if (
        outageGraphResult.status &&
        Array.isArray(outageGraphResult.xData) &&
        Array.isArray(outageGraphResult.ydata1)
      ) {
        const transformed = outageGraphResult.xData.map((label, idx) => ({
          name: label,
          value: outageGraphResult.ydata1[idx] ?? 0,
        }));
        setOutageGraphData(transformed);
      } else {
        setOutageGraphData([]);
      }

      // ✅ Events Grid
      const eventGridUrl = `/api/server6/MDMS-0.0.1/WS/getTotalEvents?FromDate=${encodeURIComponent(
        fromDate
      )}&MeterNumber=C1014663&ToDate=${encodeURIComponent(toDate)}`;

      const eventRes = await fetch(eventGridUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const eventResult = await eventRes.json();

      if (eventResult.status && Array.isArray(eventResult.data)) {
        setEventData(eventResult.data);
      } else {
        setEventData([]);
        message.warning("No events data available");
      }

      // ✅ Events Graph
      const eventGraphUrl = `/api/server6/MDMS-0.0.1/WS/getEventsGraph?FromDate=${encodeURIComponent(
        fromDate
      )}&MeterNumber=C1014663&ToDate=${encodeURIComponent(toDate)}`;

      const eventGraphRes = await fetch(eventGraphUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const eventGraphResult = await eventGraphRes.json();

      if (
        eventGraphResult.status &&
        Array.isArray(eventGraphResult.xData) &&
        Array.isArray(eventGraphResult.ydata1)
      ) {
        const transformed = eventGraphResult.xData.map((label, idx) => ({
          name: label,
          value: eventGraphResult.ydata1[idx] ?? 0,
        }));
        setEventGraphData(transformed);
      } else {
        setEventGraphData([]);
      }
    } catch (error) {
      console.error(error);
      message.error("Something went wrong while fetching data");
    } finally {
      setLoading(false);
    }
  };

  const reloadComponent = () => {
    setStartDate(null);
    setEndDate(null);
    setOutageData([]);
    setOutageGraphData([]);
    setEventData([]);
    setEventGraphData([]);
    message.info("Data reloaded");
  };

  const columns = [
    { title: "Occurred Date", dataIndex: "OccurredDate", key: "OccurredDate" },
    {
      title: "Restored Time",
      dataIndex: "RestoredTime",
      key: "RestoredTime",
      render: (text) => text || "Not Restored",
    },
    {
      title: "Duration",
      dataIndex: "Duration",
      key: "Duration",
      render: (text) => text || "N/A",
    },
  ];

  return (
    <div style={{ maxWidth: "100%", margin: "10px" }} className="paranomic-table">
      {/* Date Inputs and Submit */}
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={8}>
          <FloatingFormItem label="Start Date" value={startDate}>
            <DatePicker
              style={{ width: "100%" }}
              value={startDate}
              onChange={(date) => setStartDate(date)}
            />
          </FloatingFormItem>
        </Col>
        <Col span={8}>
          <FloatingFormItem label="End Date" value={endDate}>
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
            className="mdms-buttons"
            onClick={handleSubmit}
            loading={loading}
          >
            Submit
          </Button>
          <FontAwesomeIcon
            icon={faRotateRight}
            onClick={reloadComponent}
            style={{
              color: "#1890ff",
              cursor: "pointer",
              fontSize: "18px",
              marginLeft: "10px",
            }}
          />
        </Col>
      </Row>

      {/* Outages Section */}
      <div>
        <Row>
          <div className="form-sub-titles">
            <h5 style={{ margin: 0, color: "#fff" }}>Outages</h5>
          </div>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
          <div style={{  overflowY: "auto", paddingBottom:'0px' }}>
            <Table
              dataSource={paginatedOutageData}
              columns={columns}
              rowKey={(record, index) => index}
              bordered
              loading={loading}
              className="custom-tables"
              pagination={false}
            />
            </div>
             <div className="custom-footer d-flex justify-content-between align-items-center px-2 flex-wrap">
              <div style={{ fontSize: 13 }}>
                Showing {(outagePagination.current - 1) * outagePagination.pageSize + 1} to{" "}
                {Math.min(outagePagination.current * outagePagination.pageSize, outageData.length)} of{" "}
                {outageData.length} entries
              </div>
              <div style={{ marginTop: -6 }}>
                <Pagination
                  current={outagePagination.current}
                  pageSize={outagePagination.pageSize}
                  total={outageData.length}
                  showSizeChanger
                  pageSizeOptions={["5", "10", "20", "30", "50", "100"]}
                  onChange={(page, size) =>
                    setOutagePagination({ current: page, pageSize: size })
                  }
                />
              </div>
            </div>
          </Col>
          <Col span={12}>
            {outageGraphData.length > 0 ? (
              <ReactECharts
                option={pieChartConfig("Outages Graph", outageGraphData)}
                style={{ height: "300px" }}
              />
            ) : (
              <div className="graph-placeholder">
                <p style={{ color: "#999" }}>No Data Found</p>
              </div>
            )}
          </Col>
        </Row>
      </div>

      {/* Events Section */}
      <div style={{ marginTop: 30 }}>
        <Row>
          <div className="form-sub-titles">
            <h5 style={{ margin: 0, color: "#fff" }}>Events</h5>
          </div>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
          <div style={{  overflowY: "auto", paddingBottom:'0px' }}>
            <Table
              dataSource={paginatedEventData}
              columns={columns}
              rowKey={(record, index) => index}
              bordered
              loading={loading}
              className="custom-tables"
              pagination={false}
            />
            </div>
            <div className="custom-footer d-flex justify-content-between align-items-center px-2 flex-wrap">
              <div style={{ fontSize: 13 }}>
                Showing {(eventPagination.current - 1) * eventPagination.pageSize + 1} to{" "}
                {Math.min(eventPagination.current * eventPagination.pageSize, eventData.length)} of{" "}
                {eventData.length} entries
              </div>
              <div style={{ marginTop: -6 }}>
                <Pagination
                  current={eventPagination.current}
                  pageSize={eventPagination.pageSize}
                  total={eventData.length}
                  showSizeChanger
                  pageSizeOptions={["5", "10", "20", "30", "50", "100"]}
                  onChange={(page, size) =>
                    setEventPagination({ current: page, pageSize: size })
                  }
                />
              </div>
            </div>
          </Col>
          <Col span={12}>
            {eventGraphData.length > 0 ? (
              <ReactECharts
                option={pieChartConfig("Events Graph", eventGraphData)}
                style={{ height: "300px" }}
              />
            ) : (
              <div className="graph-placeholder">
                <p style={{ color: "#999" }}>No Data Found</p>
              </div>
            )}
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default EventOutages;
