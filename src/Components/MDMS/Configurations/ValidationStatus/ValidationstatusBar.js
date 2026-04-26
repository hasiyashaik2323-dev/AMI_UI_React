import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Table, Spin } from 'antd';
import Onclicks from './Onclicks';
const ValidationstatusBar = ({ selectedOffice, fromDate, toDate, dataType }) => {
  const [xLabels, setXLabels] = useState([]);
  const [seriesData, setSeriesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clickChartData, setClickChartData] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [clickedDate, setClickedDate] = useState('');
  const [gridData, setGridData] = useState([]);
  const [gridLoading, setGridLoading] = useState(false);

  // States for IMC Report modal
  const [imcModalOpen, setImcModalOpen] = useState(false);
  const [imcReportData, setImcReportData] = useState([]);
  const [imcLoading, setImcLoading] = useState(false);
  const [selectedCheckName, setSelectedCheckName] = useState('');

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  const getDataUrl = () => {
    if (dataType) {
      return `/api/server5/MDMS-0.0.1/WS/getHistoryGraph?DataType=${dataType}&FromDate=${fromDate}&Office=${selectedOffice}&ToDate=${toDate}`;
    }
    return `/api/server5/MDMS-0.0.1/WS/getHistoryDefaultGraph?Office=${selectedOffice}&FromDate=${fromDate}&ToDate=${toDate}`;
  };
 
  const getToken = async () => {
    const response = await fetch(tokenUrl, {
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

    const json = await response.json();
    return json.access_token;
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = await getToken();
        const response = await fetch(getDataUrl(), {
          headers: { Authorization: `Bearer ${token}` },
        });

        const json = await response.json();
        console.log("API Response:", json); 

        if (!json.status || !json.xData || !json.yData) {
          throw new Error("Invalid response data");
        }

        setXLabels(json.xData);
        setSeriesData(json.yData);
        setClickChartData(null); // Reset click data on new fetch
      } catch (err) {
        console.error("Error loading chart data:", err);
        alert("Failed to load chart data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedOffice, fromDate, toDate, dataType]);

  const handleChartClick = async (params) => {
    const clickedDateRaw = params.name; // e.g. "20250101"
    const clickedDateFormatted = clickedDateRaw.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3');
    setClickedDate(clickedDateFormatted);

    try {
      const token = await getToken();

      // Pie chart data
      const pieUrl = `/api/server5/MDMS-0.0.1/WS/getOnclickGraph?DataType=${encodeURIComponent(dataType)}&Date=${clickedDateFormatted}&Office=${selectedOffice}`;
      const pieRes = await fetch(pieUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const pieJson = await pieRes.json();
      setClickChartData(pieJson);

      // Table data
      setGridLoading(true);
      const gridUrl = `/api/server5/MDMS-0.0.1/WS/getOnclickGrid?DataType=${encodeURIComponent(dataType)}&Date=${clickedDateFormatted}&Office=${selectedOffice}`;
      const gridRes = await fetch(gridUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const gridJson = await gridRes.json();
      setGridData(gridJson?.data || []);
      setGridLoading(false);

      setModalOpen(true);
    } catch (error) {
      console.error("Error fetching click data:", error);
      alert("Failed to fetch click data.");
    }
  };

  // Handle clicking a "Count" link to fetch and show IMC Report modal
  const handleCountClick = async (checkName) => {
  console.log("Count clicked:", checkName, "Date:", clickedDate);
  if (!clickedDate) {
    alert("Please click on a chart bar to select a date first.");
    return;
  }
  setSelectedCheckName(checkName);
  setImcModalOpen(true);
};


  const colors = [
    '#36A2EB', '#4BC0C0', '#FFCE56', '#FF9F40',
    '#E573C0', '#FF6384', '#00BFFF',
  ];

  const chartOption = {
    title: { text: 'Validation Status', left: 'center' },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { type: 'scroll', orient: 'vertical', right: 10, top: 20 },
    grid: { left: '5%', right: '20%', bottom: '10%', containLabel: true },
    xAxis: { type: 'category', data: xLabels, name: 'Date' },
    yAxis: { type: 'value', name: 'Fail Count' },
    series: seriesData.map((item, index) => ({
      name: item.name,
      type: 'bar',
      data: item.data,
      barWidth: '50%',
      itemStyle: {
        color: colors[index % colors.length],
        borderRadius: [4, 4, 0, 0],
      },
    })),
  };

  const gridColumns = [
    {
      title: 'Check Name',
      dataIndex: 'CheckName',
      key: 'CheckName',
    },
    {
      title: 'Failed Count',
      dataIndex: 'Count',
      key: 'Count',
      render: (text, record) =>
         (
          <a
            style={{ color: '#1890ff', cursor: 'pointer' }}
            onClick={() => handleCountClick(record.CheckName)}
          >
            {text}
          </a>
        )
    },
  ];

  // Simple modal wrapper component
  const Modal = ({ children, onClose }) => (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999,
    }}>
      <div style={{
        background: '#fff',
        padding: 20,
        maxWidth: '1200px',
        width: '100%',
        marginLeft:'20px',
        maxHeight: '100vh',
        overflowY: 'auto',
        position: 'relative',
        height: '500px', // or whatever fixed height you want
overflowY: 'auto',

        
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 10,
            right: 1,
            background: 'transparent',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            color: '#333',
          }}
          title="Close"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );

  return (
    <div style={{ width: '100%', padding: '20px' }}>
      {loading ? (
        <p>Loading chart...</p>
      ) : (
        <>
          <ReactECharts
            option={chartOption}
            style={{ height: 400 }}
            onEvents={{ click: handleChartClick }}
          />

          {/* Main Modal for pie chart and validation details */}
          {modalOpen && clickChartData && (
            <Modal onClose={() => setModalOpen(false)}>
              {clickChartData.status &&
                Array.isArray(clickChartData.xData) &&
                Array.isArray(clickChartData.ydata1) ? (
                <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', padding: 16 }}>
                  <div style={{ flex: 1, background: '#fff', padding: 16, borderRadius: 8, boxShadow: '0 0 8px rgba(0,0,0,0.1)' }}>
                    <ReactECharts
                      option={{
                        title: {
                          text: `DAILY_BILLING Validation Status Of ${clickedDate}`,
                          left: 'center',
                          top: 10,
                          textStyle: { fontSize: 14, fontWeight: 'bold' }
                        },
                        tooltip: { trigger: 'item' },
                        legend: {
                          orient: 'vertical',
                          left: '60%',
                          top: 'middle',
                          textStyle: {
                            fontSize: 12,
                            width: 200,
                            overflow: 'break',
                          },
                          itemWidth: 12,
                          itemHeight: 12,
                        },
                        series: [
                          {
                            name: 'Validation Rule',
                            type: 'pie',
                            radius: '60%',
                            center: ['30%', '50%'],
                            label: {
                              show: true,
                              position: 'center',
                              formatter: '{d}%',
                              fontSize: 20,
                              fontWeight: 'bold'
                            },
                            data: clickChartData.xData.map((label, idx) => ({
                              name: label,
                              value: clickChartData.ydata1[idx]
                            })),
                            emphasis: {
                              itemStyle: {
                                shadowBlur: 10,
                                shadowOffsetX: 0,
                                shadowColor: 'rgba(0, 0, 0, 0.5)'
                              }
                            }
                          }
                        ]
                      }}
                      style={{ height: 400, width: '100%' }}
                    />
                  </div>

                  <div style={{ flex: 1, background: '#fff', padding: 16, borderRadius: 8, boxShadow: '0 0 8px rgba(0,0,0,0.1)' }}>
                    {gridLoading ? (
                      <Spin />
                    ) : (
                      <Table
                        columns={gridColumns}
                        dataSource={gridData}
                        rowKey={(record, index) => index}
                        pagination={false}
                        bordered
                        size="small"
                      />
                      
                      
                    )}
                  </div>
                </div>
              ) : (
                <p style={{ color: 'red' }}>
                  No validation failure data available for the selected bar.
                </p>
              )}
            </Modal>
          )}

          {/* IMC Report Modal */}
          {imcModalOpen && (
            <Modal onClose={() => setImcModalOpen(false)}>
              {imcLoading ? (
                <Spin />
              ) : (
                // Example usage somewhere in your app:
                <Onclicks
                  clickedDate={clickedDate}
                  selectedOffice={selectedOffice}
                  checkName={selectedCheckName}
                  dataType={dataType}
                />
              )}
            </Modal>
          )}


        </>
      )}
    </div>
  );
};

export default ValidationstatusBar;
