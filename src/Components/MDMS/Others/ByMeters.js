import React, { useState } from 'react';
import {
  DatePicker,
  Row,
  Col,
  Typography,
  Button,
} from 'antd';
import NetworkHeirarichy from '../NetworkHeirarichy/NetworkHeirarichy';
import FloatingFormItem from './FloatingFormItem';

const { Title } = Typography;

const ByMeters = () => {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const handleSubmit = () => {
    console.log('From Date:', fromDate?.format('YYYY-MM-DD'));
    console.log('To Date:', toDate?.format('YYYY-MM-DD'));
  };



  return (
    <div style={{ padding: '5px' }}>
      <NetworkHeirarichy/>
      <div style={{ marginTop: '12px', marginLeft: '5px' }}>
        <Row gutter={[16,16]} wrap align="middle" style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="From Date" value={fromDate}>
              <DatePicker
                value={fromDate}
                onChange={(date) => setFromDate(date)}
                format="YYYY-MM-DD"
                style={{ width: '100%' }}
              />
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="To Date" value={toDate}>
              <DatePicker
                value={toDate}
                onChange={(date) => setToDate(date)}
                format="YYYY-MM-DD"
                style={{ width: '100%' }}
              />
            </FloatingFormItem>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Button type="primary" size='small' onClick={handleSubmit} className='mdms-buttons'>
                Submit
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ByMeters;
