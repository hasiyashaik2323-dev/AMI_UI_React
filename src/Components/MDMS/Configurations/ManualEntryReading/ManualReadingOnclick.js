import React, { useEffect, useState } from "react";
import { Input, Button, Row, Col } from "antd";
import FloatingFormItem from "../../Others/FloatingFormItem";

const sectionStyle = {
  border: "1px solid #d9d9d9",
  borderRadius: "6px",
  marginBottom: "12px",
  padding: "12px",
  background: "#fff",
};

const headerStyle = {
  background: "#3e5c76",
  color: "#fff",
  fontSize: "14px",
  fontWeight: "500",
  padding: "6px 10px",
  borderRadius: "4px",
  marginBottom: "18px",
};

const ManualReadingOnclick = ({ args, meternumber }) => {
  const [presentData, setPresentData] = useState({
    billDate: "",
    kwhMain: "",
    kvahMain: "",
    kvaMain: "",
    kwMain: "",
    comments: "",
  });

  useEffect(() => {
    if (args) {
      setPresentData({
        billDate: args.PRST_READING_DATE || "",
        kwhMain: args.PRST_KWH_IMP || "",
        kvahMain: args.PRST_KVAH_IMP || "",
        kvaMain: args.PRST_MAX_KVAH || "",
        kwMain: args.PRST_MAX_KWH || "",
        comments: args.COMMENT || "",
      });
    }
  }, [args]);

  const handleChange = (field, value) => {
    setPresentData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div style={{ padding: "20px" }}>
      {/* Previous Month Meter Details */}
      <div style={sectionStyle}>
        <div style={headerStyle}>Previous Month Meter Details</div>
        <Row gutter={16} style={{ marginBottom: "10px" }}>
          <Col span={8}>
            <FloatingFormItem label="Consumer No" value={args?.CONSUMER_NO}>
              <Input value={args?.CONSUMER_NO} readOnly />
            </FloatingFormItem>
          </Col>
          <Col span={8}>
            <FloatingFormItem label="Meter No" value={args?.METER_NUMBER}>
              <Input value={meternumber} readOnly />
            </FloatingFormItem>
          </Col>
          <Col span={8}>
            <FloatingFormItem label="Prev Kvah Main" value={args?.PREV_KVAH_IMP}>
              <Input value={args?.PREV_KVAH_IMP} readOnly />
            </FloatingFormItem>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: "10px" }}>
          <Col span={8}>
            <FloatingFormItem label="Read Date" value={args?.PREV_READING_DATE}>
              <Input value={args?.PREV_READING_DATE} readOnly />
            </FloatingFormItem>
          </Col>
          <Col span={8}>
            <FloatingFormItem label="Prev Kwh Main" value={args?.PREV_KWH_IMP}>
              <Input value={args?.PREV_KWH_IMP} readOnly />
            </FloatingFormItem>
          </Col>
          <Col span={8}>
            <FloatingFormItem label="Prev KW Main" value={args?.PREV_MAX_KWH}>
              <Input value={args?.PREV_MAX_KWH} readOnly />
            </FloatingFormItem>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <FloatingFormItem label="Prev Kva Main" value={args?.PREV_MAX_KVAH}>
              <Input value={args?.PREV_MAX_KVAH} readOnly />
            </FloatingFormItem>
          </Col>
        </Row>
      </div>

      {/* Present Month Meter To Be Edited Or Entered */}
      <div style={sectionStyle}>
        <div style={headerStyle}>Present Month Meter To Be Edited Or Entered</div>
        <Row gutter={16} style={{ marginBottom: "10px" }}>
          <Col span={8}>
            <FloatingFormItem
              label="Present Month Bill Date"
              value={presentData.billDate}
              required
            >
              <Input
                placeholder="Enter Bill Date"
                value={presentData.billDate}
                onChange={(e) => handleChange("billDate", e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          <Col span={8}>
            <FloatingFormItem
              label="Present Kwh Main"
              value={presentData.kwhMain}
              required
            >
              <Input
                placeholder="Enter Kwh Main"
                value={presentData.kwhMain}
                onChange={(e) => handleChange("kwhMain", e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          <Col span={8}>
            <FloatingFormItem
              label="Present Kvah Main"
              value={presentData.kvahMain}
              required
            >
              <Input
                placeholder="Enter Kvah Main"
                value={presentData.kvahMain}
                onChange={(e) => handleChange("kvahMain", e.target.value)}
              />
            </FloatingFormItem>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: "10px" }}>
          <Col span={8}>
            <FloatingFormItem
              label="Present Kva Main"
              value={presentData.kvaMain}
              required
            >
              <Input
                placeholder="Enter Kva Main"
                value={presentData.kvaMain}
                onChange={(e) => handleChange("kvaMain", e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          <Col span={8}>
            <FloatingFormItem
              label="Present KW Main"
              value={presentData.kwMain}
              required
            >
              <Input
                placeholder="Enter KW Main"
                value={presentData.kwMain}
                onChange={(e) => handleChange("kwMain", e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          <Col span={8}>
            <FloatingFormItem
              label="Comments"
              value={presentData.comments}
              required
            >
              <Input.TextArea
                rows={3}
                placeholder="Enter Comments"
                value={presentData.comments}
                onChange={(e) => handleChange("comments", e.target.value)}
              />
            </FloatingFormItem>
          </Col>
        </Row>

        <Row justify="center" style={{ marginTop: 20 }}>
          <Button type="primary" className="mdms-export-buttons">
            Submit
          </Button>
        </Row>
      </div>
    </div>
  );
};

export default ManualReadingOnclick;
