import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { AppstoreOutlined, PieChartOutlined, DownloadOutlined } from '@ant-design/icons';
import { Table, Segmented, Spin, Alert, Button } from 'antd';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import 'antd/dist/reset.css';

const ValidationScreen = ({ selectedOffice }) => {
  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
  const graphDataUrl = `/api/server4/MDMS-0.0.1/WS/getCurrentGraph?Date=20250801&Office=${ selectedOffice }`;
  const gridDataUrl = `/api/server4/MDMS-0.0.1/WS/getCurrentGrid?Date=20250801&Office=${ selectedOffice }`;

  const [chartData, setChartData] = useState(null);
  const [gridData, setGridData] = useState([]);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('graph');
  const [loadingChart, setLoadingChart] = useState(true);
  const [loadingGrid, setLoadingGrid] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoadingGrid(true);
      setLoadingChart(true);
      try {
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

        const graphResponse = await fetch(graphDataUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const graphResult = await graphResponse.json();
        setChartData(graphResult);
        setLoadingChart(false);

        const gridResponse = await fetch(gridDataUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const gridResult = await gridResponse.json();
        setGridData(gridResult.data || []);
        setLoadingGrid(false);
      } catch (err) {
        console.error(err);
        setError(err.message || 'An error occurred');
        setLoadingChart(false);
        setLoadingGrid(false);
      }finally{
        setLoadingChart(false);
        setLoadingGrid(false);
      }
    };

    fetchData();
  }, [selectedOffice]);

  const getChartOption = () => {
    if (!chartData || !chartData.xData || !chartData.ydata1) return {};

    return {
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        show: false,
        bottom: 0,
      },
      series: [
        {
          name: 'Data Type',
          type: 'pie',
          radius: '70%',
          avoidLabelOverlap: false,
          label: {
            show: true,
            position: 'inside',
            formatter: (params) => `${params.value} (${params.percent}%)`,
            fontSize: 14,
            color: '#333',
          },
          labelLine: {
            show: false,
          },
          data: chartData.xData.map((name, index) => ({
            name,
            value: chartData.ydata1[index],
          })),
        },
      ],
    };
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(gridData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Dashboard');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const file = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(file, 'CommunicationDashboard.xlsx');
  };

  const exportToCSV = () => {
    const worksheet = XLSX.utils.json_to_sheet(gridData);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'CommunicationDashboard.csv');
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Communication Home Dashboard', 14, 10);
    autoTable(doc, {
      startY: 20,
      head: [['Data Type', 'Total Count', 'Failure Count']],
      body: gridData.map(item => [item.DataType, item.TotalCount, item.FailureCount]),
    });
    doc.save('CommunicationDashboard.pdf');
  };

  const columns = [
    {
      title: 'Data Type',
      dataIndex: 'DataType',
      key: 'DataType',
    },
    {
      title: 'Total Count',
      dataIndex: 'TotalCount',
      key: 'TotalCount',
    },
    {
      title: 'Failure Count',
      dataIndex: 'FailureCount',
      key: 'FailureCount',
    },
  ];

  return (
    <div className="validation-screen-container">
      <div className="table-header-strip">
        <span>Validation</span>
        <Segmented
          className="compact-segmented"
          options={[
            { label: <PieChartOutlined style={{ fontSize: 10 }} />, value: 'graph' },
            { label: <AppstoreOutlined style={{ fontSize: 10 }} />, value: 'grid' },
          ]}
          value={viewMode}
          onChange={setViewMode}
        />
      </div>

      {error && <Alert message="Error" description={error} type="error" showIcon />}

      {viewMode === 'graph' ? (
        loadingChart ? (
          <Spin tip="Loading Chart..." />
        ) : (
          <ReactECharts option={getChartOption()} style={{ height: 290 }} />
        )
      ) : loadingGrid ? (
        <Spin tip="Loading Grid..." />
      ) : (
        <>
          <div style={{ padding: '5px', display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              size="small"
              icon={<DownloadOutlined />}
              onClick={exportToExcel}
              style={{ marginRight: 8, backgroundColor: '#3e5c76', color: '#fff' }}
            >
              Excel
            </Button>
            <Button
              size="small"
              icon={<DownloadOutlined />}
              onClick={exportToCSV}
              style={{ marginRight: 8, backgroundColor: '#3e5c76', color: '#fff' }}
            >
              CSV
            </Button>
            <Button
              size="small"
              icon={<DownloadOutlined />}
              onClick={exportToPDF}
              style={{ backgroundColor: '#3e5c76', color: '#fff' }}
            >
              PDF
            </Button>
          </div>
          <Table
            dataSource={gridData}
            columns={columns}
            className="custom-table"
            rowKey="DataType"
            pagination={false}
            bordered
          />
        </>
      )}
    </div>
  );
};

export default ValidationScreen;
