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


const SimMasterList = ({ onSimId, onNewTab }) => {
  const [simData, setSimData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // filters
  const [selectedSimType, setSelectedSimType] = useState("");
  const [selectedOperator, setSelectedOperator] = useState("");
  const [searchCriteria, setSearchCriteria] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [operatorOptions, setOperatorOptions] = useState([]);

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const userId = "pratyusha";
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    {
      title: "SIM Number",
      dataIndex: "SIM_NO",
      key: "SIM_NO",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onSimId(record)}
        >
          {text}
        </span>
      ),
    },
    { title: "Mobile No", dataIndex: "MOBILE_NO", key: "MOBILE_NO" },
    { title: "IP Address", dataIndex: "IP_ADDRESS", key: "IP_ADDRESS" },
    { title: "SIM Type", dataIndex: "SIM_TYPE", key: "SIM_TYPE" },
    { title: "Telecom Operator", dataIndex: "VENDOR_NAME", key: "VENDOR_NAME" },
    {
      title: "Delete",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteSim(record.ID)}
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

  const deleteSim = async (id) => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/deleteSimMaster?id=${id}&userId=${userId}`,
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
    let simNumber = "",
      ipAddress = "",
      mobileNo = "";

    if (searchCriteria === "Sim Number") simNumber = searchValue;
    if (searchCriteria === "IP Address") ipAddress = searchValue;
    if (searchCriteria === "Mobile Number") mobileNo = searchValue;

    return `/api/server2/AMI-0.0.1/MC/callForServerpaginationForSimMaster?draw=1&ipAddress=${ipAddress}&length=${pageSize}&mobileNo=${mobileNo}&simNumber=${simNumber}&simType=${selectedSimType}&start=${
      (currentPage - 1) * pageSize
    }&telecomOperator=${selectedOperator}`;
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
      setSimData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [
    selectedSimType,
    selectedOperator,
    searchCriteria,
    searchValue,
    currentPage,
    pageSize,
  ]);

  const fetchOperators = async () => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        "/api/server2/AMI-0.0.1/MC/getAllServiceproviderMDetails",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      setOperatorOptions(data.data || []);
    } catch (err) {
      console.error("Operator fetch error:", err);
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
        const worksheet = workbook.addWorksheet("SIM Master");
        worksheet.addRow([
            "SIM Number",
            "Mobile No",
            "IP Address",
            "SIM Type",
            "Telecom Operator",
        ]).font = { bold: true };

        allData.forEach((row) => {
            worksheet.addRow([
                row.SIM_NO,
                row.MOBILE_NO,
                row.IP_ADDRESS,
                row.SIM_TYPE,
                row.VENDOR_NAME,
            ]);
        });
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(
            new Blob([buffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            }),
            "SimMaster.xlsx"
        );
    };

    const exportCSV = async () => {
        const allData = await fetchAllData();
        const csvContent = [
            "SIM Number,Mobile No,IP Address,SIM Type,Telecom Operator",
            ...allData.map((row) =>
                [row.SIM_NO, row.MOBILE_NO, row.IP_ADDRESS, row.SIM_TYPE, row.VENDOR_NAME].join(",")
            ),
        ].join("\n");
        saveAs(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }), "SimMaster.csv");
    };

    const exportPDF = async () => {
        const allData = await fetchAllData();
        const doc = new jsPDF();
        doc.text("SIM Master", 14, 10);
        doc.autoTable({
            head: [["SIM Number", "Mobile No", "IP Address", "SIM Type", "Telecom Operator"]],
            body: allData.map((row) => [
                row.SIM_NO,
                row.MOBILE_NO,
                row.IP_ADDRESS,
                row.SIM_TYPE,
                row.VENDOR_NAME,
            ]),
        });
        doc.save("SimMaster.pdf");
    };

    
  // 📌 Effects
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchOperators();
  }, []);

  useEffect(() => {
    if (!globalSearch) {
      setFilteredData(simData);
    } else {
      const keyword = globalSearch.toLowerCase();
      setFilteredData(
        simData.filter((item) =>
          Object.values(item).some((val) =>
            String(val).toLowerCase().includes(keyword)
          )
        )
      );
    }
  }, [globalSearch, simData]);

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
         <Col xs={3} style={{ marginBottom: "10px" }}>
  <FloatingFormItem label="SIM Type" value={selectedSimType}>
    <select
      value={selectedSimType}
      onChange={(e) => setSelectedSimType(e.target.value)}
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9"
      }}
    >
      <option value="">All</option>
      <option value="GPRS">GPRS</option>
      <option value="GSM">GSM</option>
    </select>
  </FloatingFormItem>
</Col>

         <Col xs={3} style={{ marginBottom: "10px" }}>
  <FloatingFormItem label="Telecom Operator" value={selectedOperator}>
    <select
      value={selectedOperator}
      onChange={(e) => setSelectedOperator(e.target.value)}
      style={{
        width: "100%",
        padding: "6px",
        borderRadius: "4px",
        border: "1px solid #d9d9d9"
      }}
    >
      <option value="">All</option>
      {operatorOptions.map((op) => (
        <option key={op.id} value={op.vendorName}>
          {op.vendorName}
        </option>
      ))}
    </select>
  </FloatingFormItem>
</Col>

          <Col xs={3} style={{ marginBottom: "10px" }}>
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
        { value: "Sim Number", label: "Sim Number" },
        { value: "IP Address", label: "IP Address" },
        { value: "Mobile Number", label: "Mobile Number" },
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

export default SimMasterList;
