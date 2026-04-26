import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  DatePicker,
  Input,
  Button,
  Table,
  message,
  Spin,
} from "antd";
import dayjs from "dayjs";
import OfficeComponent from "../NetworkHeirarichy/OfficeComponent";
import FloatingFormItem from "../Others/FloatingFormItem";

// 🔽 import the utility functions
import {
  exportToExcel,
  exportToCSV,
  exportToPDF,
} from "../ExportUtils/exportUtils";

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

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

const EnergyComparisionReport = () => {
  const [date, setDate] = useState(null);
  const [office, setOffice] = useState(null);
  const [threshold, setThreshold] = useState(10);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);

  useEffect(() => {
    console.log(office);
  }, [office]);

  const formatDate = (dateObj) =>
    dateObj ? dayjs(dateObj).format("DD-MMM-YYYY") : null;

  const handleSubmit = async () => {
    if (!date || !office) {
      message.error("Please select both Date and Office!");
      return;
    }
    setLoading(true);
    try {
      const token = await fetchToken();
      const apiUrl = `/api/server6/MDMS-0.0.1/WS/NetMetering/getExportEnergyComparisonReport?Date=${formatDate(
        date
      )}&Office=${office}&Threshold=${threshold}`;

      const res = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (data.status && data.data) {
        setTableData(data.data);
      } else {
        message.warning("No data found!");
        setTableData([]);
      }
    } catch (error) {
      message.error("API Call Failed!");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Circle", dataIndex: "Circle", key: "Circle" },
    { title: "Division", dataIndex: "Division", key: "Division" },
    { title: "Sub Division", dataIndex: "Sub Division", key: "Sub Division" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "Feeder Code", dataIndex: "Feeder Code", key: "Feeder Code" },
    { title: "DTR", dataIndex: "DTR", key: "DTR" },
    { title: "DTR Code", dataIndex: "DTR Code", key: "DTR Code" },
    { title: "Consumer Number", dataIndex: "Consumer Number", key: "Consumer Number" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load" },
    { title: "Date", dataIndex: "Date", key: "Date" },
    { title: "KWH IMP", dataIndex: "KWH IMP", key: "KWH IMP" },
    { title: "KWH EXP", dataIndex: "KWH EXP", key: "KWH EXP" },
    { title: "Threshold", dataIndex: "Threshold", key: "Threshold" },
  ];

  return (
    <div>
      <div style={{ margin: "5px" }}>
        <Row gutter={[16, 16]}>
          {/* Office without FloatingFormItem */}
          <Col span={6}>
          <div style={{marginTop:'10px'}}>
            <OfficeComponent onOfficeChange={(val) => setOffice(val)} />
          </div>
          </Col>

          {/* Date with floating label */}
          <Col span={6}>
            <div style={{ marginTop: "10px" }}>
              <FloatingFormItem label="Date" value={date}>
                <DatePicker
                  format="DD-MMM-YYYY"
                  placeholder=""
                  onChange={(val) => setDate(val)}
                  style={{ width: "100%" }}
                />
              </FloatingFormItem>
            </div>
          </Col>

          {/* Threshold with floating label */}
          <Col span={6}>
            <div style={{ marginTop: "10px" }}>
              <FloatingFormItem label="Threshold" value={threshold}>
                <Input
                  min={0}
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  style={{ width: "100%" }}
                />
              </FloatingFormItem>
            </div>
          </Col>

          {/* Submit button */}
          <Col span={6}>
            <div style={{ marginTop: "6px" }}>
              <Button
                type="primary"
                onClick={handleSubmit}
                className="mdms-buttons"
              >
                Submit
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      {/* Export Buttons */}
      {tableData.length > 0 && (
        <div style={{ margin: "10px 5px" }}>
          <Button
            onClick={() => exportToExcel(tableData, "EnergyComparison.xlsx")}
            className="mdms-buttons"
          >
            Excel
          </Button>
          <Button
            onClick={() => exportToCSV(tableData, "EnergyComparison.csv")}
            className="mdms-buttons"
            style={{ marginLeft: "8px" }}
          >
            CSV
          </Button>
          <Button
            onClick={() => exportToPDF(tableData, "EnergyComparison.pdf")}
            className="mdms-buttons"
            style={{ marginLeft: "8px" }}
          >
            PDF
          </Button>
        </div>
      )}

      {loading ? (
        <Spin size="large" />
      ) : (
        <div style={{ margin: "5px" }}>
          <Table
            rowKey="SNo"
            columns={columns}
            className="custom-tables"
            dataSource={tableData}
            bordered
            pagination={false}
            scroll={{ x: "max-content" }}
          />
        </div>
      )}
    </div>
  );
};

export default EnergyComparisionReport;
