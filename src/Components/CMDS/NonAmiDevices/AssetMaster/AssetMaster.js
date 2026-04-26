import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const AssetMasterList = ({ onNewTab }) => {
  const [assetData, setAssetData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // filters
  const [selectedAssetType, setSelectedAssetType] = useState("");
  const [assetNumber, setAssetNumber] = useState("");
  const [assetTypeOptions, setAssetTypeOptions] = useState([]);

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const userId = "pratyusha";
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    {
      title: "Asset Number",
      dataIndex: "NODEID",
      key: "NODEID",
     
    },
    { title: "Asset Name", dataIndex: "ASSETNAME", key: "ASSETNAME" },
    { title: "Asset Type", dataIndex: "ASSETTYPE", key: "ASSETTYPE" },
    {
      title: "Delete",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteAsset(record.ID)}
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

  const deleteAsset = async (id) => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/deleteAssetMasterDetails/${id}/${userId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to delete");
      const updated = filteredData.filter((item) => item.ID !== id);
      setFilteredData(updated);
      alert("Deleted successfully");
      fetchData(currentPage, pageSize);
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete record.");
    }
  };

  const fetchData = useCallback(
    async (page = currentPage, size = pageSize) => {
      try {
        setLoading(true);
        const token = await fetchAccessToken();
        const response = await fetch(
          `/api/server2/AMI-0.0.1/MC/callForServerSidepaginationTogetAssetMasterDetails?assetName=${selectedAssetType}&draw=1&length=${size}&nodeId=${assetNumber}&start=${
            (page - 1) * size
          }`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!response.ok) throw new Error("Fetch failed");
        const result = await response.json();
        setAssetData(result.data || []);
        setRecordsTotal(result.recordsTotal || 0);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    },
    [selectedAssetType, assetNumber, currentPage, pageSize]
  );

  const fetchAssetTypes = async () => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/getAllAssetTypeCodeDetails",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      setAssetTypeOptions(data.data || []);
    } catch (err) {
      console.error("Asset type fetch error:", err);
    }
  };

  const fetchAllData = async () => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/callForServerSidepaginationTogetAssetMasterDetails?assetName=${selectedAssetType}&draw=1&length=max&nodeId=${assetNumber}&start=0`,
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

  // 📂 Export Excel
  const exportExcel = async () => {
    const allData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Asset Master");
    worksheet.addRow(["Node ID", "Asset Name", "Asset Type"]).font = {
      bold: true,
    };
    allData.forEach((row) => {
      worksheet.addRow([row.NODEID, row.ASSETNAME, row.ASSETTYPE]);
    });
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "AssetMaster.xlsx"
    );
  };

  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csvContent = [
      "Node ID,Asset Name,Asset Type",
      ...allData.map((row) =>
        [row.NODEID, row.ASSETNAME, row.ASSETTYPE].join(",")
      ),
    ].join("\n");
    saveAs(
      new Blob([csvContent], { type: "text/csv;charset=utf-8;" }),
      "AssetMaster.csv"
    );
  };

  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Asset Master", 14, 10);
    doc.autoTable({
      head: [["Node ID", "Asset Name", "Asset Type"]],
      body: allData.map((row) => [row.NODEID, row.ASSETNAME, row.ASSETTYPE]),
    });
    doc.save("AssetMaster.pdf");
  };

  // ✅ Handle Submit
  const handleSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1); // reset to first page
    fetchData(1, pageSize); // fetch with reset page
  };

  // 📌 Effects
  useEffect(() => {
    fetchData(); // initial load
  }, []);

  useEffect(() => {
    fetchAssetTypes();
  }, []);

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

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form onSubmit={handleSubmit} style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
          <Col md={3}>
            <Form.Group>
              <Form.Label className="fw-bold">Asset Type</Form.Label>
              <Form.Select
                value={selectedAssetType}
                onChange={(e) => setSelectedAssetType(e.target.value)}
              >
                <option value="">All</option>
                {assetTypeOptions.map((op) => (
                  <option key={op.AssetTypeCode} value={op.AssetTypeCode}>
                    {op.AssetTypeCode}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label className="fw-bold">Asset Number</Form.Label>
              <Input
                value={assetNumber}
                onChange={(e) => setAssetNumber(e.target.value)}
                placeholder="Enter Asset Number"
              />
            </Form.Group>
          </Col>
        </Row>
        <Row>
          <Col md={2}>
            <AntButton
              size="sm"
              className="submit-button"
              htmlType="submit"
            >
              Submit
            </AntButton>
          </Col>
        </Row>
      </Form>

      {/* Toolbar */}
      <div className="custom-flex-container">
        <div className="custom-flex-center">
          <AntButton
            size="sm"
            className="export-excel-button"
            onClick={exportExcel}
          >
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
              fetchData(page, size); // ✅ fetch on pagination change
            },
          }}
        />
      </div>
    </div>
  );
};

export default AssetMasterList;
