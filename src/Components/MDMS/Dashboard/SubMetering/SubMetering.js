import React, { useState } from "react";
import {
  Row,
  Col,
  DatePicker,
  Button,
  Spin,
  message,
  Table,
  Pagination,
  Select,
} from "antd";
import dayjs from "dayjs";
import OfficeComponent from "../../NetworkHeirarichy/OfficeComponent";
import FloatingFormItem from "../../Others/FloatingFormItem"; // ✅ use floating form

const { Option } = Select;

const tokenUrl = "/api/server6/MDMS-0.0.1/oauth/token";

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

const SubMetering = () => {
  const [office, setOffice] = useState("100-0");
  const [month, setMonth] = useState(dayjs());
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);

  // 📌 Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchData = async () => {
    try {
      setLoading(true);

      const token = await fetchToken();
      const formattedMonth = month.format("MMM-YYYY");

      const url = `/api/server5/MDMS-0.0.1/WS/getSubmetering?Month=${formattedMonth}&Office=${office}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch submetering data");

      const json = await res.json();
      if (json.status && json.data) {
        setReportData(json.data);
        setCurrentPage(1); // reset page when new data comes
      } else {
        message.warning("No data found for this selection");
        setReportData([]);
      }
    } catch (err) {
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Define columns for AntD Table
  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Office", dataIndex: "Office", key: "Office" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "DTR", dataIndex: "DTR", key: "DTR" },
    { title: "Feeder", dataIndex: "Feeder", key: "Feeder" },
    { title: "Consumer No.", dataIndex: "Consumer Number", key: "Consumer Number" },
    { title: "Consumer Name", dataIndex: "Consumer Name", key: "Consumer Name" },
    { title: "Meter No.", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Tariff", dataIndex: "Tarrif", key: "Tarrif" },
    { title: "Month", dataIndex: "Month", key: "Month" },
    { title: "Reading Date", dataIndex: "ReadingDate", key: "ReadingDate" },
    { title: "MainMeter kWh", dataIndex: "MainMeterkWh", key: "MainMeterkWh" },
    { title: "SubMeter kWh", dataIndex: "SubMeterkWh", key: "SubMeterkWh" },
    { title: "Variation kWh", dataIndex: "VariationkWh", key: "VariationkWh" },
    { title: "MainMeter kVAh", dataIndex: "MainMeterkVAh", key: "MainMeterkVAh" },
    { title: "SubMeter kVAh", dataIndex: "SubMeterkVAh", key: "SubMeterkVAh" },
    { title: "Variation kVAh", dataIndex: "VariationkVAh", key: "VariationkVAh" },
    { title: "Consumer Type", dataIndex: "Consumer Type", key: "Consumer Type" },
    { title: "Meter Type", dataIndex: "METERTYPE", key: "METERTYPE" },
    { title: "Contracted Load", dataIndex: "Contracted Load", key: "Contracted Load" },
    { title: "Zone", dataIndex: "Zone", key: "Zone" },
  ];

  // 📌 Pagination logic
  const totalEntries = reportData.length;
  const paginatedData = reportData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0px",
        }}
      >
        <div>{`Showing entries ${start} to ${end} of ${totalEntries}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pagination
            simple
            current={currentPage}
            pageSize={pageSize}
            total={totalEntries}
            onChange={(page) => setCurrentPage(page)}
          />
          <Select
            size="small"
            value={pageSize}
            onChange={(value) => {
              setPageSize(value);
              setCurrentPage(1);
            }}
            getPopupContainer={(triggerNode) => triggerNode.parentNode}
          >
            <Option value={10}>10 / page</Option>
            <Option value={20}>20 / page</Option>
            <Option value={30}>30 / page</Option>
            <Option value={50}>50 / page</Option>
          </Select>
        </div>
      </div>
    );
  };

  return (
    <div style={{ margin: "10px" }}>
      {/* Row with Office, Date (floating), and Submit spread equally */}
      <Row gutter={16} align="middle" style={{ marginBottom: 20 }}>
        <Col span={8}>
          <div style={{marginTop:'10px'}}>
            <OfficeComponent value={office} onChange={setOffice} />
          </div>
        </Col>
        <Col span={8}>
          <div style={{ marginTop: "5px" }}>
            <FloatingFormItem label="Month" value={month}>
              <DatePicker
                picker="month"
                format="MMM-YYYY"
                value={month}
                onChange={(date) => setMonth(date)}
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </div>
        </Col>
        <Col span={8}>
          <Button type="primary" onClick={fetchData} className="mdms-buttons">
            Submit
          </Button>
        </Col>
      </Row>

      {/* Data Table with Custom Pagination */}
      {loading ? (
        <Spin />
      ) : (
        <Table
          className="custom-table"
          columns={columns}
          dataSource={paginatedData}
          rowKey={(record, index) => record.SNo || record.AccountNumber || index}
          pagination={false}
          scroll={{ x: "max-content" }}
          bordered
          footer={renderFooter}
        />
      )}
    </div>
  );
};

export default SubMetering;
