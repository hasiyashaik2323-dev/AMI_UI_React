import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

function FieldDeviceAttributeList({ onFieldDeviceId, onNewTab }) {
  const [fdId, setFdId] = useState("");
  const [fdName, setFdName] = useState("");
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [attributeData, setAttributeData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ New pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    {
      title: "Field Device Id",
      dataIndex: "FIELD_Device_Id",
      key: "FIELD_Device_Id",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onFieldDeviceId(record)}
        >
          {text}
        </span>
      ),
    },
    { title: "Attribute Name", dataIndex: "ATTRIBUTE_NAME", key: "ATTRIBUTE_NAME" },
    { title: "Attribute Value", dataIndex: "ATTRIBUTE_VALUE", key: "ATTRIBUTE_VALUE" },
    {
      title: "Delete",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteAttribute(record.ATTRIBUTE_ID)}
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

  const deleteAttribute = async (attributeId) => {
    try {
      const token = await fetchAccessToken();
      const userId = "pratyusha";
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/deleteFieldDeviceAttributeDetails?id=${attributeId}&userId=${userId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to delete");
      setFilteredData(filteredData.filter(item => item.ATTRIBUTE_ID !== attributeId));
      alert("Deleted successfully");
      fetchData();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete record.");
    }
  };

  const getBaseUrl = () =>
    `/api/server2/AMI-0.0.1/MC/callForServerpaginationForFieldDeviceAttributes?draw=1&fdId=${fdId}&fdNmae=${fdName}&length=${pageSize}&start=${(currentPage - 1) * pageSize}`;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const accessToken = await fetchAccessToken();
      const response = await fetch(getBaseUrl(), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) throw new Error("Fetch failed");
      const result = await response.json();
      setAttributeData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [fdId, fdName, currentPage, pageSize]);

  const fetchAllData = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/callForServerpaginationForFieldDeviceAttributes?draw=1&fdId=${fdId}&fdNmae=${fdName}&length=max&start=0`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!res.ok) throw new Error("Failed to fetch all data for export");
      const json = await res.json();
      return json.data || [];
    } catch (err) {
      console.error("Export fetch error:", err);
      alert("Failed to fetch all data for export.");
      return [];
    }
  };

  const exportExcel = async () => {
    const allData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Field Device Attributes");
    worksheet.addRow(["Field Device Number", "Attribute Name", "Attribute Value"]).font = { bold: true };
    allData.forEach((row) => {
      worksheet.addRow([row.FIELD_Device_Id, row.ATTRIBUTE_NAME, row.ATTRIBUTE_VALUE]);
    });
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "FieldDeviceAttributes.xlsx");
  };

  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csvContent = [
      "Field Device Number,Attribute Name,Attribute Value",
      ...allData.map((row) =>
        [row.FIELD_Device_Id, row.ATTRIBUTE_NAME, row.ATTRIBUTE_VALUE].join(",")
      ),
    ].join("\n");
    saveAs(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }), "FieldDeviceAttributes.csv");
  };

  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Field Device Attributes", 14, 10);
    doc.autoTable({
      head: [["Field Device Number", "Attribute Name", "Attribute Value"]],
      body: allData.map((row) => [row.FIELD_Device_Id, row.ATTRIBUTE_NAME, row.ATTRIBUTE_VALUE]),
    });
    doc.save("FieldDeviceAttributes.pdf");
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!globalSearch) {
      setFilteredData(attributeData);
    } else {
      const keyword = globalSearch.toLowerCase();
      const filtered = attributeData.filter((item) =>
        Object.values(item).some((val) =>
          String(val).toLowerCase().includes(keyword)
        )
      );
      setFilteredData(filtered);
    }
  }, [globalSearch, attributeData]);

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-bold">Field Device ID</Form.Label>
              <Form.Control
                type="text"
                value={fdId}
                placeholder="Enter Field Device ID"
                onChange={(e) => setFdId(e.target.value)}
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-bold">Attribute Name</Form.Label>
              <Form.Control
                type="text"
                value={fdName}
                placeholder="Enter Attribute Name"
                onChange={(e) => setFdName(e.target.value)}
              />
            </Form.Group>
          </Col>
          <Col md={2} className="d-flex align-items-end">
            <AntButton
              size="sm"
              className="submit-button"
              onClick={() => {
                setCurrentPage(1);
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
        <div style={{ marginTop: "10px" }}>
          <AntButton size="sm" className="export-excel-button" onClick={exportExcel}>Excel</AntButton>
          <AntButton size="sm" className="export-csv-button" onClick={exportCSV}>CSV</AntButton>
          <AntButton size="sm" className="export-pdf-button" onClick={exportPDF}>PDF</AntButton>
          <Input
            className="custom-search-input"
            placeholder="Search..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </div>
        <AntButton size="sm" className="new-button" onClick={onNewTab}>New</AntButton>
      </div>
        <div className="cmds-tables">
      {/* Table with AntD Pagination */}
      <Table
        bordered
        size="small"
        columns={columns}
        dataSource={filteredData}
        rowKey="ATTRIBUTE_ID"
        className="custom-header-table"
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: recordsTotal,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '30'],
          showTotal: (total, range) => `Showing Entities ${range[0]} to ${range[1]} of ${total}`,
          onChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          },
        }}
      />
    </div>
    </div>
  );
}

export default FieldDeviceAttributeList;
