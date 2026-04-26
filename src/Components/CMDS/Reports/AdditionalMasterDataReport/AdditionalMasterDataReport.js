import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button as AntButton } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const MeterAttributeReport = () => {
  const [attrOptions, setAttrOptions] = useState([]);
  const [selectedAttr, setSelectedAttr] = useState("");
  const [reportData, setReportData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [submitted, setSubmitted] = useState(false); // ✅ new

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    { title: "Attribute Name", dataIndex: "AttributeName", key: "AttributeName" },
    { title: "Attribute Value", dataIndex: "AttributeValue", key: "AttributeValue" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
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

  const getBaseUrl = () =>
    `/api/server2/AMI-0.0.1/MC/getMeterNumbersWithRespectiveAttrubte?attributeName=${selectedAttr}&draw=1&length=${pageSize}&start=${
      (currentPage - 1) * pageSize
    }`;

  const fetchAttributes = async () => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/getDistinctMeterMasterAttributes",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();

      if (Array.isArray(data)) {
        setAttrOptions(data);
      } else if (Array.isArray(data.data)) {
        setAttrOptions(data.data);
      } else {
        setAttrOptions([]);
      }
    } catch (err) {
      console.error("Error fetching attributes:", err);
      setAttrOptions([]);
    }
  };

  const fetchData = useCallback(async () => {
    if (!selectedAttr) return;
    try {
      setLoading(true);
      const token = await fetchAccessToken();
      const res = await fetch(getBaseUrl(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Fetch failed");
      const result = await res.json();
      setReportData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedAttr, currentPage, pageSize]);

  const fetchAllData = async () => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        getBaseUrl()
          .replace(`length=${pageSize}`, "length=max")
          .replace(/start=\d+/, "start=0"),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error("Failed to fetch all data");
      const json = await res.json();
      return json.data || [];
    } catch (err) {
      console.error("Export fetch error:", err);
      return [];
    }
  };

  // Exports
  const exportExcel = async () => {
    const allData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Meter Attribute Report");
    worksheet.addRow(["Attribute Name", "Attribute Value", "Meter Number"]).font = { bold: true };
    allData.forEach((row) =>
      worksheet.addRow([row.AttributeName, row.AttributeValue, row.MeterNumber])
    );
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "MeterAttributeReport.xlsx"
    );
  };

  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csvContent = [
      "Attribute Name,Attribute Value,Meter Number",
      ...allData.map((row) =>
        [row.AttributeName, row.AttributeValue, row.MeterNumber].join(",")
      ),
    ].join("\n");
    saveAs(
      new Blob([csvContent], { type: "text/csv;charset=utf-8;" }),
      "MeterAttributeReport.csv"
    );
  };

  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Meter Attribute Report", 14, 10);
    doc.autoTable({
      head: [["Attribute Name", "Attribute Value", "Meter Number"]],
      body: allData.map((row) => [row.AttributeName, row.AttributeValue, row.MeterNumber]),
    });
    doc.save("MeterAttributeReport.pdf");
  };

  // Effects
  useEffect(() => {
    fetchAttributes();
  }, []);

  useEffect(() => {
    if (!globalSearch) {
      setFilteredData(reportData);
    } else {
      const keyword = globalSearch.toLowerCase();
      setFilteredData(
        reportData.filter((item) =>
          Object.values(item).some((val) => String(val).toLowerCase().includes(keyword))
        )
      );
    }
  }, [globalSearch, reportData]);

  // ❌ removed auto fetch effect

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-bold">Attributes</Form.Label>
              <Form.Select
                value={selectedAttr}
                onChange={(e) => {
                  setSelectedAttr(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">Select Attribute</option>
                {attrOptions.map((op, idx) => (
                  <option key={idx} value={op.Attributes}>
                    {op.Attributes}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
         <Col sm={4} className="d-flex justify-content-center align-items-end">
            <AntButton
              size="sm"
              className="submit-button"
              onClick={() => {
                setCurrentPage(1);
                setSubmitted(true);   // ✅ enable table after submit
                fetchData();
              }}
              disabled={!selectedAttr}
            >
              Submit
            </AntButton>
          </Col>
        </Row>
      </Form>

      {/* Toolbar + Table (only after submit) */}
      {submitted && (
        <>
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
                  fetchData(); // ✅ fetch again on page change
                },
              }}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default MeterAttributeReport;
