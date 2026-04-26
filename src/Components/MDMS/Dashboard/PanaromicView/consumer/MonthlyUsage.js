import React, { useState } from "react";
import { Row, Col, Select, DatePicker, Button, message } from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../../../Others/FloatingFormItem";

const { Option } = Select;

const MonthlyUsage = ({meterId}) => {

  const [parameter, setParameter] = useState(null);
  const [fromMonth, setFromMonth] = useState(null);
  const [toMonth, setToMonth] = useState(null);

  const handleSubmit = () => {
    if (!parameter) {
      message.error("Please select Parameter");
      return;
    }
    if (!fromMonth || !toMonth) {
      message.error("Please select From and To Month");
      return;
    }
    if (toMonth.isBefore(fromMonth, "month")) {
      message.error("To Month must be same or after From Month");
      return;
    }

    message.success(
      `Submitted! Parameter: ${parameter}, From: ${fromMonth.format(
        "MMM-YYYY"
      )}, To: ${toMonth.format("MMM-YYYY")}`
    );
  };

  return (
    <div style={{ margin: "10px", marginTop:'20px' }} className="paranomic-table">
      <Row gutter={[16, 16]}>
        {/* Parameter Dropdown */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="Parameter" value={parameter}>
            <Select
              placeholder=""
              value={parameter}
              onChange={(val) => setParameter(val)}
              allowClear
              style={{ width: "100%" }}
            >
              <Option value="KWH">kWh</Option>
              <Option value="KVAH">kVAh</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        {/* From Month */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="From Month" value={fromMonth}>
            <DatePicker
              picker="month"
              format="MMM-YYYY"
              placeholder=""
              value={fromMonth}
              onChange={(val) => setFromMonth(val)}
              style={{ width: "100%" }}
              disabledDate={(current) =>
                current && current > dayjs().endOf("month")
              }
            />
          </FloatingFormItem>
        </Col>

        {/* To Month */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="To Month" value={toMonth}>
            <DatePicker
              picker="month"
              format="MMM-YYYY"
              placeholder=""
              value={toMonth}
              onChange={(val) => setToMonth(val)}
              style={{ width: "100%" }}
              disabledDate={(current) =>
                current && current > dayjs().endOf("month")
              }
            />
          </FloatingFormItem>
        </Col>

        {/* Submit Button */}
        <Col xs={24} sm={12} md={6}>
          <Button type="primary" onClick={handleSubmit} className="mdms-buttons">
            Submit
          </Button>
        </Col>
      </Row>
    </div>
  );
};

export default MonthlyUsage;
