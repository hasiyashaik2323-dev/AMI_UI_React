import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Spin } from 'antd';

const AlarmGraph = ({ selectedOffice }) => {
  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
  const url = `/api/server5/MDMS-0.0.1/WS/getWidgetCriticalAlarmDashboardForLastSevenDays?officeId=${selectedOffice}`;

  const [chartOptions, setChartOptions] = useState(null);
  const [xData, setXData] = useState([]);
  const [ydata1, setYdata1] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Get access token
        const tokenResponse = await fetch(tokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            grant_type: 'password',
            username: 'Admin',
            password: 'Admin@123',
            client_id: 'fooClientId',
            client_secret: 'secret',
          }),
        });

        const tokenData = await tokenResponse.json();
        const accessToken = tokenData.access_token;
        if (!accessToken) throw new Error('Access token not received');

        // Get chart data
        const graphResponse = await fetch(url, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const graphData = await graphResponse.json();
        const { xData, ydata1 } = graphData;

        setXData(xData || []);
        setYdata1(ydata1 || []);

        // Build pie data
        const pieData = (xData || []).map((label, index) => ({
          name: label,
          value: ydata1[index],
        }));

        const options = {
          tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} ({d}%)',
          },
          legend: {
            show: false,
            orient: 'vertical',
            left: 'left',
            textStyle: { fontSize: 12 },
          },
          series: [
            {
              name: 'Alarm Count',
              type: 'pie',
              radius: '75%',
              center: ['50%', '50%'],
              data: pieData,
              label: {
                show: true,
                position: 'inside',
                formatter: (params) => `${params.value} (${params.percent}%)`,
                color: '#fff',
                fontSize: 12,
              },
              labelLine: { show: false },
              emphasis: {
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: 'rgba(0, 0, 0, 0.5)',
                },
              },
            },
          ],
        };

        setChartOptions(options);
      } catch (err) {
        console.error(err);
        setError(err.message);
        setLoading(false);
      }finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedOffice]);

  return (
    <div style={{ width: '100%', maxWidth: '600px', margin: 'auto' }}>
      <div className="table-header-strip">
        <span>Alarms</span>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      ) : error ? (
        <p style={{ color: 'red', textAlign: 'center' }}>Error: {error}</p>
      ) : (xData.length === 0 || ydata1.length === 0) ? (
        <div style={{ textAlign: 'center', padding: '120px' }}>
          No Data Available
        </div>
      ) : (
        <ReactECharts option={chartOptions} />
      )}
    </div>
  );
};

export default AlarmGraph;