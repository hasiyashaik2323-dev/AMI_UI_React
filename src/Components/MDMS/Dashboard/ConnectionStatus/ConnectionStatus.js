import React, { useEffect, useState } from "react";
import { Row, Col, Table, Spin, Descriptions } from "antd";
import ReactECharts from "echarts-for-react";
import OfficeComponent from "../../NetworkHeirarichy/OfficeComponent";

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

const ConnectionStatus = () => {
  const [loading, setLoading] = useState(true);
  const [tariffData, setTariffData] = useState(null);
  const [consumerData, setConsumerData] = useState([]);
  const [connectionData, setConnectionData] = useState([]);
  const [systemData, setSystemData] = useState([]);
  const [miscData, setMiscData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await fetchToken();
        const headers = { Authorization: `Bearer ${token}` };

        // Tariff API
        const tariffRes = await fetch(
          "/api/server6/MDMS-0.0.1/WS/ConnectionStatus/getTariffConnectionDetails?Office=100-0&type=Percentage",
          { headers }
        );
        const tariffJson = await tariffRes.json();
        setTariffData(tariffJson);

        // Consumer API
        const consumerRes = await fetch(
          "/api/server6/MDMS-0.0.1/WS/ConnectionStatus/getConsumerConnectionDetails?Office=100-0",
          { headers }
        );
        const consumerJson = await consumerRes.json();
        setConsumerData(consumerJson.data);

        // ConnectionStatus API
        const connectionRes = await fetch(
          "/api/server6/MDMS-0.0.1/WS/ConnectionStatus/getConnectionStatusDetails?Office=100-0",
          { headers }
        );
        const connectionJson = await connectionRes.json();
        setConnectionData(connectionJson.data);

        // SystemStatus API
        const systemRes = await fetch(
          "/api/server6/MDMS-0.0.1/WS/ConnectionStatus/getSystemConnectionDetails?Office=100-0",
          { headers }
        );
        const systemJson = await systemRes.json();
        setSystemData(systemJson.data);

        // Miscellaneous API
        const miscRes = await fetch(
          "/api/server6/MDMS-0.0.1/WS/ConnectionStatus/getMiscellaneousStatusDetailsProd?Office=100-0",
          { headers }
        );
        const miscJson = await miscRes.json();
        setMiscData(miscJson.data);

        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <Spin tip="Loading..." style={{ marginTop: "50px" }} />;

  // Tariff bar chart
  const tariffChartOptions = {
    title: { text: "Tariff Connections" },
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: tariffData?.xData || [] },
    yAxis: { type: "value", axisLabel: { formatter: "{value} %" } },
    series: tariffData?.yData?.map((item) => ({
      name: item.name,
      type: "bar",
      data: item.data,
    })),
  };

  // Columns for normal tables
  const tableColumns = (data) =>
    Object.keys(data[0] || {}).map((key) => ({
      title: key,
      dataIndex: key,
      key,
    }));

  // Columns for Miscellaneous table with HTML rendering
  const miscColumns = Object.keys(miscData[0] || {}).map((key) => ({
    title: key,
    dataIndex: key,
    key,
    render: (text) => <span dangerouslySetInnerHTML={{ __html: text }} />,
  }));

  return (
    <div style={{ padding: "20px" }}>
      {/* Office Selector */}
      <Row justify="center" align="middle" style={{ marginBottom: 20 }}>
        <Col xs={24} sm={16} md={12} lg={8}>
          <OfficeComponent />
        </Col>
      </Row>

      {/* Consumer as vertical layout */}
      <Row style={{ marginBottom: 30 }}>
        
      </Row>

      {/* Connection + System as normal tables */}
      <Row gutter={16} style={{ marginBottom: 30 }}>
        <Col xs={24} lg={8}>
          <h6>Consumer Connection Details</h6>
          <Descriptions bordered column={1} size="small">
            {consumerData[0] &&
              Object.entries(consumerData[0]).map(([key, value]) => (
                <Descriptions.Item label={key} key={key}>
                  {value}
                </Descriptions.Item>
              ))}
          </Descriptions>
        </Col>
  <Col xs={24} lg={8}>
    <h6>Connection Status Details</h6>
    <Descriptions bordered column={1} size="small">
      {connectionData[0] &&
        Object.entries(connectionData[0]).map(([key, value]) => (
          <Descriptions.Item label={key} key={key}>
            {value}
          </Descriptions.Item>
        ))}
    </Descriptions>
  </Col>

  <Col xs={24} lg={8}>
    <h6>System Status Details</h6>
    <Descriptions bordered column={1} size="small">
      {systemData[0] &&
        Object.entries(systemData[0]).map(([key, value]) => (
          <Descriptions.Item label={key} key={key}>
            {value}
          </Descriptions.Item>
        ))}
    </Descriptions>
  </Col>
</Row>


      {/* Tariff + Misc */}
      <Row gutter={16}>
        <Col xs={24} lg={16}>
          <ReactECharts option={tariffChartOptions} style={{ height: "400px" }} />
        </Col>
        <Col xs={24} lg={8}>
          <h6>Miscellaneous Status Details</h6>
          <Table
            dataSource={miscData}
            className="custom-tables"
            columns={miscColumns}
            rowKey="type"
            pagination={false}
          />
        </Col>
      </Row>
    </div>
  );
};

export default ConnectionStatus;
