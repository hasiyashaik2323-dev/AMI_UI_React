import React, { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import { barChartConfig } from "../Others/ChartConfigurations"; // ✅ import your config

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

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

// ✅ Convert full month name -> short month name
const getShortMonth = (monthStr) => {
  const map = {
    January: "Jan",
    February: "Feb",
    March: "Mar",
    April: "Apr",
    May: "May",
    June: "Jun",
    July: "Jul",
    August: "Aug",
    September: "Sep",
    October: "Oct",
    November: "Nov",
    December: "Dec",
  };

  // Example: "March-2024" → ["March", "2024"]
  const [fullMonth, year] = monthStr.split("-");
  const shortMonth = map[fullMonth] || fullMonth; // fallback to same if already short
  return `${shortMonth}-${year}`;
};


const AreawiseConsumptionOnClick = ({ clickData }) => {
  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chartOption, setChartOption] = useState(null);
  const [time,setTime] = useState('');

  // 🔥 Build URL dynamically based on timeType
  const buildUrl = () => {
    if (!clickData) return null;

    const {
      office,
      flowType,
      timeType,
      selectedDate,
      selectedYear,
      selectedMonth,
      selectedWeekType,
      category,
    } = clickData;
    const param = flowType === "Import" ? "IMP" : "EXP";
    setTime(timeType)
    switch (timeType) {
      case "Daily":
        return `/api/server6/MDMS-0.0.1/WS/getAreawiseConsumptionTimeGraph?Date=${selectedDate.replaceAll(
          "-",
          ""
        )}&Office=${office}&Param=${param}`;

      case "Weekly":
        return `/api/server6/MDMS-0.0.1/WS/getWeeklyGraphOnclick?Month=${selectedMonth}&Office=${office}&Param=${param}&Week=${selectedWeekType}&WeekNumber=${category}&Year=${selectedYear}`;

      case "Monthly":
        return `/api/server6/MDMS-0.0.1/WS/getAreawiseConsumptionmonthlyGraphOnclickDate?Month=${category}&Office=${office}&Param=${param}`;

      case "Yearly":{
        const formattedCategory = getShortMonth(category); 
        return `/api/server6/MDMS-0.0.1/WS/getAreawiseConsumptionmonthlyGraphOnclickDate?Month=${formattedCategory}&Office=${office}&Param=${param}`;
      }
      default:
        return null;
    }
  };

  // 🔥 Fetch API data when clickData changes
  useEffect(() => {
    const fetchData = async () => {
      if (!clickData) return;

      const url = buildUrl();
      if (!url) return;

      try {
        setLoading(true);
        setApiData(null);
        setChartOption(null);

        const token = await fetchToken();
        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        setApiData(data);

        if (data?.status && data?.responseCode === 200) {
          const categories = data.xData || [];
          const series =
            data.yData?.map((s) => ({
              name: s.name,
              type: "bar",
              data: s.data,
            })) || [];

          if (categories.length && series.length) {
            setChartOption({
              ...barChartConfig(`${data.xName} vs ${data.yName}`, categories, []),
              series,
              legend: { show: true, bottom: 0, left: "center" },
            });
          }
        }
      } catch (err) {
        console.error("Error fetching onClick data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clickData]);

  return (
    <div>
        <h5>{time} OnClick:</h5>
      {loading ? (
        <p>Loading chart...</p>
      ) : chartOption ? (
        <ReactECharts option={chartOption} style={{ height: 400 }} />
      ) : (
        <p>No Data Available</p>
      )}
    </div>
  );
};

export default AreawiseConsumptionOnClick;