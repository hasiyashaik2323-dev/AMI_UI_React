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
  

const FieldDeviceList = ({ onDeviceId, onNewTab }) => {
  const [deviceData, setDeviceData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // filters
  const [selectedProtocol, setSelectedProtocol] = useState("");
  const [selectedInterface, setSelectedInterface] = useState("");
  const [searchCriteria, setSearchCriteria] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [protocolOptions, setProtocolOptions] = useState([]);
  const [interfaceOptions, setInterfaceOptions] = useState([]);

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const userId = "pratyusha";
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    {
      title: "Field Device Id",
      dataIndex: "FIELD_DEVICE_ID",
      key: "FIELD_DEVICE_ID",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onDeviceId(record)}
        >
          {text}
        </span>
      ),
    },
    { title: "IMEI Number", dataIndex: "IMEI_NUMBER", key: "IMEI_NUMBER" },
    { title: "SIM No", dataIndex: "SIM_NO", key: "SIM_NO" },
    { title: "Protocol Name", dataIndex: "PROTOCOL_NAME", key: "PROTOCOL_NAME" },
    {
      title: "Field Device Type",
      dataIndex: "FIELD_DEVICE_TYPE",
      key: "FIELD_DEVICE_TYPE",
    },
    { title: "Meter Interface", dataIndex: "METER_PROTOCOL", key: "METER_PROTOCOL" },
    {
      title: "Delete",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteDevice(record.ID)}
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

  const deleteDevice = async (id) => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/deleteFieldDeviceM?id=${id}&userId=${userId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to delete");
      const updated = filteredData.filter((item) => item.ID !== id);
      setFilteredData(updated);
      alert("Deleted successfully");
      fetchData();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete record.");
    }
  };

  const getBaseUrl = () => {
    let fielddeviceId = "",
      imeiNo = "",
      simNo = "";

    if (searchCriteria === "Field Device Number") fielddeviceId = searchValue;
    if (searchCriteria === "IMEI Number") imeiNo = searchValue;
    if (searchCriteria === "SIM Number") simNo = searchValue;

    return `/api/server2/AMI-0.0.1/MC/callForServerpaginationForFieldDeviceMaster?draw=1&fielddeviceId=${fielddeviceId}&imeiNo=${imeiNo}&length=${pageSize}&mtrInterface=${selectedInterface}&protocol=${selectedProtocol}&simNo=${simNo}&start=${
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
      setDeviceData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedProtocol, selectedInterface, searchCriteria, searchValue, currentPage, pageSize]);

  const fetchDropdowns = async () => {
    try {
      const token = await fetchAccessToken();
      const [protocolRes, interfaceRes] = await Promise.all([
        fetch("/api/server2/AMI-0.0.1/MC/getAllProtocolDetails", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/server2/AMI-0.0.1/MC/getAllMeterInterfacedetails", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const protocolData = await protocolRes.json();
      const interfaceData = await interfaceRes.json();
      setProtocolOptions(protocolData.data.map((item) => item.protocolName));
      setInterfaceOptions(interfaceData.data.map((item) => item.protocolName));
    } catch (err) {
      console.error("Dropdown fetch error:", err);
    }
  };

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
    const worksheet = workbook.addWorksheet("Field Devices");
    worksheet.addRow([
      "Field Device ID",
      "IMEI No",
      "SIM No",
      "Protocol Name",
      "Field Device Type",
      "Meter Protocol",
    ]).font = { bold: true };

    allData.forEach((row) => {
      worksheet.addRow([
        row.FIELD_DEVICE_ID,
        row.IMEI_NUMBER,
        row.SIM_NO,
        row.PROTOCOL_NAME,
        row.FIELD_DEVICE_TYPE,
        row.METER_PROTOCOL,
      ]);
    });
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "FieldDevices.xlsx"
    );
  };

  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csvContent = [
      "Field Device ID,IMEI No,SIM No,Protocol Name,Field Device Type,Meter Protocol",
      ...allData.map((row) =>
        [
          row.FIELD_DEVICE_ID,
          row.IMEI_NUMBER,
          row.SIM_NO,
          row.PROTOCOL_NAME,
          row.FIELD_DEVICE_TYPE,
          row.METER_PROTOCOL,
        ].join(",")
      ),
    ].join("\n");
    saveAs(
      new Blob([csvContent], { type: "text/csv;charset=utf-8;" }),
      "FieldDevices.csv"
    );
  };

  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Field Devices", 14, 10);
    doc.autoTable({
      head: [
        [
          "Field Device ID",
          "IMEI No",
          "SIM No",
          "Protocol Name",
          "Field Device Type",
          "Meter Protocol",
        ],
      ],
      body: allData.map((row) => [
        row.FIELD_DEVICE_ID,
        row.IMEI_NUMBER,
        row.SIM_NO,
        row.PROTOCOL_NAME,
        row.FIELD_DEVICE_TYPE,
        row.METER_PROTOCOL,
      ]),
    });
    doc.save("FieldDevices.pdf");
  };

  // 📌 Effects
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchDropdowns();
  }, []);

  useEffect(() => {
    if (!globalSearch) {
      setFilteredData(deviceData);
    } else {
      const keyword = globalSearch.toLowerCase();
      setFilteredData(
        deviceData.filter((item) =>
          Object.values(item).some((val) =>
            String(val).toLowerCase().includes(keyword)
          )
        )
      );
    }
  }, [globalSearch, deviceData]);

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
         <Col md={3}>
  <FloatingFormItem label="Meter Protocol" value={selectedProtocol}>
    <Select
      value={selectedProtocol || undefined}
      onChange={(value) => setSelectedProtocol(value)}
      style={{ width: "100%" }}
      placeholder="All"
    >
      <Select.Option value="">All</Select.Option>
      {protocolOptions.map((p, i) => (
        <Select.Option key={i} value={p}>
          {p}
        </Select.Option>
      ))}
    </Select>
  </FloatingFormItem>
</Col>
<Col md={3}>
  <FloatingFormItem label="Meter Interface" value={selectedInterface}>
    <Select
      value={selectedInterface || undefined}
      onChange={(value) => setSelectedInterface(value)}
      style={{ width: "100%" }}
      placeholder="All"
    >
      <Select.Option value="">All</Select.Option>
      {interfaceOptions.map((i, idx) => (
        <Select.Option key={idx} value={i}>
          {i}
        </Select.Option>
      ))}
    </Select>
  </FloatingFormItem>
</Col>

          <Col md={3}>
  <FloatingFormItem label="Search Criteria" value={searchCriteria}>
    <Select
      allowClear
      value={searchCriteria || undefined}
      style={{ width: "100%" }}
      onChange={(value) => {
        setSearchCriteria(value);
        setSearchValue("");
      }}
      options={[
        { value: "SIM Number", label: "SIM Number" },
        { value: "Field Device Number", label: "Field Device Number" },
        { value: "IMEI Number", label: "IMEI Number" },
      ]}
      placeholder="Select Criteria"
    />
  </FloatingFormItem>
</Col>

          <Col md={3}>
  {searchCriteria && (
    <FloatingFormItem label={searchCriteria} value={searchValue}>
      <Input
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        placeholder={`Enter ${searchCriteria}`}
      />
    </FloatingFormItem>
  )}
</Col>

        </Row>
        <Row>
          <Col md={2}>
            <AntButton
              size="sm"
              className="submit-button"
              onClick={() => {
                setCurrentPage(1); // reset pagination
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
          rowKey="ID"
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

export default FieldDeviceList;
 