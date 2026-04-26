// src/components/ConsumersByOffice.js

import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Spin, Modal } from 'antd';
import 'antd/dist/reset.css';
import ConsumerDetailsByOfficeOnClick from './ConsumersByOfficeOnclick';
import { pieChartConfig } from '../../CmdsModuleDashboard/ChartConfiguration';

const ConsumersByOffice = ({ officeId = '4000-2' }) => {
  const tokenUrl = '/api/server2/AMI-0.0.1/oauth/token';
  const graphDataUrl = `/api/server2/AMI-0.0.1/MC/getConsumersbyOfficeQuery?officeId=${officeId}`;

  const [chartData, setChartData] = useState([]);
  const [error, setError] = useState('');
  const [loadingChart, setLoadingChart] = useState(true);
  const [chartTitle, setChartTitle] = useState('Consumers by Office');

  // ✅ Modal state declared inside component
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOffice, setSelectedOffice] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoadingChart(true);
      try {
        // Get token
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

        // Fetch chart data
        const graphResponse = await fetch(graphDataUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const graphResult = await graphResponse.json();
        if (!graphResult?.xData || !graphResult?.ydata1) {
          setChartData([]);
          return;
        }

        const chartSeriesData = graphResult.xData.map((label, index) => ({
          name: label,
          value: graphResult.ydata1[index],
        }));

        setChartTitle('Consumers Count Based On Office');
        setChartData(chartSeriesData);
      } catch (err) {
        console.error(err);
        setError(err.message || 'An error occurred');
      } finally {
        setLoadingChart(false);
      }
    };

    fetchData();
  }, [officeId]);

  // Handle chart click
  const onChartClick = (params) => {
    setSelectedOffice(params.name); // the slice label (office)
    setIsModalOpen(true);
  };

  // Merge chart options with click handling
  const chartOptions = {
    ...pieChartConfig(chartTitle, chartData),
    series: [
      {
        ...pieChartConfig(chartTitle, chartData).series[0],
        emphasis: { scale: true },
      },
    ],
  };

  return (
    <div style={{ width: '100%', maxWidth: '800px', margin: 'auto', paddingTop: 16 }}>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {loadingChart ? (
        <Spin size="large" />
      ) : chartData.length === 0 ? (
        <p style={{ textAlign: 'center', fontWeight: 600 }}>No Data Available</p>
      ) : (
        <ReactECharts
          option={chartOptions}
          style={{ height: 350 }}
          onEvents={{ click: onChartClick }}
        />
      )}

      {/* Modal with ConsumerDetailsByOfficeOnClick */}
      <Modal
        title={`Consumer Details - ${selectedOffice}`}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={1200}
      >
        {selectedOffice && (
          <ConsumerDetailsByOfficeOnClick officeName={selectedOffice} />
        )}
      </Modal>
    </div>
  );
};

export default ConsumersByOffice;
