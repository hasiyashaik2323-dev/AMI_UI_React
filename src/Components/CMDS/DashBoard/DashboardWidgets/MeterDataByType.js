import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Spin } from 'antd';
import 'antd/dist/reset.css';

import { barChartConfig } from '../../CmdsModuleDashboard/ChartConfiguration';

const MeterDataByType = ({ officeId = '4000-2' }) => {
  const tokenUrl = '/api/server2/AMI-0.0.1/oauth/token';
  const graphDataUrl = `/api/server2/AMI-0.0.1/MC/getMeterDataByType?officeId=${officeId}`;

  const [chartData, setChartData] = useState({ categories: [], values: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartTitle, setChartTitle] = useState('Meter Data by Type');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Step 1: Get Access Token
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

        // Step 2: Fetch meter data
        const response = await fetch(graphDataUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const data = await response.json();

        if (!data?.xData || !data?.yData || !data.yData[0]?.data) {
          setChartData({ categories: [], values: [] });
          return;
        }

        // Step 3: Transform data for bar chart
        const categories = data.xData; // ["HT", "WC", "LT/CT"]
        const values = data.yData[0].data.map((d) =>
          d.parsedValue !== undefined ? Number(d.parsedValue) : Number(d)
        );

        setChartData({ categories, values });
        setChartTitle('Meter Data by Type');
      } catch (err) {
        console.error(err);
        setError(err.message || 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [officeId]);

  return (
    <div style={{ width: '100%', maxWidth: '900px', margin: 'auto', paddingTop: 16 }}>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading ? (
        <Spin size="large" />
      ) : chartData.categories.length === 0 ? (
        <p style={{ textAlign: 'center', fontWeight: 600 }}>No Data Available</p>
      ) : (
        <ReactECharts
          option={barChartConfig(chartTitle, chartData.categories, chartData.values)}
          style={{ height: 400 }}
        />
      )}
    </div>
  );
};

export default MeterDataByType;
