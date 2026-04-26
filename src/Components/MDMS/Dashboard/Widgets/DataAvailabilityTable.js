import React, { useEffect, useState } from 'react';
import { Table, Spin, Button } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { utils as XLSXUtils, writeFile } from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const DataAvailabilityTable = ({ selectedOffice }) => {
  const dataAvailability = `/api/server5/MDMS-0.0.1/WS/getDataAvailability?Office=${ selectedOffice }`;
  const tokenUrl = '/api/server2/MDMS-0.0.1/oauth/token';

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
    { title: 'Zone', dataIndex: 'Zone', key: 'Zone', align: 'left', width: 170 },
    { title: 'Meter Count', dataIndex: 'MeterCount', key: 'MeterCount', align: 'center', width: 98 },
    { title: 'BLP', dataIndex: 'BLP', key: 'BLP', align: 'center', width: 70 },
    { title: 'EOB', dataIndex: 'EOB', key: 'EOB', align: 'center', width: 70 },
    { title: 'DLP', dataIndex: 'DLP', key: 'DLP', align: 'center' , width: 70},
  ];

  // Export to Excel
  const handleExcelExport = () => {
    const ws = XLSXUtils.json_to_sheet(tableData);
    const wb = XLSXUtils.book_new();
    XLSXUtils.book_append_sheet(wb, ws, 'DataAvailability');
    writeFile(wb, 'DataAvailability.xlsx');
  };

  // Export to CSV
  const handleCSVExport = () => {
    const ws = XLSXUtils.json_to_sheet(tableData);
    const csv = XLSXUtils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'DataAvailability.csv');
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

    doc.save('DataAvailability.pdf');
  };

  return (
    <div style={{ padding: 0, border: '1px solid #f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
      <div className="table-header-strip">
        <span>Data Availability</span>
      </div>
      <div style={{padding: '5px', display: 'flex', justifyContent: 'flex-end'}}>
          <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={handleExcelExport}
            className='mdms-exp-buttons'
            style={{ backgroundColor: '#3e5c76', color: '#fff', marginRight: 8 }}
            >
            Excel
            </Button>
            <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={handleCSVExport}
            className='mdms-exp-buttons'
            style={{ backgroundColor: '#3e5c76', color: '#fff', marginRight: 8 }}
            >
            CSV
            </Button>
            <Button
            size="small"
            icon={<DownloadOutlined />}
            className='mdms-exp-buttons'
            onClick={handlePDFExport}
            style={{ backgroundColor: '#3e5c76', color: '#fff' }}
            >
            PDF
            </Button>
        </div>
        <div style={{ maxHeight: '400px', overflowY: 'auto', paddingTop: 0 }}>
      {loading ? (
        <Spin size="large" style={{ margin: 10 }} />
      ) : (
        <Table
          dataSource={tableData}
          className="custom-tables"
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

export default DataAvailabilityTable;
