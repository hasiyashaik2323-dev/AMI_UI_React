import React, { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import { Spin } from "antd";
import "antd/dist/reset.css";

import { pieChartConfig } from "../../CmdsModuleDashboard/ChartConfiguration";

const SimDetailsByStatus = ({ userName = "Admin" }) => {
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
  const graphDataUrl = `/api/server2/AMI-0.0.1/MC/getAllSimData?userName=${userName}`;

  const [chartData, setChartData] = useState([]);
  const [error, setError] = useState("");
  const [loadingChart, setLoadingChart] = useState(true);
  const [chartTitle, setChartTitle] = useState("Sim Details by Available and Issued");

  useEffect(() => {
    const fetchData = async () => {
      setLoadingChart(true);
      try {
        // 🔑 Get token
        const tokenResponse = await fetch(tokenUrl, {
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

        const tokenData = await tokenResponse.json();
        const accessToken = tokenData.access_token;
        if (!accessToken) throw new Error("Access token not received");

        // 📊 Fetch chart data
        const graphResponse = await fetch(graphDataUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const graphResult = await graphResponse.json();
        if (!graphResult?.xData || !graphResult?.ydata1) {
          setChartData([]); // mark as empty data
          return;
        }

        // 🔄 Transform data for chart
        const chartSeriesData = graphResult.xData.map((label, index) => ({
          name: label,
          value: graphResult.ydata1[index],
        }));

        setChartTitle("Sim Details by Available and Issued");
        setChartData(chartSeriesData);
      } catch (err) {
        console.error(err);
        setError(err.message || "An error occurred");
      } finally {
        setLoadingChart(false);
      }
    };

    fetchData();
  }, [userName]);

  return (
    <div style={{ width: "100%", maxWidth: "800px", margin: "auto", paddingTop: 16 }}>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {loadingChart ? (
        <Spin size="large" />
      ) : chartData.length === 0 ? (
        <p style={{ textAlign: "center", fontWeight: 600 }}>No Data Available</p>
      ) : (
        <ReactECharts option={pieChartConfig(chartTitle, chartData)} style={{ height: 350 }} />
      )}
    </div>
  );
};

export default SimDetailsByStatus;
