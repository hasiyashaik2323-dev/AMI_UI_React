import React, { useState, useEffect } from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import { DatePicker, TreeSelect, Tabs } from "antd";
import dayjs from "dayjs";
import FloatingFormItem from "../../Others/FloatingFormItem";
import ConsumerAnalysisTab from "./ConsumerAnalysisTab";

const { TabPane } = Tabs;

const ConsumerAnalysis = () => {
  const [officeids, setOfficeids] = useState([]);
  const [activeTab, setActiveTab] = useState("Billing Status");
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [accessToken, setAccessToken] = useState("");
  const [date, setDate] = useState(dayjs());

  const [submitted, setSubmitted] = useState(false);
  const [submittedOffice, setSubmittedOffice] = useState(null);
  const [submittedDate, setSubmittedDate] = useState(null);

  const officeid =
    "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";
  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  const renameKeys = (data, keyMap) => {
    return data.map((item) => {
      const newItem = {
        [keyMap.title]: item.text,
        [keyMap.value]: item.id,
        [keyMap.code]: item.code,
      };
      if (item.inc) {
        newItem[keyMap.children] = renameKeys(item.inc, keyMap);
      }
      return newItem;
    });
  };

  const keyMap = {
    title: "title",
    children: "children",
    value: "value",
    code: "code",
  };

  useEffect(() => {
    const fetchTokenAndOffice = async () => {
      try {
        const tokenResponse = await fetch(tokenUrl, {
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

        if (!tokenResponse.ok) throw new Error("Failed to authenticate");
        const tokenData = await tokenResponse.json();
        setAccessToken(tokenData.access_token);

        const headers = { Authorization: `Bearer ${tokenData.access_token}` };
        const officeRes = await fetch(officeid, { headers });
        const officeData = await officeRes.json();

        const transformedOfficeData = renameKeys(
          [officeData.officetree],
          keyMap
        );
        setOfficeids(transformedOfficeData);
        setSelectedOffice(transformedOfficeData[0]?.value);
      } catch (err) {
        console.error("Error fetching office data:", err.message);
      } finally {
        setLoadingOffice(false);
      }
    };

    fetchTokenAndOffice();
  }, []);

  const handleSubmit = () => {
    setSubmitted(true);
    setSubmittedOffice(selectedOffice);
    setSubmittedDate(date.format("YYYYMM"));
    console.log(
      "Fetching Consumer Analysis for:",
      selectedOffice,
      date.format("YYYY-MM")
    );
  };

  const tabs = [
    "Billing Status",
    "Demand Violation",
    "High and Low Consumption",
    "Power Factor",
    "Abnormal Consumption",
  ];

  return (
    <Container fluid className="p-3">
      {/* Office, Month, Submit (Always Visible) */}
      <Row className="align-items-center mb-3">
        {/* Office */}
        <Col xs={12} lg={3} className="mb-2" style={{ maxWidth: "250px" }}>
          <FloatingFormItem
            label={
              <span>
                <span style={{ color: "red" }}>*</span> Office
              </span>
            }
            value={selectedOffice}
          >
            <TreeSelect
              style={{ width: "100%" }}
              value={selectedOffice}
              dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
              treeData={officeids}
              placeholder={loadingOffice ? "Loading..." : ""}
              treeDefaultExpandAll
              showSearch
              onChange={(value) => setSelectedOffice(value)}
            />
          </FloatingFormItem>
        </Col>

        {/* Month */}
        <Col xs={12} lg={3} className="mb-2" style={{ maxWidth: "250px" }}>
          <FloatingFormItem
            label={
              <span>
                <span style={{ color: "red" }}>*</span> Month
              </span>
            }
            value={date}
          >
            <DatePicker
              picker="month"
              format="MMM-YYYY"
              style={{ width: "100%", height: 40 }}
              value={date}
              onChange={setDate}
              disabledDate={(current) =>
                current && current > dayjs().endOf("month")
              }
            />
          </FloatingFormItem>
        </Col>

        {/* Submit */}
        <Col xs={12} lg={2} className="mb-2 d-flex">
          <Button
            variant="primary"
            className="w-100"
            style={{
              height: "40px",
              backgroundColor: "#3e5c76",
              borderColor: "#3e5c76",
            }}
            onClick={handleSubmit}
          >
            Submit
          </Button>
        </Col>
      </Row>

      {/* After Submit: Tabs + Graph + Table */}
      {submitted && submittedOffice && submittedDate && (
        <div className="card shadow-lg border-0 mt-3">
        <div className="card-body">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key)}
            type="card"
            className="my-tabs"
            >
            {tabs.map((tab, idx) => (
                <TabPane tab={tab} key={idx + 1}>
                <ConsumerAnalysisTab tabName={tab} office={submittedOffice} month={submittedDate}/>
                </TabPane>
            ))}
            </Tabs>
        </div>
      </div>
      )}
    </Container>
  );
};

export default ConsumerAnalysis;
