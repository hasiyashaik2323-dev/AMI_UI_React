import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button as AntButton, Popconfirm } from "antd";
import { Form, Row, Col, Button } from "react-bootstrap";
import { TrashFill } from "react-bootstrap-icons";
import * as ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../../CMDS/CMDS.css";

function MeterMasterAttributeList({ onNewTab }) {
  const [meterNumber, setMeterNumber] = useState("");
  const [attributeName, setAttributeName] = useState("");
  const [start, setStart] = useState(0);
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [attributeData, setAttributeData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
    const [loading, setLoading] = useState(false);
  
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
  const length = 10;
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const setPage = (page) => {
    const newStart = (page - 1) * length;
    setStart(newStart);
  };

  const columns = [
    {
      title: "Meter Number",
      dataIndex: "METER_NUMBER",
      key: "METER_NUMBER",
    },
    {
      title: "Meter ID",
      dataIndex: "METER_ID",
      key: "METER_ID",
    },
    {
      title: "Attribute Name",
      dataIndex: "ATTRIBUTE_NAME",
      key: "ATTRIBUTE_NAME",
    },
    {
      title: "Attribute Value",
      dataIndex: "ATTRIBUTE_VALUE",
      key: "ATTRIBUTE_VALUE",
    },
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
      const res = await fetch(`/api/server2/AMI-0.0.1/MC/deleteMeterMasterAttributeDetails/${attributeId}/pratyusha`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete");
      const updatedData = attributeData.filter(item => item.ATTRIBUTE_ID !== attributeId);
      setAttributeData(updatedData);
      setFilteredData(updatedData);
      alert("Deleted successfully");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete record.");
    }
  };

  const getBaseUrl = () =>
    `/api/server2/AMI-0.0.1/MC/callForServerpaginationForMeterMasterAttr?draw=1&mtrNo=${meterNumber}&attrNmae=${attributeName}&length=${length}&start=${start}`;

  const fetchData = useCallback(async () => {
    try {
      const token = await fetchAccessToken();
      const response = await fetch(getBaseUrl(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Fetch failed");
      const result = await response.json();
      setAttributeData(result.data || []);
      setRecordsTotal(result.recordsTotal || 0);
    } catch (err) {
      console.error(err.message);
    }
  }, [meterNumber, attributeName, start]);

  const fetchAllData = async () => {
    try {
      const token = await fetchAccessToken();
      const res = await fetch(`/api/server2/AMI-0.0.1/MC/callForServerpaginationForMeterMasterAttr?draw=1&mtrNo=${meterNumber}&attrNmae=${attributeName}&length=max&start=0`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch for export");
      const json = await res.json();
      return json.data || [];
    } catch (err) {
      console.error("Export fetch error:", err);
      alert("Failed to fetch export data.");
      return [];
    }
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

  const exportExcel = async () => {
    const allData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Meter Master Attributes");
    worksheet.addRow(["Meter Number", "Meter ID", "Attribute Name", "Attribute Value"]).font = { bold: true };
    allData.forEach(row => worksheet.addRow([row.METER_NUMBER, row.METER_ID, row.ATTRIBUTE_NAME, row.ATTRIBUTE_VALUE]));
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, "MeterMasterAttributes.xlsx");
  };

  const exportCSV = async () => {
    const allData = await fetchAllData();
    const csv = [
      "Meter Number,Meter ID,Attribute Name,Attribute Value",
      ...allData.map(row => [row.METER_NUMBER, row.METER_ID, row.ATTRIBUTE_NAME, row.ATTRIBUTE_VALUE].join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "MeterMasterAttributes.csv");
  };

  const exportPDF = async () => {
    const allData = await fetchAllData();
    const doc = new jsPDF();
    doc.text("Meter Master Attributes", 14, 10);
    const rows = allData.map(row => [row.METER_NUMBER, row.METER_ID, row.ATTRIBUTE_NAME, row.ATTRIBUTE_VALUE]);
    doc.autoTable({ head: [["Meter Number", "Meter ID", "Attribute Name", "Attribute Value"]], body: rows });
    doc.save("MeterMasterAttributes.pdf");
  };




  return (
    <div className="boarder-container">
    <Form
        onSubmit={handleSubmit}
        style={{ borderRadius: "6px" }}
      >
        <Row className="mb-2">
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-bold" >Meter Number</Form.Label>
              <Form.Control 
              type="text" 
              value={meterNumber}
              searchclassName="search-filter"
               placeholder="Enter Meter Number"
              onChange={(e) => setMeterNumber(e.target.value)} />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-bold" >Attribute Name</Form.Label>
              <Form.Control 
              type="text" 
              value={attributeName} 
               placeholder="Enter Attribute Name"
                 searchclassName="search-filter"
              onChange={(e) => setAttributeName(e.target.value)} />
            </Form.Group>
          </Col>
          <Col md={2} className="d-flex align-items-end">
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

      <div className="custom-flex-container">
        <div className="custom-flex-center">
         <AntButton
                      size="sm"
                      className="export-excel-button"
                      onClick={exportExcel}
                    >
                       Excel
                    </AntButton>
                   <AntButton
                     size="sm"
                     className="export-csv-button"
                     onClick={exportCSV}
                   >
                      CSV
                   </AntButton>
           
                   <AntButton
                     size="sm"
                     className="export-pdf-button"
                     onClick={exportPDF}
                   >
                      PDF
                   </AntButton>
             <Input
               className={"custom-search-input"}
               placeholder="Search..."
               value={globalSearch}
               onChange={(e) => setGlobalSearch(e.target.value)}
              
             />
           </div>
         
           {/* Right side: New button */}
           <AntButton
             size="sm"
              className="new-button"
             onClick={onNewTab}
           >
             New
           </AntButton>
      </div>

      <Table bordered 
      size="small" 
      columns={columns} 
      dataSource={filteredData}
      rowKey="ATTRIBUTE_ID"
      className="custom-header-table"
      pagination={false}
       />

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
}

export default MeterMasterAttributeList;
