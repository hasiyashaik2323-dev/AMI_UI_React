import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button as AntButton } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../CMDS/CMDS.css";
import FloatingFormItem from "../CmdsModuleDashboard/SelectBoxCSS";


const AssetManagementList = () => {
  const [assetData, setAssetData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // filters
  const [consumerNumber, setConsumerNumber] = useState("");
  const [meterNumber, setMeterNumber] = useState("");

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const userId = "pratyusha";
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    { title: "Consumer Name", dataIndex: "ConsumerName", key: "ConsumerName" },
    { title: "Consumer Number", dataIndex: "ConsumerNumber", key: "ConsumerNumber" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Status", dataIndex: "Status", key: "Status" },
  ];

  // fetch token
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

  // base API url
  const getBaseUrl = () =>
    `/api/server2/AMI-0.0.1/MC/callForServerpaginationForAssetanagement?consumernumber=${consumerNumber}&draw=1&length=${pageSize}&loginId=${userId}&meternumber=${meterNumber}&start=${
      (currentPage - 1) * pageSize
    }`;

  // fetch paginated data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = await fetchAccessToken();
      const res = await fetch(getBaseUrl(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Fetch failed");
      const result = await res.json();
      setAssetData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [consumerNumber, meterNumber, currentPage, pageSize, fetchAccessToken]);

  // fetch all records for export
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

  // effects
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!globalSearch) {
      setFilteredData(assetData);
    } else {
      const keyword = globalSearch.toLowerCase();
      setFilteredData(
        assetData.filter((item) =>
          Object.values(item).some((val) =>
            String(val).toLowerCase().includes(keyword)
          )
        )
      );
    }
  }, [globalSearch, assetData]);

  // export Excel
  const exportExcel = async () => {
    const allData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Asset Management");
    worksheet
      .addRow(["Consumer Name", "Consumer Number", "Meter Number", "Status"])
      .font = { bold: true };
    allData.forEach((row) =>
      worksheet.addRow([
        row.ConsumerName,
        row.ConsumerNumber,
        row.MeterNumber,
        row.Status,
      ])
    );
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "AssetManagement.xlsx"
    );
  };

  // export CSV
  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csvContent = [
      "Consumer Name,Consumer Number,Meter Number,Status",
      ...allData.map((row) =>
        [row.ConsumerName, row.ConsumerNumber, row.MeterNumber, row.Status].join(",")
      ),
    ].join("\n");
    saveAs(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }), "AssetManagement.csv");
  };

  // export PDF
  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Asset Management", 14, 10);
    doc.autoTable({
      head: [["Consumer Name", "Consumer Number", "Meter Number", "Status"]],
      body: allData.map((row) => [
        row.ConsumerName,
        row.ConsumerNumber,
        row.MeterNumber,
        row.Status,
      ]),
    });
    doc.save("AssetManagement.pdf");
  };

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
         <Col xs={3} style={{ marginBottom: "10px" }}>
  <FloatingFormItem label="Consumer Number" value={consumerNumber}>
    <input
      type="text"
      value={consumerNumber}
      onChange={(e) => setConsumerNumber(e.target.value)}
     // placeholder="Enter Consumer Number"
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9",
      }}
    />
  </FloatingFormItem>
</Col>

          <Col xs={3} style={{ marginBottom: "10px" }}>
  <FloatingFormItem label="Meter Number" value={meterNumber}>
    <input
      type="text"
      value={meterNumber}
      onChange={(e) => setMeterNumber(e.target.value)}
     // placeholder="Enter Meter Number"
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9",
      }}
    />
  </FloatingFormItem>
</Col>

          <Col md={2} className="d-flex align-items-end">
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
      </div>

      {/* Table */}
      <div className="cmds-tables">
        <Table
          bordered
          size="small"
          columns={columns}
          dataSource={filteredData}
          rowKey={(record, idx) => idx}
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

export default AssetManagementList;
