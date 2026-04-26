import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Spin } from 'antd';
import 'antd/dist/reset.css';

import { stackedBarChartConfig } from '../../CmdsModuleDashboard/ChartConfiguration';
const MeterDataBySPTP = ({ officeId = '4000-2' }) => {
  const tokenUrl = '/api/server2/AMI-0.0.1/oauth/token';
  const graphDataUrl = `/api/server2/AMI-0.0.1/MC/getMeterdataBySPTP?officeId=${officeId}`;

  const [chartData, setChartData] = useState({ categories: [], series: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartTitle, setChartTitle] = useState('Phasewise Meter Count');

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

        if (!data?.xData || !data?.yData) {
          setChartData({ categories: [], series: [] });
          return;
        }

        // Step 3: Transform data for stacked bar chart
        // Merge duplicate categories (e.g., multiple "THREE PHASE" entries)
        const categories = [...new Set(data.xData)]; // unique x-axis values

        const series = data.yData.map((s) => ({
          name: s.name,
          data: categories.map((cat) =>
            // sum all matching values for this category
            data.xData.reduce((sum, x, idx) => {
              if (x === cat) return sum + (s.data[idx]?.parsedValue ?? s.data[idx] ?? 0);
              return sum;
            }, 0)
          ),
        }));

        setChartData({ categories, series });
        setChartTitle('Phasewise Meter Count by SPTP');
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
          option={stackedBarChartConfig(chartTitle, chartData.categories, chartData.series)}
          style={{ height: 400 }}
        />
      )}
    </div>
  );
};

export default MeterDataBySPTP;
