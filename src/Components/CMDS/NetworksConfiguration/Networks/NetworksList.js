import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const NetworksList = ({ onNetworkId, onNewTab }) => {
  const [networkData, setNetworkData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // filters
  const [networkName, setNetworkName] = useState("");
  const [networkCode, setNetworkCode] = useState("");

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const userId = "pratyusha";
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    {
      title: "Network Code",
      dataIndex: "NetworkCode",
      key: "NetworkCode",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onNetworkId(record)}
        >
          {text}
        </span>
      ),
    },
    { title: "Network Name", dataIndex: "NetworkName", key: "NetworkName" },
    {
      title: "Delete",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteNetwork(record.Id)}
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

  const deleteNetwork = async (id) => {
  try {
    const token = await fetchAccessToken();
    const res = await fetch(
      `/api/server2/AMI-0.0.1/MC/deleteNetworkHierarchy/${id}/${userId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) throw new Error("Failed to delete");
    const updated = filteredData.filter((item) => item.Id !== id);
    setFilteredData(updated);
    alert("Deleted successfully");
    fetchData();
  } catch (err) {
    console.error("Delete error:", err);
    alert("Failed to delete record.");
  }
};


  const getBaseUrl = () => {
    return `/api/server2/AMI-0.0.1/MC/callForServerpaginationgetNetworkDetails?draw=1&length=${pageSize}&networkCode=${networkCode}&networkName=${networkName}&start=${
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
      setNetworkData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [networkCode, networkName, currentPage, pageSize]);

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
    const worksheet = workbook.addWorksheet("Networks");
    worksheet.addRow(["Network Code", "Network Name"]).font = { bold: true };

    allData.forEach((row) => {
      worksheet.addRow([row.NetworkCode, row.NetworkName]);
    });
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "Networks.xlsx"
    );
  };

  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csvContent = [
      "Network Code,Network Name",
      ...allData.map((row) => [row.NetworkCode, row.NetworkName].join(",")),
    ].join("\n");
    saveAs(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }), "Networks.csv");
  };

  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Networks", 14, 10);
    doc.autoTable({
      head: [["Network Code", "Network Name"]],
      body: allData.map((row) => [row.NetworkCode, row.NetworkName]),
    });
    doc.save("Networks.pdf");
  };

  // 📌 Effects
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!globalSearch) {
      setFilteredData(networkData);
    } else {
      const keyword = globalSearch.toLowerCase();
      setFilteredData(
        networkData.filter((item) =>
          Object.values(item).some((val) =>
            String(val).toLowerCase().includes(keyword)
          )
        )
      );
    }
  }, [globalSearch, networkData]);

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
          <Col md={3}>
            <Form.Group>
              <Form.Label className="fw-bold">Network Code</Form.Label>
              <Input
                value={networkCode}
                onChange={(e) => setNetworkCode(e.target.value)}
                placeholder="Enter Network Code"
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label className="fw-bold">Network Name</Form.Label>
              <Input
                value={networkName}
                onChange={(e) => setNetworkName(e.target.value)}
                placeholder="Enter Network Name"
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
          rowKey="Id"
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

export default NetworksList;
