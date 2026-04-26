import React, { useState, useMemo, useEffect } from "react";
import {
  Row,
  Col,
  Select,
  Radio,
  DatePicker,
  Table,
  Spin,
  message,
  Modal,
  Pagination,
} from "antd";
import OfficeComponent from "../NetworkHeirarichy/OfficeComponent";
import FloatingFormItem from "../Others/FloatingFormItem";
import dayjs from "dayjs";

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

const AreawiseAggregation = () => {
  const [frequency, setFrequency] = useState("monthly");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedBillGroup, setSelectedBillGroup] = useState("ALL");
  const [selectedDate, setSelectedDate] = useState(null);
  const [officeId, setOfficeId] = useState("100-0");

  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [modalData, setModalData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  // Pagination states for main table
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Pagination states for modal table
  const [modalCurrentPage, setModalCurrentPage] = useState(1);
  const [modalPageSize, setModalPageSize] = useState(10);

  const CategoryNames = [
    { label: "ALL", value: "ALL" },
    { label: "HV2", value: "HV2" },
    { label: "LMV-1", value: "LMV-1" },
    { label: "LMV-2", value: "LMV-2" },
    { label: "Industrial", value: "Industrial" },
    { label: "SPM TEST", value: "SPM TEST" },
    { label: "LMV-6", value: "LMV-6" },
    { label: "Private Tube Wells", value: "Private Tube Wells" },
    { label: "HT-2", value: "HT-2" },
    { label: "LMV-7", value: "LMV-7" },
    { label: "LT5", value: "LT5" },
    { label: "HV1", value: "HV1" },
    { label: "LT2", value: "LT2" },
    { label: "LMV-3", value: "LMV-3" },
    { label: "HV3", value: "HV3" },
    { label: "TESTSUBPARENT", value: "TESTSUBPARENT" },
    { label: "LMV-4", value: "LMV-4" },
    { label: "LMV-9", value: "LMV-9" },
    { label: "commercial", value: "commercial" },
    { label: "Residential", value: "Residential" },
  ];

  const Bill_Group = [
    { label: "ALL", value: "ALL" },
    { label: "GroupId", value: "GroupId" },
    { label: "NCCGroup", value: "NCCGroup" },
    { label: "NewGroupCode", value: "NewGroupCode" },
    { label: "TEST", value: "TEST" },
  ];

  // 🔑 Build API URL dynamically
  const apiUrl = useMemo(() => {
    if (!selectedDate) return null;

    let fromDate, toDate;

    if (frequency === "daily") {
      fromDate = dayjs(selectedDate).format("YYYYMMDD");
      toDate = dayjs(selectedDate).format("YYYYMMDD");
    } else {
      fromDate = dayjs(selectedDate).startOf("month").format("YYYYMMDD");
      toDate = dayjs(selectedDate).endOf("month").format("YYYYMMDD");
    }

    return `/api/server5/MDMS-0.0.1/WS/CategorywiseReport/getAreawiseAggregationDailyReportDetails?BillGroup=${selectedBillGroup}&CategoryName=${selectedCategory}&FromDate=${fromDate}&OfficeId=${officeId}&ToDate=${toDate}&draw=2&length=100&start=0`;
  }, [frequency, selectedCategory, selectedBillGroup, selectedDate, officeId]);

  // 📡 Fetch Main Table Data
  useEffect(() => {
    const fetchData = async () => {
      if (!apiUrl) return;
      try {
        setLoading(true);

        const token = await fetchToken();

        const res = await fetch(apiUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const json = await res.json();
        if (json.status && json.data) {
          setTableData(json.data);
        } else {
          setTableData([]);
          message.warning("No data available");
        }
      } catch (error) {
        console.error(error);
        message.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [apiUrl]);

  // 📡 OnClick Count → Fetch Detail Data
  const handleCountClick = async (record) => {
    try {
      setLoading(true);
      const token = await fetchToken();

      const fromDate =
        frequency === "daily"
          ? dayjs(selectedDate).format("YYYYMMDD")
          : dayjs(selectedDate).startOf("month").format("YYYYMMDD");

      const toDate =
        frequency === "daily"
          ? dayjs(selectedDate).format("YYYYMMDD")
          : dayjs(selectedDate).endOf("month").format("YYYYMMDD");

      const detailUrl = `/api/server5/MDMS-0.0.1/WS/CategorywiseReport/getAreawiseAggregationOnclickReport?BillGroup=${
        record.BillGroup
      }&Category=${record.CategoryType}&DTR=${encodeURIComponent(
        record.DTRName
      )}&Feeder=${encodeURIComponent(
        record.FeederName
      )}&FromDate=${fromDate}&Office=${record.OfficeName}&OfficeId=${officeId}&ToDate=${toDate}&draw=2&length=10&start=0`;

      const res = await fetch(detailUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (json.status && json.data) {
        setModalData(json.data);
        setModalVisible(true);
        setModalCurrentPage(1); // reset pagination when opening modal
      } else {
        message.warning("No detailed data available");
      }
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch detailed data");
    } finally {
      setLoading(false);
    }
  };

  // 📋 Table Columns
  const columns = [
    { title: "S.No", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "SS Name", dataIndex: "SSName", key: "SSName" },
    { title: "Bill Group", dataIndex: "BillGroup", key: "BillGroup" },
    { title: "Category", dataIndex: "CategoryType", key: "CategoryType" },
    { title: "KWH IMP", dataIndex: "KWH IMP", key: "KWH IMP" },
    { title: "KWH EXP", dataIndex: "KWH EXP", key: "KWH EXP" },
    { title: "KVAH IMP", dataIndex: "KVAH IMP", key: "KVAH IMP" },
    { title: "KVAH EXP", dataIndex: "KVAH EXP", key: "KVAH EXP" },
    {
      title: "Count",
      dataIndex: "Count",
      key: "Count",
      render: (text, record) => (
        <a onClick={() => handleCountClick(record)}>{text}</a>
      ),
    },
  ];

  // 🔢 Pagination helpers (Main Table)
  const totalEntries = tableData.length;
  const paginatedData = tableData.slice(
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
          padding: "8px 16px",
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

  // 🔢 Pagination helpers (Modal Table)
  const modalTotalEntries = modalData.length;
  const modalPaginatedData = modalData.slice(
    (modalCurrentPage - 1) * modalPageSize,
    modalCurrentPage * modalPageSize
  );
  const renderModalFooter = () => {
    const start =
      modalTotalEntries === 0 ? 0 : (modalCurrentPage - 1) * modalPageSize + 1;
    const end = Math.min(modalCurrentPage * modalPageSize, modalTotalEntries);
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0px",
        }}
      >
        <div>{`Showing entries ${start} to ${end} of ${modalTotalEntries}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pagination
            simple
            current={modalCurrentPage}
            pageSize={modalPageSize}
            total={modalTotalEntries}
            onChange={(page) => setModalCurrentPage(page)}
          />
          <Select
            size="small"
            value={modalPageSize}
            onChange={(value) => {
              setModalPageSize(value);
              setModalCurrentPage(1);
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
    <div style={{ margin: "5px" }}>
      {/* First Row */}
      <Row gutter={16} align="middle">
        {/* Office Component */}
        <Col span={6}>
          <div style={{ marginTop: "10px" }}>
            <OfficeComponent onChange={setOfficeId} />
          </div>
        </Col>

        {/* Category Dropdown */}
        <Col span={6}>
          <div style={{ marginTop: "10px" }}>
            <FloatingFormItem label="Customer Category" required value={selectedCategory}>
              <Select
                placeholder="Select Category"
                style={{ width: "100%" }}
                allowClear
                value={selectedCategory}
                onChange={(val) => setSelectedCategory(val)}
              >
                {CategoryNames.map((cat) => (
                  <Option key={cat.value} value={cat.value}>
                    {cat.label}
                  </Option>
                ))}
              </Select>
            </FloatingFormItem>
          </div>
        </Col>

        {/* Bill Group Dropdown */}
        <Col span={6}>
          <div style={{ marginTop: "10px" }}>
            <FloatingFormItem label="Billing Group" required value={selectedBillGroup}>
              <Select
                placeholder="Select Bill Group"
                style={{ width: "100%" }}
                allowClear
                value={selectedBillGroup}
                onChange={(val) => setSelectedBillGroup(val)}
              >
                {Bill_Group.map((grp) => (
                  <Option key={grp.value} value={grp.value}>
                    {grp.label}
                  </Option>
                ))}
              </Select>
            </FloatingFormItem>
          </div>
        </Col>

        {/* Round Radio Buttons */}
        <Col span={6}>
          <Radio.Group
            value={frequency}
            onChange={(e) => {
              setFrequency(e.target.value);
              setSelectedDate(null);
            }}
          >
            <Radio value="monthly">Monthly</Radio>
            <Radio value="daily">Daily</Radio>
          </Radio.Group>
        </Col>
      </Row>

      {/* Second Row - Date Picker */}
      <Row gutter={16} style={{ marginTop: "20px" }} align="middle">
        <Col span={6}>
          <FloatingFormItem
            label={frequency === "daily" ? "Select Date" : "Select Month"}
            required
            value={selectedDate}
          >
            {frequency === "daily" ? (
              <DatePicker
                style={{ width: "100%" }}
                format="DD-MMM-YYYY"
                value={selectedDate}
                onChange={(val) => setSelectedDate(val)}
              />
            ) : (
              <DatePicker
                style={{ width: "100%" }}
                picker="month"
                format="MMM-YYYY"
                value={selectedDate}
                onChange={(val) => setSelectedDate(val)}
              />
            )}
          </FloatingFormItem>
        </Col>
      </Row>

      {/* Main Table */}
      <Row style={{ marginTop: "20px" }}>
        <Col span={24}>
          <div style={{ margin: "5px" }}>
            <Spin spinning={loading}>
              <Table
                className="custom-table"
                columns={columns}
                dataSource={paginatedData}
                rowKey={(record, index) =>
                  record.SNo || record.AccountNumber || index
                }
                pagination={false}
                scroll={{ x: "max-content" }}
                bordered
                loading={loading}
                footer={renderFooter}
              />
            </Spin>
          </div>
        </Col>
      </Row>

      {/* Modal with Pagination */}
      <Modal
        title="Area Wise Aggregation Report"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={1200}
        bodyStyle={{
          height: "350px",
          overflowY: "auto",
        }}
      >
        <Table
          className="custom-table"
          columns={Object.keys(modalData[0] || {}).map((key) => ({
            title: key,
            dataIndex: key,
            key,
          }))}
          dataSource={modalPaginatedData}
          rowKey={(record, index) =>
            record.SNo || record.AccountNumber || index
          }
          pagination={false}
          scroll={{ x: "max-content" }}
          bordered
          footer={renderModalFooter}
        />
      </Modal>
    </div>
  );
};

export default AreawiseAggregation;
