import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Row, Col, Select, Input, Button, message, Table, Pagination } from 'antd';
import FloatingFormItem from '../../Others/FloatingFormItem';

const { Option } = Select;

const PanoramicView = ({openTab}) => {
  const myStaticOfficeid = useSelector(state => state.network.staticOfficeid);

  const [elementType, setElementType] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [meterNumber, setMeterNumber] = useState('');
  const [consumerNumber, setConsumerNumber] = useState('');
  const [consumerName, setConsumerName] = useState('');
  const [networkCode, setNetworkCode] = useState('');
  const [networkName, setNetworkName] = useState('');
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(false);

  const [vendors, setVendors] = useState([]);
  const [consumerData, setConsumerData] = useState([]); 
  const [networkData, setNetworkData] = useState([]); 

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const tokenUrl = '/api/server2/MDMS-0.0.1/oauth/token';
  const vendorListUrl = '/api/server5/MDMS-0.0.1/WS/getHESVendors';

  // Dynamic consumer URL
  const getConsumerUrl = () =>
    `/api/server6/MDMS-0.0.1/WS/ConsumerTransLogQuery?ConsumerNumber=${consumerNumber}&MeterNumber=${meterNumber}&Name=${consumerName}&Office=4000-2&draw=1&length=${pagination.pageSize}&start=${(pagination.current - 1) * pagination.pageSize}&vendorName=${vendorName}`;

  // Dynamic network URL
  const getNetworkUrl = () =>
    `/api/server4/MDMS-0.0.1/WS/getNetworkDetailsList?meterNo=${meterNumber}&networkCode=${networkCode}&networkName=${networkName}&office=${myStaticOfficeid}&vendorName=${vendorName}`;

  // Function to fetch token
  const fetchToken = async () => {
    const tokenRes = await fetch(tokenUrl, {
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

    if (!tokenRes.ok) throw new Error('Token fetch failed');
    const tokenData = await tokenRes.json();
    setAccessToken(tokenData.access_token);
    return tokenData.access_token;
  };

  // Fetch vendors
  const fetchVendors = async () => {
    try {
      const token = accessToken || (await fetchToken());

      const res = await fetch(vendorListUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch vendor list');

      const data = await res.json();
      if (data.status && data.data) {
        setVendors(data.data);
      } else {
        message.error('No vendors found');
      }
    } catch (err) {
      console.error(err);
      message.error('Error fetching vendors');
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  // Handle Submit
  const handleSubmit = async () => {
    if (!elementType) {
      message.error('Please select Element Type');
      return;
    }

    setLoading(true);
    try {
      const token = accessToken || (await fetchToken());
      const headers = { Authorization: `Bearer ${token}` };

      const apiUrl = elementType === 'consumer' ? getConsumerUrl() : getNetworkUrl();
      const response = await fetch(apiUrl, { headers });
      if (!response.ok) throw new Error('API fetch failed');

      const data = await response.json();

      if (elementType === 'consumer') {
        setConsumerData(data.data || []);
        setPagination(prev => ({ ...prev, total: data.recordsTotal || data.data.length || 0 }));
      } else {
        setNetworkData(data.data || []);
        setPagination(prev => ({ ...prev, total: data.recordsTotal || data.data.length || 0 }));
      }

      message.success('Data fetched successfully!');
    } catch (error) {
      console.error(error);
      message.error(error.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Consumer Table Columns
  const consumerColumns = [
    {
      title: 'Meter Number',
      dataIndex: 'MeterNumber',
      key: 'MeterNumber',
      render: (text, record) => {
        const match = text?.match(/>(.*?)</);
        const meter = match ? match[1] : text;
        return (
        <a
          style={{ cursor: 'pointer', color: '#1890ff' }}
          onClick={() => {
            // Use openTab prop to add a new tab
            openTab(`meter-${meter}`, `Meter ${meter}`, { ...record, type: 'consumer' });
          }}
        >
          {meter}
        </a>
      );
      },
      align:'left'
    },
    { title: 'Name', dataIndex: 'Name', key: 'Name' , align:'left'},
    { title: 'Address', dataIndex: 'Address', key: 'Address',align:'left' },
    { title: 'Relay Status', dataIndex: 'RelayStatus', key: 'RelayStatus',align:'left' },
    { title: 'Account No', dataIndex: 'AccountNo', key: 'AccountNo' },
    { title: 'Vendor Name', dataIndex: 'VendorName', key: 'VendorName', render: (text) => text && text.trim() !== "" ? text : "-",align:'left'  },
  ];

  // Network Table Columns (example)
  const networkColumns = [
    { title: 'Network Code', dataIndex: 'NetworkCode', key: 'NetworkCode',align:'left' },
    { title: 'Network Name', dataIndex: 'NetworkName', key: 'NetworkName',align:'left' },
    { title: 'Meter Number', dataIndex: 'MeterNumber', key: 'MeterNumber', align:'left' },
    { title: 'Vendor Name', dataIndex: 'VendorName', key: 'VendorName', render: (text) => text && text.trim() !== "" ? text : "-" ,align:'left' },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={24} md={8}>
          <FloatingFormItem label="Element Type" value={elementType}>
            <Select
              style={{ width: '100%' }}
              value={elementType}
              onChange={setElementType}
              allowClear
              
            >
              <Option value="consumer">Consumer</Option>
              <Option value="network">Network</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        <Col xs={24} sm={24} md={8}>
          <FloatingFormItem label="Vendor Name" value={vendorName}>
            <Select
              style={{ width: '100%' }}
              value={vendorName}
              onChange={setVendorName}
              allowClear
              
              placeholder="Select Vendor"
            >
              {vendors.map((vendor, index) => (
                <Option key={index} value={vendor.VendorName}>
                  {vendor.VendorName}
                </Option>
              ))}
            </Select>
          </FloatingFormItem>
        </Col>

        <Col xs={24} sm={24} md={8}>
          <FloatingFormItem label="Meter Number" value={meterNumber}>
            <Input
              style={{ width: '100%' }}
              value={meterNumber}
              onChange={e => setMeterNumber(e.target.value)}
              
            />
          </FloatingFormItem>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {elementType === 'consumer' && (
          <>
            <Col xs={24} sm={24} md={8}>
              <FloatingFormItem label="Consumer Number" value={consumerNumber}>
                <Input
                  style={{ width: '100%' }}
                  value={consumerNumber}
                  onChange={e => setConsumerNumber(e.target.value)}
                  
                />
              </FloatingFormItem>
            </Col>

            <Col xs={24} sm={24} md={8}>
              <FloatingFormItem label="Consumer Name" value={consumerName}>
                <Input
                  style={{ width: '100%' }}
                  value={consumerName}
                  onChange={e => setConsumerName(e.target.value)}
                  
                />
              </FloatingFormItem>
            </Col>
          </>
        )}

        {elementType === 'network' && (
          <>
            <Col xs={24} sm={24} md={8}>
              <FloatingFormItem label="Network Name" value={networkName}>
                <Input
                  style={{ width: '100%' }}
                  value={networkName}
                  onChange={e => setNetworkName(e.target.value)}
                  
                />
              </FloatingFormItem>
            </Col>

            <Col xs={24} sm={24} md={8}>
              <FloatingFormItem label="Network Code" value={networkCode}>
                <Input
                  style={{ width: '100%' }}
                  value={networkCode}
                  onChange={e => setNetworkCode(e.target.value)}
                  
                />
              </FloatingFormItem>
            </Col>
          </>
        )}

        {elementType && (
          <Col xs={24} sm={24} md={8} style={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              type="primary"
              className="mdms-submit-buttons"
              onClick={handleSubmit}
            >
              Submit
            </Button>
          </Col>
        )}
      </Row>

      {/* Consumer Table with Custom Pagination */}
      {elementType === 'consumer' && consumerData.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <Table
            columns={consumerColumns}
            dataSource={consumerData}
            className="custom-table"
            rowKey={(record, index) => index}
            bordered
            pagination={false}
          />

          {/* Custom Footer */}
          <div className="custom-footer d-flex justify-content-between align-items-center px-2 flex-wrap" style={{ paddingTop: 10 }}>
            <div style={{ fontSize: 13 }}>
              Showing {(pagination.current - 1) * pagination.pageSize + 1} to{' '}
              {Math.min(pagination.current * pagination.pageSize, pagination.total)} of {pagination.total} entries
            </div>
            <div style={{ marginTop: -6 }}>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                showSizeChanger
                pageSizeOptions={['10', '20', '30', '40', '50', '100']}
                onChange={(page, size) => {
                  setPagination({ ...pagination, current: page, pageSize: size });
                  handleSubmit(); // refetch data
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Network Table with Custom Pagination */}
      {elementType === 'network' && networkData.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <Table
            columns={networkColumns}
            dataSource={networkData}
            className="custom-table"
            rowKey={(record, index) => index}
            bordered
            pagination={false}
          />
        </div>
      )}
    </div>
  );
};

export default PanoramicView;
