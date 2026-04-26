import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Select,
  DatePicker,
  Button,
  Radio,
  message,
} from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import NetworkHeirarchy from "../NetworkHeirarichy/NetworkHeirarichy";
import FloatingFormItem from "../Others/FloatingFormItem";

const { Option } = Select;

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";
const billingGroupsUrl = "/api/server6/MDMS-0.0.1/WS/getBillingGroups";

// 🔑 Token fetch function
const fetchToken = async () => {
  const tokenRes = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "password",
      username: "Admin",
      password: "Admin@123",
      client_id: "fooClientId",
      client_secret: "secret",
    }),
  });

  const tokenData = await tokenRes.json();
  if (tokenData.access_token) return tokenData.access_token;
  throw new Error("Failed to generate token");
};

const MonthlyBillingReport = () => {
  const [frequency, setFrequency] = useState("feeder");
  const [billGroup, setBillGroup] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [billingGroups, setBillingGroups] = useState([]);

  const {
    officeid,
    substation,
    feeder,
    dtr,
    consumerNetwork,
    meterNumber,
    viewType,
  } = useSelector((state) => state.network);

  const getHierarchyParams = () => {
    if (meterNumber && viewType === "network")
      return { HirerachyType: "Network", Network: meterNumber };
    if (consumerNetwork && viewType === "network")
      return { HirerachyType: "Network", Network: consumerNetwork };
    if (dtr && viewType === "network")
      return { HirerachyType: "Network", Network: dtr };
    if (feeder && viewType === "network")
      return { HirerachyType: "Network", Network: feeder };
    if (substation && viewType === "network")
      return { HirerachyType: "Network", Network: substation };
    if (viewType === "network")
      return { HirerachyType: "Network", Network: "ALL" };
    return { HirerachyType: "Office", Network: "ALL" };
  };

  useEffect(() => {
    const fetchBillingGroups = async () => {
      try {
        setLoading(true);
        const token = await fetchToken();

        const res = await fetch(billingGroupsUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (data.status && Array.isArray(data.data)) {
          setBillingGroups(data.data);
        } else {
          message.error("Failed to load billing groups");
        }
      } catch (err) {
        console.error(err);
        message.error("Error fetching billing groups");
      } finally {
        setLoading(false);
      }
    };

    fetchBillingGroups();
  }, []);

  const handleSubmit = () => {
    if (!billGroup || !fromDate || !toDate) {
      message.warning("Please select all fields");
      return;
    }
    message.success(
      `Submitted: ${billGroup}, From ${dayjs(fromDate).format(
        "DD-MMM-YYYY"
      )} To ${dayjs(toDate).format("DD-MMM-YYYY")}`
    );
  };

  return (
    <div style={{ padding: "16px" }}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <NetworkHeirarchy />
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24} style={{ display: "flex", justifyContent: "center" }}>
          <Radio.Group
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
          >
            <Radio value="feeder">Feeder</Radio>
            <Radio value="dtr">DTR</Radio>
            <Radio value="consumer">Consumer</Radio>
          </Radio.Group>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {/* Bill Group */}
        <Col span={6}>
          <FloatingFormItem label="Bill Group" required value={billGroup}>
            <Select
              value={billGroup}
              onChange={(value) => setBillGroup(value)}
              placeholder="Select Bill Group"
              style={{ width: "100%" }}
              loading={loading}
              allowClear
            >
              {billingGroups.map((item, index) => (
                <Option key={index} value={item.BillingGroups}>
                  {item.BillingGroups}
                </Option>
              ))}
            </Select>
          </FloatingFormItem>
        </Col>

        {/* From Date */}
        <Col span={6}>
          <FloatingFormItem label="From Date" required value={fromDate}>
            <DatePicker
              value={fromDate}
              onChange={(value) => setFromDate(value)}
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
            />
          </FloatingFormItem>
        </Col>

        {/* To Date */}
        <Col span={6}>
          <FloatingFormItem label="To Date" required value={toDate}>
            <DatePicker
              value={toDate}
              onChange={(value) => setToDate(value)}
              format="DD-MMM-YYYY"
              style={{ width: "100%" }}
            />
          </FloatingFormItem>
        </Col>

        <Col span={6}>
          <Button
            type="primary"
            onClick={handleSubmit}
            loading={loading}
            className="mdms-export-buttons"
          >
            Submit
          </Button>
        </Col>
      </Row>
    </div>
  );
};

export default MonthlyBillingReport;
