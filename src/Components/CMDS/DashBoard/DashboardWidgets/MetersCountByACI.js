import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Spin, Modal } from 'antd';
import 'antd/dist/reset.css';

import AvailableMetersList from './AvailableMetersOnclick';
import InstalledMetersList from './InstalledMetersOnclick';
import CommissionedMetersList from './CommisionningMetersOnclick';

import { pieChartConfig } from '../../CmdsModuleDashboard/ChartConfiguration';

const MetersCountByACI = () => {
  const tokenUrl = '/api/server2/AMI-0.0.1/oauth/token';
  const graphDataUrl = `/api/server2/AMI-0.0.1/MC/getTotalMetersCountByAvailability`;

  const [chartData, setChartData] = useState([]);
  const [error, setError] = useState('');
  const [loadingChart, setLoadingChart] = useState(true);
  const [chartTitle, setChartTitle] = useState('Meter Availability');

  // ✅ Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState(null);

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
        const chartSeriesData = graphResult.xData.map((label, index) => ({
          name: label,
          value: graphResult.ydata1[index],
        }));

        setChartTitle(`Meter Count by Available, Installed and Commissioned`);
        setChartData(chartSeriesData);
      } catch (err) {
        console.error(err);
        setError(err.message || 'An error occurred');
      } finally {
        setLoadingChart(false);
      }
    };

    fetchData();
  }, []);

  // ✅ Handle chart click
  const onChartClick = (params) => {
    setSelectedType(params.name); // "Available" | "Installed" | "Commissioned"
    setIsModalOpen(true);
  };

  // ✅ Merge chart options
  const chartOptions = {
    ...pieChartConfig(chartTitle, chartData),
    series: [
      {
        ...pieChartConfig(chartTitle, chartData).series[0],
        emphasis: { scale: true },
      },
    ],
  };

  // ✅ Dynamically render component based on clicked slice
  const renderModalContent = () => {
    switch (selectedType) {
      case 'AVAILABLE':
        return <AvailableMetersList />;
      case 'INSTALLED':
        return <InstalledMetersList />;
      case 'COMMISSIONED':
        return <CommissionedMetersList />;
      default:
        return <p>No details available</p>;
    }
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

      {/* ✅ Modal */}
      <Modal
        title={`${selectedType} Meters List`}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={1200}
      >
        {renderModalContent()}
      </Modal>
    </div>
  );
};

export default MetersCountByACI;
