import React, { useState } from "react";
import { Row, Col, Select, DatePicker, Button, message } from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../../../Others/FloatingFormItem";

const { Option } = Select;

const LoadForecasting = ({meterId}) => {

  const [date, setDate] = useState(null);

  const handleSubmit = () => {

    message.success(
      `Submitted!  From: ${date.format(
        "DD-MMM-YYYY"
      )},`
    );
  };

  return (
    <div style={{ margin: "10px", marginTop:'20px' }} className="paranomic-table">
      <Row gutter={[16, 16]}>
        {/*  Date */}
        <Col xs={24} sm={12} md={6}>
          <FloatingFormItem label="Date" value={date}>
            <DatePicker
              picker="date"
              format="DD-MMM-YYYY"
              placeholder=""
              value={date}
              onChange={(val) => setDate(val)}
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
            Show
          </Button>
        </Col>
      </Row>
    </div>
  );
};

export default LoadForecasting;
