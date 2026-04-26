import React, { useState, useEffect } from "react";
import {
  TreeSelect,
  Row,
  Col,
  DatePicker,
  Button,
  Select,
  Table,
  Pagination,
  message as antdMessage,
  Space,
} from "antd";
import FloatingFormItem from "../Others/FloatingFormItem";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DownloadOutlined } from "@ant-design/icons";

const { Option } = Select;

const Notification = () => {
  const [officeids, setOfficeids] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [notificationType, setNotificationType] = useState(undefined);
  const [data, setData] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";
  const officeidAPI =
    "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";

  const renameKeys = (data, keyMap) => {
    return data.map((item) => {
      const newItem = {
        [keyMap.title]: item.text,
        [keyMap.value]: item.id,
        [keyMap.code]: item.code,
      };
      if (item.inc) {
        newItem[keyMap.children] = renameKeys(item.inc, keyMap);
      }
      return newItem;
    });
  };

  const keyMap = {
    title: "title",
    children: "children",
    value: "value",
    code: "code",
  };

  const cleanData = (arr) => {
    return arr.map((row, index) => {
      const newRow = {};
      Object.keys(row).forEach((key) => {
        newRow[key] = row[key] === null ? "-" : row[key];
      });
      newRow.SNo = row.SNo || index + 1;
      return newRow;
    });
  };

  useEffect(() => {
    const fetchOffices = async () => {
      try {
        const tokenRes = await fetch(tokenUrl, {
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

        if (!tokenRes.ok) throw new Error("Failed to fetch access token");
        const tokenData = await tokenRes.json();
        const token = tokenData.access_token;

        const officeRes = await fetch(officeidAPI, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const officeJson = await officeRes.json();
        const transformed = renameKeys([officeJson.officetree], keyMap);
        setOfficeids(transformed);
        setSelectedOffice(transformed[0]?.value);
      } catch (err) {
        console.error("Error fetching office list:", err);
      }
    };

    fetchOffices();
  }, []);

  const fetchData = async ({ fromDate, toDate, module, office }) => {
    setLoading(true);
    try {
      const tokenResponse = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "password",
          username: "Admin",
          password: "Admin@123",
          client_id: "fooClientId",
          client_secret: "secret",
        }),
      });

      if (!tokenResponse.ok) throw new Error("Failed to fetch access token");

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      const formattedFromDate = fromDate.format("YYYYMMDD");
      const formattedToDate = toDate.format("YYYYMMDD");

      const apiUrl = `/api/server5/MDMS-0.0.1/WS/General/getNotificationDetails?FromDate=${formattedFromDate}&NotificationType=${module}&OfficeId=${office}&ToDate=${formattedToDate}`;

      const apiResponse = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!apiResponse.ok) throw new Error("Failed to fetch report");

      const result = await apiResponse.json();
      const cleaned = cleanData(result?.data || []);
      setData(cleaned);
      setReportData(cleaned); // ✅ sync reportData
      setCurrentPage(1); // Reset page
    } catch (error) {
      antdMessage.error(error.message || "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (!fromDate || !toDate || !notificationType || !selectedOffice) {
      antdMessage.warning("Please select all fields");
      return;
    }

    fetchData({
      fromDate,
      toDate,
      module: notificationType,
      office: selectedOffice,
    });
  };

  const columns = [
    { title: "SNo", dataIndex: "SNo", key: "SNo" },
    { title: "Notified To", dataIndex: "Notified To", key: "Notified To" },
    { title: "Sent To", dataIndex: "Sent To", key: "Sent To" },
    { title: "Message", dataIndex: "Message", key: "Message" },
    { title: "Sent Time", dataIndex: "Sent Time", key: "Sent Time" },
  ];

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Notification Report");

    worksheet
      .addRow(["SNo", "Notified To", "Sent To", "Message", "Sent Time"])
      .font = { bold: true };

    data.forEach((row) => {
      worksheet.addRow([
        row["SNo"],
        row["Notified To"],
        row["Sent To"],
        row["Message"],
        row["Sent Time"],
      ]);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "notificationReport.xlsx"
    );
  };

  const exportCSV = () => {
    const header = "SNo,Notified To,Sent To,Message,Sent Time";
    const rows = data.map((row) =>
      [
        row["SNo"],
        row["Notified To"],
        row["Sent To"],
        row["Message"],
        row["Sent Time"],
      ].join(",")
    );
    const csvContent = [header, ...rows].join("\n");

    saveAs(
      new Blob([csvContent], { type: "text/csv;charset=utf-8;" }),
      "notificationReport.csv"
    );
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Notification Report", 14, 10);
    doc.autoTable({
      head: [["SNo", "Notified To", "Sent To", "Message", "Sent Time"]],
      body: data.map((row) => [
        row["SNo"],
        row["Notified To"],
        row["Sent To"],
        row["Message"],
        row["Sent Time"],
      ]),
    });
    doc.save("notificationReport.pdf");
  };

  // Pagination logic
    const totalEntries = reportData.length;
    const paginatedData = reportData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const renderFooter = () => {
    const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalEntries);

    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "8px 16px",
        }}
      >
        <div>{`Showing entries ${start} to ${end} of ${totalEntries}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pagination
            simple
            current={currentPage}
            pageSize={pageSize}
            total={totalEntries}
            onChange={(page) => setCurrentPage(page)}
          />
          <Select
            size="small"
            value={pageSize}
            onChange={(value) => {
              setPageSize(value);
              setCurrentPage(1);
            }}
            getPopupContainer={(triggerNode) => triggerNode.parentNode}
          >
            <Option value={10}>10 / page</Option>
            <Option value={20}>20 / page</Option>
            <Option value={30}>30 / page</Option>
            <Option value={50}>50 / page</Option>
          </Select>
        </div>
      </div>
    );
  };

  return (
    <div className="container">
      <div className="form-box" style={{marginTop:'5px'}}>
        <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 20 }}>
          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem label="Office" value={selectedOffice}>
              <TreeSelect
  style={{ width: "100%", height: "40px", border: "1px solid #ccc" }}        
          value={selectedOffice}
                dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                treeData={officeids}
                placeholder=""
                treeDefaultExpandAll
                showSearch
                onChange={(value) => setSelectedOffice(value)}
              />
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={5}>
            <FloatingFormItem label="From Date" value={fromDate}>
              <DatePicker
                value={fromDate}
                onChange={(date) => setFromDate(date)}
                format="YYYY-MM-DD"
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={5}>
            <FloatingFormItem label="To Date" value={toDate}>
              <DatePicker
                value={toDate}
                onChange={(date) => setToDate(date)}
                format="YYYY-MM-DD"
                style={{ width: "100%" }}
              />
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <FloatingFormItem
              label="Notification Type"
              value={notificationType}
            >
              <Select
                placeholder=""
                style={{ width: "100%" }}
                value={notificationType}
                onChange={(value) => setNotificationType(value)}
              
              >
                <Option value="Email">Email</Option>
                <Option value="SMS">SMS</Option>
                <Option value="OnScreen">OnScreen</Option>
              </Select>
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={2}>
            <Button
              type="primary"
              className="mdms-buttons"
              onClick={handleSubmit}
            >
              Submit
            </Button>
          </Col>
        </Row>
      </div>


{/* Export Buttons */}
      <div
        className="d-flex align-items-center"
        style={{
          marginLeft: "8px",
          marginBottom: "12px", // Extra space before the table
        }}
      >
        <Button
          size="sm"
          icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            borderRadius: 0,
            paddingLeft: 16,
            paddingRight: 16,
            height: "30px",
            marginRight: "8px",
          }}
          onClick={exportExcel}
        >
          Excel
        </Button>
        <Button
          size="sm"
          icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            borderRadius: 0,
            paddingLeft: 16,
            paddingRight: 16,
            height: "30px",
            marginRight: "8px",
          }}
          onClick={exportCSV}
        >
          CSV
        </Button>
        <Button
          size="sm"
          icon={<DownloadOutlined style={{ fontSize: "12px" }} />}
          style={{
            backgroundColor: "#3e5c76",
            borderColor: "#3e5c76",
            color: "white",
            borderRadius: 0,
            paddingLeft: 16,
            paddingRight: 16,
            height: "30px",
          }}
          onClick={exportPDF}
        >
          PDF
        </Button>
      </div>



      {/* Custom Table */}
      <Table
        className="custom-table"
        columns={columns}
        dataSource={paginatedData}
        rowKey={(record, index) => record.SNo || record.AccountNumber || index}
        pagination={false}
        scroll={{ x: "max-content" }}
        bordered
        loading={loading}
        footer={renderFooter}
      />

      {data.length > 0 && (
        <Space style={{ marginTop: 20 }}>
         
        </Space>
      )}
    </div>
  );
};

export default Notification;
