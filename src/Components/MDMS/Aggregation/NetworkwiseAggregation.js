import React, { useState } from "react";
import NetworkStrip from "../NetworkHeirarichy/NetworkStrip";
import { Row, Col, Radio, DatePicker, Select } from "antd";
import dayjs from "dayjs";

const { Option } = Select;

const NetworkwiseAggregation = () => {
  const [timeType, setTimeType] = useState("Daily");
  const [flowType, setFlowType] = useState("Import");
  const [chartType, setChartType] = useState("Line");
  const [selectedDate, setSelectedDate] = useState(null);

  const handleTimeTypeChange = (value) => {
    setTimeType(value);
    setSelectedDate(null); // reset when switching type
  };

  // For yearly dropdown options (last 10 years dynamically)
  const currentYear = dayjs().year();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  return (
    <div style={{padding:16}}>
      {/* Network strip row */}
      <Row gutter={16}>
        <Col span={24}>
          <NetworkStrip />
        </Col>
      </Row>

      {/* Radio buttons row */}
      <Row gutter={16}>
        {/* Time Type */}
        <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group
            value={timeType}
            onChange={(e) => handleTimeTypeChange(e.target.value)}
          >
            <Radio value="Daily">Daily</Radio>
            <Radio value="Monthly">Monthly</Radio>
            <Radio value="Yearly">Yearly</Radio>
          </Radio.Group>
        </Col>

        {/* Flow Type */}
        <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group
            value={flowType}
            onChange={(e) => setFlowType(e.target.value)}
          >
            <Radio value="Import">Import</Radio>
            <Radio value="Export">Export</Radio>
          </Radio.Group>
        </Col>

        {/* Chart Type */}
        <Col span={6} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group
            value={chartType}
            onChange={(e) => setChartType(e.target.value)}
          >
            <Radio value="Line">Line</Radio>
            <Radio value="Bar">Bar</Radio>
          </Radio.Group>
        </Col>
        <Col span={6} style={{ textAlign: "center" }}>
          {timeType === "Daily" && (
            <DatePicker
              format="DD-MMM-YYYY"
              value={selectedDate}
              placeholder=""
              style={{width:'100%'}}
              onChange={(date) => setSelectedDate(date)}
            />
          )}

          {timeType === "Monthly" && (
            <DatePicker
              picker="month"
              format="MMM-YYYY"
              placeholder=""
              style={{width:'100%'}}
              value={selectedDate}
              onChange={(date) => setSelectedDate(date)}
            />
          )}

          {timeType === "Yearly" && (
            <Select
              placeholder=""
              style={{ width: '100%' }}
              value={selectedDate}
              onChange={(year) => setSelectedDate(year)}
            >
              {years.map((year) => (
                <Option key={year} value={year}>
                  {year}
                </Option>
              ))}
            </Select>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default NetworkwiseAggregation;