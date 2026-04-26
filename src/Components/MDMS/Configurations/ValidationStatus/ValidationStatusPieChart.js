import React, { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import { Table, Spin, Alert, Card, Select, Input } from "antd";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

const { Option } = Select;

const ValidationStatusChart = ({ selectedOffice }) => {
  const [loading, setLoading] = useState(false);
  const [pieData, setPieData] = useState([]);
  const [gridData, setGridData] = useState([]);
  const [error, setError] = useState(null);
  const [gridError, setGridError] = useState(null);
  const [accessToken, setAccessToken] = useState(null);

  const currentDateApi = dayjs().format("YYYYMMDD");
  const [selectedDate] = useState(currentDateApi);
  const [currentDate] = useState(dayjs().format("YYYY-MM-DD"));

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  const fetchDataWithToken = async (dateStr) => {
    if (!selectedOffice) return;

    setLoading(true);
    setError(null);
    setGridError(null);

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

      if (!tokenRes.ok) throw new Error("Token request failed");

      const tokenJson = await tokenRes.json();
      const token = tokenJson.access_token;
      setAccessToken(token);

      // Pie chart API
      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getCurrentGraph?Date=${dateStr}&Office=${selectedOffice}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const json = await res.json();

      if (json?.status && json.xData?.length > 0) {
        const failedCount = json.yData1?.[0] || 0;
        const totalCount = failedCount;
        const passCount = totalCount - failedCount;

        const chartData = [
          {
            value: failedCount,
            name: json.xData[0],
            itemStyle: { color: "#308adfff" },
          },
          // {
          //   value: passCount,
          //   name: json.xData[0].replace("-FAIL", "-PASS"),
          //   itemStyle: { color: "#67C23A" },
          // },
        ];

        setPieData(chartData);
      } else {
        setError("No data available for the selected date.");
      }

      // Grid table API
      const gridRes = await fetch(
        `/api/server5/MDMS-0.0.1/WS/getCurrentGrid?Date=${dateStr}&Office=${selectedOffice}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const gridJson = await gridRes.json();

      if (
        gridJson?.status &&
        Array.isArray(gridJson.data) &&
        gridJson.data.length > 0
      ) {
        setGridData(gridJson.data);
      } else {
        setGridData([]);
        setGridError("No grid data available.");
      }
    } catch (err) {
      console.error("API Error:", err);
      setError("Failed to fetch chart data.");
      setGridError("Failed to fetch grid data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDataWithToken(selectedDate);
  }, [selectedOffice, selectedDate]);

  const pieOption = {
    title: { left: "center", bottom: 0 },
    tooltip: { trigger: "item" },
    series: [
      {
        name: "Validation",
        type: "pie",
        radius: "70%",
        data: pieData,
        label: {
          formatter: "{d}%",
        },
      },
    ],
  };

  const gridColumns = [
    {
      title: "DataType",
      dataIndex: "DataType",
      key: "DataType",
    },
    {
      title: "Failure Count",
      dataIndex: "FailureCount",
      key: "FailureCount",
    },
    {
      title: "Total Count",
      dataIndex: "TotalCount",
      key: "TotalCount",
    },
  ];

  return (
<Card title="Data Types" style={{ margin: 20 }} bordered={false}>
      {/* Header */}
      <div style={{ marginBottom: 20, display: "flex", alignItems: "center" }}>
        <span style={{ marginRight: 10 }}>Validation Status For <span style={{fontWeight:'bolder'}}>{currentDate}</span></span>

       
        
      </div>

      {/* Loading/Error */}
      {loading && (
        <Spin size="large" style={{ display: "block", margin: "20px auto" }} />
      )}
      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          style={{ marginBottom: 20 }}
        />
      )}

      {/* Chart + Table in One Row */}
      {!loading && !error && (
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 400 }}>
            <ReactECharts option={pieOption} style={{ height: 400 }} />
          </div>
          <div style={{ flex: 1, minWidth: 400, paddingLeft: 20 }}>
            <Table
              columns={gridColumns}
              dataSource={gridData.map((item, index) => ({
                ...item,
                key: index,
              }))}
              pagination={false}
              bordered
              
            />
          </div>
        </div>
      )}

      

      {/* Grid Error (if separate issue) */}
      {!loading && gridError && (
        <Alert
          message={gridError}
          type="warning"
          showIcon
          style={{ marginTop: 20 }}
        />
      )}
    </Card>
  );
};

export default ValidationStatusChart;
