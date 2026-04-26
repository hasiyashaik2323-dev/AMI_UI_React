// DtrDashboard.jsx
import React, { useEffect, useState } from "react";
import { Row, Col, Spin, message } from "antd";
import ReactECharts from "echarts-for-react";
import OfficeComponent from "../../NetworkHeirarichy/OfficeComponent";
import { barChartConfig } from "../../Others/ChartConfigurations";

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

const DtrDashboard = () => {
  const FuseBlow = `/api/server5/MDMS-0.0.1/WS/getDtrWithFuseBlownAndUnbalancedLoads?Office=100-0`;
  const PowerFailure = `/api/server5/MDMS-0.0.1/WS/getDtrPowerFailures?Office=100-0`;
  const Overload = `/api/server5/MDMS-0.0.1/WS/getDtrWithOverload?Office=100-0`;

  const [loading, setLoading] = useState(false);
  const [fuseBlowData, setFuseBlowData] = useState(null);
  const [powerFailureData, setPowerFailureData] = useState(null);
  const [overloadData, setOverloadData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = await fetchToken();

        // 🔹 Fetch Fuse Blow
        const fuseRes = await fetch(FuseBlow, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const fuseJson = await fuseRes.json();
        setFuseBlowData({
          categories: fuseJson.xData,
          values: fuseJson.yData[0].data,
        });

        // 🔹 Fetch Power Failure
        const powerRes = await fetch(PowerFailure, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const powerJson = await powerRes.json();
        setPowerFailureData({
          categories: powerJson.xData,
          values: powerJson.ydata1,
        });

        // 🔹 Fetch Overload
        const overloadRes = await fetch(Overload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const overloadJson = await overloadRes.json();
        setOverloadData({
          categories: overloadJson.xData,
          values: overloadJson.yData[0].data,
        });

      } catch (err) {
        message.error(err.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      {/* Centered Office Component */}
      <Row justify="center" style={{ marginBottom: 40 }}>
        <Col span={6}>
          <OfficeComponent />
        </Col>
      </Row>

      {loading ? (
        <Spin size="large" style={{ display: "block", margin: "50px auto" }} />
      ) : (
        <Row gutter={[24, 24]}>
          {/* Fuse Blow Chart */}
          <Col span={12}>
            {fuseBlowData && (
              <ReactECharts
                option={barChartConfig(
                  "Fuse Blow / Unbalanced Loads",
                  fuseBlowData.categories,
                  fuseBlowData.values
                )}
                style={{ height: 400 }}
              />
            )}
          </Col>

          {/* Power Failure Chart */}
          <Col span={12}>
            {powerFailureData && (
              <ReactECharts
                option={barChartConfig(
                  "Power Failures",
                  powerFailureData.categories,
                  powerFailureData.values
                )}
                style={{ height: 400 }}
              />
            )}
          </Col>

          {/* Overload Chart */}
          <Col span={12}>
            {overloadData && (
              <ReactECharts
                option={barChartConfig(
                  "Overloaded DTRs",
                  overloadData.categories,
                  overloadData.values
                )}
                style={{ height: 400 }}
              />
            )}
          </Col>
        </Row>
      )}
    </div>
  );
};

export default DtrDashboard;
