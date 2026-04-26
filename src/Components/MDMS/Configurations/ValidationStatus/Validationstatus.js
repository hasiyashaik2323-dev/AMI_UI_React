import React, { useState, useEffect } from "react";
import './ValidationStatus.css';
import { TreeSelect, Row, Col, DatePicker, Select, Tabs, Button } from 'antd';
import FloatingFormItem from '../../Others/FloatingFormItem';
import ValidationstatusBar from "./ValidationstatusBar";
import ValidationStatusPieChart from "./ValidationStatusPieChart";
import dayjs from 'dayjs';

const { TabPane } = Tabs;
const { Option } = Select;

const ValidationStatus = () => {
  const [activeTab, setActiveTab] = useState("current");
  const [formSubmitted, setFormSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    dataType: undefined,
  });

  const [officeids, setOfficeids] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [dataTypes, setDataTypes] = useState([]);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
  const officeidAPI = "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";
  const dataTypeAPI = "/api/server5/MDMS-0.0.1/WS/getDataTypes";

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
    title: 'title',
    children: 'children',
    value: 'value',
    code: 'code',
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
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

        if (!tokenRes.ok) throw new Error("Token request failed");
        const tokenData = await tokenRes.json();
        const token = tokenData.access_token;
        setAccessToken(token);

        const officeRes = await fetch(officeidAPI, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const officeJson = await officeRes.json();
        const transformed = renameKeys([officeJson.officetree], keyMap);
        setOfficeids(transformed);
        setSelectedOffice(transformed[0]?.value);

        const dataTypeRes = await fetch(dataTypeAPI, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const dataTypeJson = await dataTypeRes.json();
        const typesArray = dataTypeJson?.data || [];
        setDataTypes(typesArray);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = () => {
    setFormSubmitted(true);
  };

  return (
    <div className="container">
      <div className="form-box">
        <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 20 }}>
          <Col xs={24} sm={12} md={5}>
            <FloatingFormItem label="Office" value={selectedOffice}>
              <TreeSelect
                style={{ width: '100%' }}
                value={selectedOffice}
                dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                treeData={officeids}
                placeholder="Select Office"
                treeDefaultExpandAll
                showSearch
                onChange={(value) => setSelectedOffice(value)}
              />
            </FloatingFormItem>
          </Col>

          {activeTab === 'history' && (
            <>
              <Col xs={24} sm={12} md={5}>
                <FloatingFormItem label="From Date" value={fromDate}>
                  <DatePicker
                    value={fromDate}
                    onChange={(date) => setFromDate(date)}
                    format="YYYY-MM-DD"
                    style={{ width: '100%' }}
                  />
                </FloatingFormItem>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <FloatingFormItem label="To Date" value={toDate}>
                  <DatePicker
                    value={toDate}
                    onChange={(date) => setToDate(date)}
                    format="YYYY-MM-DD"
                    style={{ width: '100%' }}
                  />
                </FloatingFormItem>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <FloatingFormItem label="Data Types" value={formData.dataType}>
                  <Select
                    showSearch
                    placeholder="Select"
                    style={{ width: '100%' }}
                    value={formData.dataType}
                    onChange={(value) =>
                      setFormData((prev) => ({ ...prev, dataType: value }))
                    }
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                      option.children.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {dataTypes.map((typeObj) => (
                      <Option key={typeObj.DataType} value={typeObj.DataType}>
                        {typeObj.DataType}
                      </Option>
                    ))}
                  </Select>
                </FloatingFormItem>
              </Col>
            </>
          )}

          <Col xs={24} sm={12} md={4}>
            <Button
              type="primary"
              className="mdms-buttons"
              onClick={handleSubmit}
            >
              Submit
            </Button>
          </Col>
        </Row>

        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key);
            setFormSubmitted(false);
          }}
          type="card"
          tabBarGutter={10}
          className="my-tabs"
        >
          <TabPane tab="Current" key="current" />
          <TabPane tab="History" key="history" />
        </Tabs>
      </div>

      {/* Content Below Tabs */}
      {activeTab === 'current' && formSubmitted && (
        <ValidationStatusPieChart
          selectedOffice={selectedOffice}
          accessToken={accessToken}
        />
      )}

      {activeTab === 'history' && formSubmitted && (
        <ValidationstatusBar
          selectedOffice={selectedOffice}
          accessToken={accessToken}
          fromDate={fromDate ? dayjs(fromDate).format("YYYY-MM-DD") : ""}
          toDate={toDate ? dayjs(toDate).format("YYYY-MM-DD") : ""}
          dataType={formData.dataType}
        />
      )}
    </div>
  );
};

export default ValidationStatus;
