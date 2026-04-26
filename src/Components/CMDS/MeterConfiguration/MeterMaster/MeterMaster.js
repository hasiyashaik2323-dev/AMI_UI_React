import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import { Form, Row, Col } from "react-bootstrap";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

const MeterMasterList = ({ onMeterNumber, onNewTab }) => {
  const [meterData, setMeterData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [selectedMake, setSelectedMake] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [meterMakes, setMeterMakes] = useState([]);
  const [meterTypes, setMeterTypes] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [start, setStart] = useState(0);
  // New pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const userId = "pratyusha";
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const columns = [
    {
      title: "Meter Number",
      dataIndex: "MeterNumber",
      key: "MeterNumber",
      render: (text, record) => (
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => onMeterNumber(record)}
        >
          {text}
        </span>
      ),
    },
    { title: "Meter Make", dataIndex: "MeterMake", key: "MeterMake" },
    { title: "Meter Type", dataIndex: "MeterType", key: "MeterType" },
    { title: "Meter Interface", dataIndex: "MeterInterface", key: "MeterInterface" },
    { title: "Payment Mode", dataIndex: "PaymentMode", key: "PaymentMode" },
    { title: "Vendor Name", dataIndex: "VendorName", key: "VendorName" },
    { title: "Metering Mode", dataIndex: "MeteringMode", key: "MeteringMode" },
    {
      title: "Delete",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={() => deleteMeter(record.id)}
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

  const deleteMeter = async (id) => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/deleteMeterMaster/${id}/${userId}`,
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
      alert("Failed to delete meter.");
    }
  };

  const getBaseUrl = () =>
    `/api/server2/AMI-0.0.1/MC/callForServerpaginationForMeterMaster?draw=1&mtrNumber=${searchKey}&mtrMake=${selectedMake}&mtrType=${selectedType}&length=${pageSize}&start=${(currentPage - 1) * pageSize}`;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = await fetchAccessToken();
      const response = await fetch(getBaseUrl(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Fetch failed");
      const result = await response.json();
      setMeterData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [searchKey, selectedMake, selectedType, currentPage, pageSize]);

  const fetchMeterMakes = async () => {
    const token = await fetchAccessToken();
    const res = await fetch("/api/server2/AMI-0.0.1/MC/findAllMeterMakeWithMeterManfacturer", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    const makes = [...new Set(json.data.map((item) => item.MeterManfacuturer))];
    setMeterMakes(makes);
  };

  const fetchMeterTypes = async () => {
    const token = await fetchAccessToken();
    const res = await fetch("/api/server2/AMI-0.0.1/MC/getAllMeterTypeDetails", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    setMeterTypes(json.data.map((item) => item.type));
  };

  const fetchAllData = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const res = await fetch(
        `/api/server2/AMI-0.0.1/MC/callForServerpaginationForMeterMaster?draw=1&mtrNumber=${searchKey}&mtrMake=${selectedMake}&mtrType=${selectedType}&length=max&start=0`,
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
    const worksheet = workbook.addWorksheet("Meter Master");

    worksheet.addRow([
      "Meter Number",
      "Meter Make",
      "Meter Type",
      "Meter Interface",
      "Payment Mode",
      "Vendor Name",
      "Metering Mode",
    ]).font = { bold: true };

    allData.forEach((row) => {
      worksheet.addRow([
        row.MeterNumber,
        row.MeterMake,
        row.MeterType,
        row.MeterInterface,
        row.PaymentMode,
        row.VendorName,
        row.MeteringMode,
      ]);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "MeterMaster.xlsx");
  };

  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csvContent = [
      "Meter Number,Meter Make,Meter Type,Meter Interface,Payment Mode,Vendor Name,Metering Mode",
      ...allData.map((row) =>
        [row.MeterNumber, row.MeterMake, row.MeterType, row.MeterInterface, row.PaymentMode, row.VendorName, row.MeteringMode].join(",")
      ),
    ].join("\n");
    saveAs(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }), "MeterMaster.csv");
  };

  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Meter Master", 14, 10);
    doc.autoTable({
      head: [["Meter Number", "Meter Make", "Meter Type", "Meter Interface", "Payment Mode", "Vendor Name", "Metering Mode"]],
      body: allData.map((row) => [
        row.MeterNumber,
        row.MeterMake,
        row.MeterType,
        row.MeterInterface,
        row.PaymentMode,
        row.VendorName,
        row.MeteringMode,
      ]),
    });
    doc.save("MeterMaster.pdf");
  };

  const handleSubmit = (e) => {
           e.preventDefault();
           setStart(0);
           fetchData();
         };
       
         useEffect(() => {
           fetchData();
         }, [start]);


  useEffect(() => {
    fetchMeterMakes();
    fetchMeterTypes();
  }, []);

  useEffect(() => {
    if (!globalSearch) {
      setFilteredData(meterData);
    } else {
      const keyword = globalSearch.toLowerCase();
      const filtered = meterData.filter((item) =>
        Object.values(item).some((val) =>
          String(val).toLowerCase().includes(keyword)
        )
      );
      setFilteredData(filtered);
    }
  }, [globalSearch, meterData]);

  return (
    <div className="boarder-container">
      {/* Filters */}
      <Form onSubmit={handleSubmit}
        style={{ borderRadius: "6px" }}>
        <Row className="mb-2">
          <Col md={3}>
            <Form.Group>
              <Form.Label className="fw-bold"> Meter Number </Form.Label>
              <Form.Control
                value={searchKey}
                onChange={(e) => setSearchKey(e.target.value)}
                placeholder="Search Meter Number"
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label className="fw-bold"> Meter Make </Form.Label>
              <Form.Select
                value={selectedMake}
                onChange={(e) => setSelectedMake(e.target.value)}
              >
                <option value="">All</option>
                {meterMakes.map((make, i) => (
                  <option key={i} value={make}>{make}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label className="fw-bold"> Meter Type </Form.Label>
              <Form.Select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                <option value="">All</option>
                {meterTypes.map((type, i) => (
                  <option key={i} value={type}>{type}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3} className="d-flex align-items-end">
             <AntButton
                         size="sm"
                         className="submit-button"
                         onClick={() => {
                           console.log("Submit clicked");
                           fetchData();
                           setStart(0);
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
      {/* Table with AntD pagination */}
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
};

export default MeterMasterList;
