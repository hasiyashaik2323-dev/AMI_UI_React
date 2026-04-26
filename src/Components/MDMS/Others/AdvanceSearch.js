import React, { useState, useEffect } from 'react';
import {
  Select,
  Radio,
  Input,
  Button,
  Table,
  Row,
  Col,
  Typography,
  message,
  Spin,
} from 'antd';

const { Option } = Select;
const { Title } = Typography;

const fieldMap = {
  'METER NUMBER': 'MeterNumber',
  'CONSUMER NAME': 'CustomerName',
  'CONSUMER NUMBER': 'ConsumerNumber',
};

const AdvanceSearch = () => {
  const [field, setField] = useState('METER NUMBER');
  const [condition, setCondition] = useState('LIKE');
  const [inputString, setInputString] = useState('');
  const [resultData, setResultData] = useState([]);
  const [accessToken, setAccessToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [transformedData, setTransformedData] = useState({});

  const officeId = '100-0'; // You can make this dynamic

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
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

        if (!tokenResponse.ok) throw new Error('Failed to authenticate');

        const tokenData = await tokenResponse.json();
        setAccessToken(tokenData.access_token);
      } catch (err) {
        message.error('Authentication failed');
      }
    };

    fetchToken();
  }, []);

  const handleSearch = async () => {
    if (!inputString.trim()) {
      message.warning('Please enter a value to search.');
      return;
    }

    if (!accessToken) {
      message.error('Access token not available');
      return;
    }

    const searchFor = fieldMap[field] || 'MeterNumber';
    const type = condition === 'EQUALS' ? 'Equal' : 'Like';

    const url = `/api/server5/MDMS-0.0.1/WS/getConsumerDataForAdvanceSearch?inputString=${encodeURIComponent(
      inputString.trim()
    )}&office=${officeId}&searchFor=${searchFor}&type=${type}`;

    try {
      setLoading(true);
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch search results');

      const data = await response.json();
      setResultData(data.data || []);
      message.success('Search successful');
    } catch (err) {
      message.error('Search failed');
    } finally {
      setLoading(false);
    }
  };
  const SaveAdvanceSearch = async (data) => {
    const url = '/api/server5/MDMS-0.0.1/WS/saveQuickFindData';

    try {
        setLoading(true);

        const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
        });

        if (!response.ok) throw new Error('Failed to save data');

        const responseData = await response.json();
        alert('Consumer info saved successfully');
        console.log('Save Response:', responseData);
    } catch (err) {
        message.error('Failed to save consumer info');
        console.error(err);
    } finally {
        setLoading(false);
    }
    };


  const transformForTable = (label, original) => ({
    accountNo: original.ConsumerNumber ?? null,
    meterNumber: label ?? null,
    officeName: original.OfficeName ?? null,
    officeId: original.OfficeId ?? null,
    consumerName: original.CustomerName ?? null,
    phoneNo: original.MobileNumber ?? null,
    email: original.Email ?? null,
    area: original.Address ?? null,
    category: original.Category ?? null,
    id: original.ID ?? null,
    userId: 'karthik1',
    isDefault: null,
    count: 10,
    priority: null,
    subscriptionNo: null,
    createdBy: 'admin',
  });

  const resultColumns = [
    {
      title: 'Meter Number',
      dataIndex: 'MeterNumber',
      key: 'MeterNumber',
      render: (html,record) => {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        const anchor = tempDiv.querySelector('a');
        const label = anchor ? anchor.textContent : '';

        return (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              console.log('Clicked Meter Number:', label);
              console.log('Full Row Data:', record);
              const transformed = transformForTable(label,record);
              SaveAdvanceSearch(transformed);
            }}
          >
            {label}
          </a>
        );
      },
    },
    { title: 'Substation', dataIndex: 'Substation', key: 'Substation' },
    { title: 'Feeder', dataIndex: 'Feeder', key: 'Feeder' },
    { title: 'DTR', dataIndex: 'DTR', key: 'DTR' },
    { title: 'Office Name', dataIndex: 'OfficeName', key: 'OfficeName' },
    { title: 'Consumer Name', dataIndex: 'CustomerName', key: 'CustomerName' },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={16} align="middle">
        <Col>
          <Select value={field} onChange={setField} style={{ width: 180 }}>
            <Option value="METER NUMBER">METER NUMBER</Option>
            <Option value="CONSUMER NAME">CONSUMER NAME</Option>
            <Option value="CONSUMER NUMBER">CONSUMER NUMBER</Option>
          </Select>
        </Col>

        <Col>
          <Radio.Group onChange={(e) => setCondition(e.target.value)} value={condition}>
            <Radio value="LIKE">LIKE</Radio>
            <Radio value="EQUALS">EQUALS</Radio>
          </Radio.Group>
        </Col>

        <Col>
          <Input
            value={inputString}
            onChange={(e) => setInputString(e.target.value)}
            placeholder="Enter value"
            style={{ width: 200 }}
          />
        </Col>

        <Col>
          <Button type="primary" onClick={handleSearch}>
            Search
          </Button>
        </Col>
      </Row>

      {loading ? (
        <Spin tip="Loading results..." style={{ marginTop: 30 }} />
      ) : resultData.length > 0 ? (
        <div style={{ marginTop: 30 }}>
          <Title level={5}>Search Results</Title>
          <Table
            columns={resultColumns}
            dataSource={resultData}
            rowKey={(record) => record.ID || record.MeterId}
            bordered
            size="small"
          />
        </div>
      ) : null}
    </div>
  );
};

export default AdvanceSearch;
