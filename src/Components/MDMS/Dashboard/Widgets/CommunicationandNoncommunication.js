import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { AppstoreOutlined, PieChartOutlined, DownloadOutlined } from '@ant-design/icons';
import { Table, Segmented, Spin, Button } from 'antd';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import 'antd/dist/reset.css';

const CommunicationandNoncommunication = ({ selectedOffice }) => {
  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
  const graphDataUrl = `/api/server5/MDMS-0.0.1/WS/getCommunicatedStatusGraph?Office=${selectedOffice}`;
  const gridDataUrl = `/api/server5/MDMS-0.0.1/WS/HomeDashBoardCommunicatinHomeDashboardNew?Date=20230225&officeId=${selectedOffice}`;

  const [chartData, setChartData] = useState(null);
  const [gridData, setGridData] = useState([]);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('graph');
  const [loadingChart, setLoadingChart] = useState(true);
  const [loadingGrid, setLoadingGrid] = useState(true);

  useEffect(() => {
    setLoadingChart(true);
    setLoadingGrid(true);
    const fetchData = async () => {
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

        // Fetch chart data first
        const graphResponse = await fetch(graphDataUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const graphResult = await graphResponse.json();
        if (graphResult.status && graphResult.responseCode === 200) {
          const chartSeriesData = graphResult.xData.map((label, index) => ({
            key: index,
            name: label,
            value: graphResult.ydata1[index],
          }));
          setChartData(chartSeriesData);
        }
        setLoadingChart(false); // mark chart done

        // Then fetch grid data
        const gridResponse = await fetch(gridDataUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const gridResult = await gridResponse.json();
        if (gridResult.status && gridResult.data) {
          const cleanedData = gridResult.data.map(item => ({
            ElementType: item.ElementType,
            Not_Communicated: item.Not_Communicated.replace(/<[^>]+>/g, ''),
            Communicated: item.Communicated.replace(/<[^>]+>/g, ''),
          }));
          setGridData(cleanedData);
        }

        setLoadingGrid(false); // mark grid done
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

  const pieOptions = {
    tooltip: { trigger: 'item' },
    legend: {
      show: false,
      orient: 'horizontal',
      bottom: 10,
      left: 'center',
    },
    series: [
      {
        name: 'Devices',
        type: 'pie',
        radius: '60%',
        data: chartData || [],
        label: {
          show: true,
          position:'outside',
          formatter: (params) => `${params.name}: ${params.value} (${params.percent}%)`,
          fontSize: 14,
          color: '#333',
        },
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

  const gridColumns = [
    { title: 'Element Type', dataIndex: 'ElementType', key: 'ElementType', align: 'left' },
    { title: 'Not Communicated', dataIndex: 'Not_Communicated', key: 'Not_Communicated', align: 'center' },
    { title: 'Communicated', dataIndex: 'Communicated', key: 'Communicated', align: 'center' },
  ];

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
      head: [['Element Type', 'Not Communicated', 'Communicated']],
      body: gridData.map(item => [item.ElementType, item.Not_Communicated, item.Communicated]),
    });
    doc.save('CommunicationDashboard.pdf');
  };

  return (
    <div>
      {/* Header */}
      <div
        className="table-header-strip"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 16px',
          background: '#f5f5f5',
          fontWeight: 600,
        }}
      >
        <span>Communication and Non-Communication</span>
        <Segmented
          value={viewMode}
          className="compact-segmented"
          onChange={(val) => setViewMode(val)}
          options={[
            { label: <PieChartOutlined />, value: 'graph' },
            { label: <AppstoreOutlined />, value: 'grid' },
          ]}
        />
      </div>

      {/* Content */}
      <div style={{ width: '100%', maxWidth: '800px', margin: 'auto', paddingTop: 16 }}>
        {error && <p style={{ color: 'red' }}>{error}</p>}

        {/* Chart View */}
        {viewMode === 'graph' ? (
          loadingChart ? (
            <Spin size="large" />
          ) : (
            <ReactECharts option={pieOptions} style={{ height: 290 }} />
          )
        ) : (
          // Grid View
          <>
            {loadingGrid ? (
              <Spin size="large" />
            ) : (
              <>
                {/* Export buttons */}
                <div style={{ padding: '5px', display: 'flex', justifyContent: 'flex-end' }}>
                  <Button size="small" icon={<DownloadOutlined />} onClick={exportToExcel} style={{ marginRight: 8, backgroundColor: '#3e5c76', color: '#fff' }}>Excel</Button>
                  <Button size="small" icon={<DownloadOutlined />} onClick={exportToCSV} style={{ marginRight: 8, backgroundColor: '#3e5c76', color: '#fff' }}>CSV</Button>
                  <Button size="small" icon={<DownloadOutlined />} onClick={exportToPDF} style={{ backgroundColor: '#3e5c76', color: '#fff' }}>PDF</Button>
                </div>

                {/* Table */}
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  <Table
                    dataSource={gridData}
                    columns={gridColumns}
                    className="custom-table"
                    rowKey="ElementType"
                    bordered
                    pagination={false}
                  />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CommunicationandNoncommunication;