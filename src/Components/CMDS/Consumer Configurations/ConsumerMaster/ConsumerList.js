import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button as AntButton, Popconfirm, Select } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";
import FloatingFormItem from "../../CmdsModuleDashboard/SelectBoxCSS";

const ConsumerMasterList = ({ onConsumerId, onNewTab }) => {
  const [consumerData, setConsumerData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // filters
  const [consumerType, setConsumerType] = useState("");
  const [searchCriteria, setSearchCriteria] = useState("");
  const [searchValue, setSearchValue] = useState("");

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const userId = "pratyusha";
  const loginId = "pratyusha";
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    {
      title: "Consumer Number",
      dataIndex: "ConsumerNumber",
      key: "ConsumerNumber",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onConsumerId(record)}
        >
          {text}
        </span>
      ),
    },
    { title: "Consumer Name", dataIndex: "ConsumerName", key: "ConsumerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Category", dataIndex: "CategoryName", key: "CategoryName" },
    {
      title: "Delete",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteConsumer(record.id)}
        >
          <TrashFill color="red" size={20} style={{ cursor: "pointer" }} />
        </Popconfirm>
      ),
    },
  ];

  const fetchAccessToken = useCallback(async () => {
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
    return tokenData.access_token;
  }, []);

  const deleteConsumer = async (id) => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/deleteConsumerMaster/${id}/${userId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to delete");
      const updated = filteredData.filter((item) => item.id !== id);
      setFilteredData(updated);
      alert("Deleted successfully");
      fetchData();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete record.");
    }
  };

  const getBaseUrl = () => {
    let consumerName = "",
      consumerNumber = "",
      meterNo = "";

    if (searchCriteria === "Consumer Number") consumerNumber = searchValue;
    if (searchCriteria === "Name") consumerName = searchValue;
    if (searchCriteria === "Meter Number") meterNo = searchValue;

    return `/api/server2/AMI-0.0.1/MC/callForServerpaginationForConsumerMaster?consumerName=${consumerName}&consumerNumber=${consumerNumber}&consumerType=${consumerType}&draw=1&length=${pageSize}&loginId=${loginId}&meterNo=${meterNo}&start=${
      (currentPage - 1) * pageSize
    }`;
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = await fetchAccessToken();
      const response = await fetch(getBaseUrl(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Fetch failed");
      const result = await response.json();
      setConsumerData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [consumerType, searchCriteria, searchValue, currentPage, pageSize]);

  const fetchAllData = async () => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        getBaseUrl()
          .replace(`length=${pageSize}`, "length=max")
          .replace(/start=\d+/, "start=0"),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error("Failed to fetch all data for export");
      const json = await res.json();
      return json.data || [];
    } catch (err) {
      console.error("Export fetch error:", err);
      return [];
    }
  };

  const exportExcel = async () => {
    const allData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Consumer Master");
    worksheet.addRow([
      "Consumer Number",
      "Consumer Name",
      "Meter Number",
      "Category",
    ]).font = { bold: true };

    allData.forEach((row) => {
      worksheet.addRow([
        row.ConsumerNumber,
        row.ConsumerName,
        row.MeterNumber,
        row.CategoryName,
      ]);
    });
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "ConsumerMaster.xlsx"
    );
  };

  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csvContent = [
      "Consumer Number,Consumer Name,Meter Number,Category",
      ...allData.map((row) =>
        [row.ConsumerNumber, row.ConsumerName, row.MeterNumber, row.CategoryName].join(",")
      ),
    ].join("\n");
    saveAs(
      new Blob([csvContent], { type: "text/csv;charset=utf-8;" }),
      "ConsumerMaster.csv"
    );
  };

  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Consumer Master", 14, 10);
    doc.autoTable({
      head: [["Consumer Number", "Consumer Name", "Meter Number", "Category"]],
      body: allData.map((row) => [
        row.ConsumerNumber,
        row.ConsumerName,
        row.MeterNumber,
        row.CategoryName,
      ]),
    });
    doc.save("ConsumerMaster.pdf");
  };

  // 📌 Effects
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!globalSearch) {
      setFilteredData(consumerData);
    } else {
      const keyword = globalSearch.toLowerCase();
      setFilteredData(
        consumerData.filter((item) =>
          Object.values(item).some((val) =>
            String(val).toLowerCase().includes(keyword)
          )
        )
      );
    }
  }, [globalSearch, consumerData]);

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
        <Col md={3}>
          <FloatingFormItem label="Consumer Type" value={consumerType}>
            <Select
              allowClear
              value={consumerType}
              onChange={(value) => setConsumerType(value)}
              style={{ width: "100%" }}
            >
              <Select.Option value="">All</Select.Option>
              <Select.Option value="SubMeter">SubMeter</Select.Option>
              <Select.Option value="RE">RE</Select.Option>
              <Select.Option value="PRE">PRE</Select.Option>
              <Select.Option value="POST">POST</Select.Option>
            </Select>
          </FloatingFormItem>
        </Col>

        <Col md={3}>
          <FloatingFormItem label="Search Criteria" value={searchCriteria}>
            <Select
              allowClear
              value={searchCriteria}
              style={{ width: "100%" }}
              onChange={(value) => {
                setSearchCriteria(value);
                setSearchValue("");
              }}
              options={[
                { value: "Consumer Number", label: "Consumer Number" },
                { value: "Name", label: "Name" },
                { value: "Meter Number", label: "Meter Number" },
              ]}
            />
          </FloatingFormItem>
        </Col>

          <Col md={3}>
            {searchCriteria && (
              <>
                <Form.Label className="fw-bold">{searchCriteria}</Form.Label>
                <Input
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder={`Enter ${searchCriteria}`}
                />
              </>
            )}
          </Col>
        </Row>
        <Row>
          <Col md={2}>
            <AntButton
              size="sm"
              className="submit-button"
              onClick={() => {
                setCurrentPage(1); // reset to first page
                fetchData();
              }}
            >
              Submit
            </AntButton>
          </Col>
        </Row>
      </Form>

      {/* Toolbar */}
      <div className="custom-flex-container">
        <div className="custom-flex-center">
          <AntButton size="sm" className="export-excel-button" onClick={exportExcel}>
            Excel
          </AntButton>
          <AntButton size="sm" className="export-csv-button" onClick={exportCSV}>
            CSV
          </AntButton>
          <AntButton size="sm" className="export-pdf-button" onClick={exportPDF}>
            PDF
          </AntButton>
          <Input
            className="custom-search-input"
            placeholder="Search..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </div>
        <AntButton size="sm" className="new-button" onClick={onNewTab}>
          New
        </AntButton>
      </div>

      {/* Table */}
      <div className="cmds-tables">
        <Table
          bordered
          size="small"
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          className="custom-header-table"
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: recordsTotal,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "30"],
            showTotal: (total, range) =>
              `Showing Entities ${range[0]} to ${range[1]} of ${total}`,
            onChange: (page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            },
          }}
        />
      </div>
    </div>
  );
};

export default ConsumerMasterList;
