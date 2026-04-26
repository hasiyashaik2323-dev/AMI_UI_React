import React, { useEffect, useState } from 'react';
import { Table, Spin, Button } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { utils as XLSXUtils, writeFile } from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const EventAnalysisDashboard = ({ selectedOffice }) => {
  const dataAvailability = `/api/server5/MDMS-0.0.1/WS/HomeDashBoardwidgetEventAnalysisDashboard?officeId=${ selectedOffice }`;
  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';

  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTokenAndData = async () => {
      setLoading(true);
      try {
        // Step 1: Fetch token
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

        if (!accessToken) {
          throw new Error('Access token not received');
        }

        // Step 2: Fetch data using token
        const dataResponse = await fetch(dataAvailability, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const dataJson = await dataResponse.json();

        if (dataJson.status && Array.isArray(dataJson.data)) {
          setTableData(dataJson.data);
        } else {
          throw new Error('Invalid data format from API');
        }
      } catch (error) {
        console.error('Error:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTokenAndData();
  }, [selectedOffice]);

  const columns = [
    { title: 'Event', dataIndex: 'Event', key: 'Event', align: 'left', width: 170 }, // 👈 left-align this
    { title: 'Today', dataIndex: 'Today', key: 'Today', align: 'center',width: 70 },
    { title: 'Yesterday', dataIndex: 'Yesterday', key: 'Yesterday', align: 'center',width: 93 },
    { title: 'Last 7 days', dataIndex: 'LastSevendays', key: 'LastSevendays', align: 'center',width: 86 },
    { title: 'Last 30 Days', dataIndex: 'Last30Days', key: 'Last30Days', align: 'center',width: 90 },
  ];


  // Export to Excel
  const handleExcelExport = () => {
    const ws = XLSXUtils.json_to_sheet(tableData);
    const wb = XLSXUtils.book_new();
    XLSXUtils.book_append_sheet(wb, ws, 'EventAnalysis');
    writeFile(wb, 'EventAnalysis.xlsx');
  };

  // Export to CSV
  const handleCSVExport = () => {
    const ws = XLSXUtils.json_to_sheet(tableData);
    const csv = XLSXUtils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'EventAnalysis.csv');
  };

  // Export to PDF
  const handlePDFExport = () => {
    const doc = new jsPDF();
    const pdfColumns = ['Zone', 'Meter Count', 'BLP', 'EOB', 'DLP'];
    const pdfRows = tableData.map(item => [
      item.Zone,
      item.MeterCount,
      item.BLP,
      item.EOB,
      item.DLP,
    ]);

    autoTable(doc, {
      head: [pdfColumns],
      body: pdfRows,
      margin: { top: 10 },
    });

    doc.save('EventAnalysis.pdf');
  };

  return (
    <div style={{ padding: 0, border: '1px solid #f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
      <div className="table-header-strip">
        <span>Event Analysis</span>
      </div>
      <div style={{padding: '5px', display: 'flex', justifyContent: 'flex-end'}}>
          <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={handleExcelExport}
            style={{ backgroundColor: '#3e5c76', color: '#fff', marginRight: 8 }}
            >
            Excel
            </Button>
            <Button 
            size="small"
            icon={<DownloadOutlined />}
            onClick={handleCSVExport}
            style={{ backgroundColor: '#3e5c76', color: '#fff', marginRight: 8 }}
            >
            CSV
            </Button>
            <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={handlePDFExport}
            style={{ backgroundColor: '#3e5c76', color: '#fff' }}
            >
            PDF
            </Button>
        </div>
        <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
      {loading ? (
        <Spin size="large" style={{ margin: 20 }} />
      ) : (
        <Table
          dataSource={tableData}
          className="custom-table"
          columns={columns}
          rowKey={(record, index) => index}
          bordered
          pagination={false}
        />
      )}
      </div>
    </div>
  );
};

export default EventAnalysisDashboard;