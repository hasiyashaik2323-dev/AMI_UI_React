import React, { useEffect, useState } from 'react';
import { Table, Spin, Typography, message, Button, Space } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const { Title } = Typography;

const CommunicatinHomeDashboard = ({ selectedOffice }) => {
  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
  const apiUrl = `/api/server5/MDMS-0.0.1/WS/HomeDashBoardCommunicatinHomeDashboardNew?Date=20230225&officeId=${selectedOffice}`;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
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

        const response = await fetch(apiUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const result = await response.json();
        if (result.status && result.data) {
          const cleanedData = result.data.map(item => ({
            ElementType: item.ElementType,
            Not_Communicated: item.Not_Communicated.replace(/<[^>]+>/g, ''),
            Communicated: item.Communicated.replace(/<[^>]+>/g, ''),
          }));
          setData(cleanedData);
        } else {
          message.error('Failed to load data');
        }
      } catch (error) {
        console.error('Error:', error);
        message.error('An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [selectedOffice]);

  const columns = [
    {
      title: 'Element Type',
      dataIndex: 'ElementType',
      key: 'ElementType',
      align: 'left',
    },
    {
      title: 'Not Communicated',
      dataIndex: 'Not_Communicated',
      key: 'Not_Communicated',
      align: 'center',
    },
    {
      title: 'Communicated',
      dataIndex: 'Communicated',
      key: 'Communicated',
      align: 'center',
    },
  ];

  // 🔽 EXPORT FUNCTIONS
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Dashboard');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const file = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(file, 'CommunicationDashboard.xlsx');
  };

  const exportToCSV = () => {
    const worksheet = XLSX.utils.json_to_sheet(data);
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
      body: data.map(item => [
        item.ElementType,
        item.Not_Communicated,
        item.Communicated,
      ]),
    });
    doc.save('CommunicationDashboard.pdf');
  };

  return (
    <div style={{ padding: 0, border: '1px solid #f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
      <div className="table-header-strip">
        <span>Communication Home Dashboard</span>
      </div>

      <div style={{padding: '5px', display: 'flex', justifyContent: 'flex-end'}}>
        <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={exportToExcel}
            style={{ backgroundColor: '#293846', color: '#fff', marginRight: 8 }}
            >
            Excel
            </Button>
            <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={exportToCSV}
            style={{ backgroundColor: '#293846', color: '#fff', marginRight: 8 }}
            >
            CSV
            </Button>
            <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={exportToPDF}
            style={{ backgroundColor: '#293846', color: '#fff' }}
            >
            PDF
            </Button>
        </div>

      <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
        {loading ? (
          <Spin size="large" />
        ) : (
          <Table
            dataSource={data}
            columns={columns}
            className="custom-table"
            rowKey="ElementType"
            bordered
            pagination={false}
          />
        )}
      </div>
    </div>
  );
};

export default CommunicatinHomeDashboard;
