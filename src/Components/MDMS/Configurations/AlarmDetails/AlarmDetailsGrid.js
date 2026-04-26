import React, { useState, useEffect } from "react";
import * as ExcelJS from "exceljs";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { saveAs } from "file-saver";
import {
  Table,
  Button,
  Pagination,
  Input,
  Space,
  Select
} from "antd";
import { SearchOutlined, DownloadOutlined } from "@ant-design/icons";
import AlarmDetailsGraph from "./AlarmDetailsGraph";

const { Option } = Select;

const AlarmDetails = ({ date, ElemenType, officeId }) => {
  const [activeTab, setActiveTab] = useState("grid");
  const [alarmData, setAlarmData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
  const dataUrl = `/api/server5/MDMS-0.0.1/WS/getAlarmDetailsGrid?TOTAL_COUNT=100&date=${date}&draw=2&elementType=${ElemenType}&length=100&officeId=${officeId}&start=0`;

  const getColumnSearchProps = (dataIndex) => {
    let searchType = "contains";

    return {
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Select
            defaultValue="contains"
            style={{ width: 120, marginBottom: 8 }}
            onChange={(val) => {
              searchType = val;
            }}
          >
            <Option value="contains">Contains</Option>
            <Option value="equals">Equals</Option>
            <Option value="startsWith">Starts with</Option>
          </Select>
          <Input
            placeholder="Filter..."
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: "block" }}
          />
          <Space>

            
         <Button
  type="primary"
  onClick={() => confirm()}
  icon={<SearchOutlined style={{ color: "white" }} />}
  size="small"
  style={{
    width: 90,
    backgroundColor: "#3e5c76",
    borderColor: "#3e5c76",
    color: "white"
  }}
>
  Search
</Button>



            <Button onClick={() => clearFilters()} size="small" style={{ width: 90 }}>
              Reset
            </Button>
          </Space>
        </div>
      ),
      filterIcon: (filtered) => (
        <SearchOutlined style={{ color: filtered ? "#1890ff" : undefined }} />
      ),
      onFilter: (value, record) => {
        const recordValue = record[dataIndex]?.toString().toLowerCase();
        const filterValue = value.toLowerCase();

        if (searchType === "equals") {
          return recordValue === filterValue;
        } else if (searchType === "startsWith") {
          return recordValue?.startsWith(filterValue);
        }
        return recordValue?.includes(filterValue);
      },
    };
  };

  const columns = [
    {
      title: <span style={{ fontWeight: "bold" }}>SNo</span>,
      dataIndex: "sno",
      key: "sno",
      align: "center",
      ...getColumnSearchProps("sno"),
    },
    {
      title: <span style={{ fontWeight: "bold" }}>Meter Number</span>,
      dataIndex: "meterNumber",
      key: "meterNumber",
      align: "left",
      ...getColumnSearchProps("meterNumber"),
    },
    {
      title: <span style={{ fontWeight: "bold" }}>Alarm Name</span>,
      dataIndex: "alarmName",
      key: "alarmName",
      align: "left",
      ...getColumnSearchProps("alarmName"),
    },
    {
      title: <span style={{ fontWeight: "bold" }}>Occurred Date and Time</span>,
      dataIndex: "occurredDateTime",
      key: "occurredDateTime",
      align: "center",
      ...getColumnSearchProps("occurredDateTime"),
    },
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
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

      const tokenData = await tokenResponse.json();
      const token = tokenData.access_token;

      const res = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();

      const formatted = json.data.map((item) => ({
        sno: item["SNo"],
        meterNumber: item["Meter Id"],
        alarmName: item["Alaram Name"], // keeping backend spelling
        occurredDateTime: item["Occured Date And Time"],
      }));

      setAlarmData(formatted);
    } catch (err) {
      console.error("Error fetching data:", err);
      alert("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "grid") {
      fetchData();
    }
  }, [activeTab]);

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Alarm Data");

    worksheet.columns = [
      { header: "SNo", key: "sno", width: 10 },
      { header: "Meter Number", key: "meterNumber", width: 20 },
      { header: "Alarm Name", key: "alarmName", width: 25 },
      { header: "Occurred Date and Time", key: "occurredDateTime", width: 30 },
    ];

    worksheet.addRows(alarmData);

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "AlarmDetails.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    const title = "Alarm Details";
    const pageWidth = doc.internal.pageSize.getWidth();
    const textWidth = doc.getTextWidth(title);
    const textX = (pageWidth - textWidth) / 2;

    doc.text(title, textX, 10);

    const tableData = alarmData.map((item) => [
      item.sno,
      item.meterNumber,
      item.alarmName,
      item.occurredDateTime,
    ]);

    doc.autoTable({
      startY: 20,
      head: [["SNo", "Meter Number", "Alarm Name", "Occurred Date and Time"]],
      body: tableData,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        lineColor: [220, 220, 220],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [62, 92, 118],
        textColor: 255,
        fontStyle: "bold",
        lineColor: [220, 220, 220],
        lineWidth: 0.5,
      },
      theme: "grid",
    });

    doc.save("AlarmDetails.pdf");
  };

  const exportCSV = () => {
    const header = "SNo,Meter Number,Alarm Name,Occurred Date and Time\n";
    const rows = alarmData
      .map(
        (item) =>
          `${item.sno},${item.meterNumber},${item.alarmName},${item.occurredDateTime}`
      )
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "AlarmDetails.csv");
  };

  return (
    <div style={{ padding: "20px" }}>
      {/* Tab Switch */}
      <div className="d-flex justify-content-between align-items-center">
        <div style={{ marginBottom: "4px", marginLeft: "3px" }}>
          <button
            onClick={() => setActiveTab("graph")}
            style={{
              ...tabStyle,
              padding: "5px 10px",
              fontSize: "13px",
              backgroundColor: activeTab === "graph" ? "#3e5c76" : "#eee",
              color: activeTab === "graph" ? "white" : "black",
            }}
          >
            GraphView
          </button>
          <button
            onClick={() => setActiveTab("grid")}
            style={{
              ...tabStyle,
              padding: "5px 10px",
              fontSize: "13px",
              backgroundColor: activeTab === "grid" ? "#3e5c76" : "#eee",
              color: activeTab === "grid" ? "white" : "black",
            }}
          >
            GridView
          </button>
        </div>

        {activeTab === "grid" && alarmData.length > 0 && (
          <div className="d-flex align-items-center" style={{ fontSize: "14px", marginBottom: "16px" }}>
            <Button size="sm" icon={<DownloadOutlined />} style={buttonStyle} onClick={exportExcel}>Excel</Button>
            <Button size="sm" icon={<DownloadOutlined />} style={buttonStyle} onClick={exportCSV}>CSV</Button>
            <Button size="sm" icon={<DownloadOutlined />} style={buttonStyle} onClick={exportPDF}>PDF</Button>
          </div>
        )}
      </div>

      {/* Data Table or Graph */}
      {activeTab === "grid" ? (
        <>
          {loading ? (
            <p>Loading grid data...</p>
          ) : alarmData.length > 0 ? (
            <>
              <Table
                columns={columns}
                dataSource={alarmData.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
                rowKey="sno"
                bordered
                size="small"
                pagination={false}
                className="custom-pagination-table"
              />

              {/* Custom Footer Pagination */}
              <div className="custom-footer">
                <div className="footer-left">
                  Showing Entities {pageSize * (currentPage - 1) + 1} to{" "}
                  {Math.min(pageSize * currentPage, alarmData.length)} of {alarmData.length}
                </div>

                <div className="footer-right">
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={alarmData.length}
                    showSizeChanger
                    pageSizeOptions={['10', '20', '30', '50']}
                    onChange={(page, size) => {
                      setCurrentPage(page);
                      setPageSize(size);
                    }}
                  />
                </div>
              </div>
            </>
          ) : (
            <p>No alarm data available.</p>
          )}
        </>
      ) : (
        <AlarmDetailsGraph />
      )}
    </div>
  );
};

// Styles
const tabStyle = {
  padding: "10px 20px",
  border: "1px solid #ccc",
  cursor: "pointer",
  marginRight: "10px",
};

const buttonStyle = {
  backgroundColor: "#3e5c76",
  borderColor: "#3e5c76",
  color: "white",
  borderRadius: 0,
  paddingLeft: 16,
  paddingRight: 16,
  height: "30px",
  marginRight: "8px",
};

export default AlarmDetails;
