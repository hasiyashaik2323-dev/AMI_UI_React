import React, { useState } from 'react';
import {
  Row,
  Col,
  Typography,
  Button,
  Select,
  Radio,
  DatePicker
} from 'antd';
import NetworkHeirarichy from '../NetworkHeirarichy/NetworkHeirarichy';
import FloatingFormItem from '../Others/FloatingFormItem';

const { Title } = Typography;
const { Option } = Select;

const ByEvent = () => {
  const [selectedOption, setSelectedOption] = useState('Network');
  const [eventType, setEventType] = useState('NA');
  const [eventName, setEventName] = useState('NA');
  const [viewport, setViewport] = useState('Daily');
  const [selectedDate, setSelectedDate] = useState();

  const handleChange = (event) => {
    setSelectedOption(event.target.value);
  };

  return (
    <div style={{ padding: '16px' }}>

      <NetworkHeirarichy />

      {/* Filters */}
      <div style={{ padding:'5px', marginTop:'10px' }}>
        <Row gutter={[16,16]} wrap align="middle" style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="Event Type" value={eventType}>
              <Select
                value={eventType}
                onChange={(value) => setEventType(value)}
                style={{ width: '100%' }}
              >
                <Option value="NA">NA</Option>
                <Option value="Critical">Critical</Option>
                <Option value="Noncritical">Noncritical</Option>
                <Option value="All">All</Option>
              </Select>
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="Event Name" value={eventName}>
              <Select
                value={eventName}
                onChange={(value) => setEventName(value)}
                style={{ width: '100%' }}
                placeholder="Select Event"
              >
                <Option value="NA">NA</Option>
                <Option value="Event1">Event 1</Option>
                <Option value="Event2">Event 2</Option>
                <Option value="Event3">Event 3</Option>
              </Select>
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={8}>
              <Radio.Group
                value={viewport}
                onChange={(e) => setViewport(e.target.value)}
                style={{ display: 'flex', gap: '20px', height: '40px', alignItems: 'center',marginLeft:'10px' }}
              >
                <Radio value="Daily">Daily</Radio>
                <Radio value="Weekly">Weekly</Radio>
                <Radio value="Monthly">Monthly</Radio>
              </Radio.Group>
          </Col>
        </Row>

        <Row gutter={[16,16]} wrap align="middle" style={{ display: 'flex', justifyContent: 'flex-start', marginTop:'15px' }}>
          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="Select Date" value={selectedDate}>
              <DatePicker
                value={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                format="DD-MMM-YYYY"
                style={{ width: '100%' }}
              />
            </FloatingFormItem>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ByEvent;