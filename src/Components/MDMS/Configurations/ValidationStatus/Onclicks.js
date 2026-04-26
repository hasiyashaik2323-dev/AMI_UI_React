import React, { useState, useEffect } from "react";
import { Table, Alert, Spin, Pagination, Select } from "antd";
import { Button, Space } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";

const { Option } = Select;

const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

// Token fetch function
const getToken = async () => {
  const response = await fetch(tokenUrl, {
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

  const json = await response.json();
  return json.access_token;
};


// Format date to 'dd-MMM-yyyy' (e.g., '28-Aug-2025') for IMC only
const formatDateToAPIDate = (inputDate) => {
  const date = new Date(inputDate);
  const day = String(date.getDate()).padStart(2, "0");
  const monthShort = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();
  return `${day}-${monthShort}-${year}`;
};



const Onclicks = ({ clickedDate, selectedOffice, checkName, dataType }) => {
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!clickedDate || !selectedOffice || !checkName) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = await getToken();
        const formattedDate = checkName === "IMC" ? formatDateToAPIDate(clickedDate) : clickedDate;

        let apiUrl = "";

        if (checkName === "IEC") {
          apiUrl = `/api/server5/MDMS-0.0.1/WS/getValidationStatusEnergy_IECReport?CheckName=${checkName}&DataType=${dataType}&Date=${clickedDate}&OfficeId=${selectedOffice}&TOTAL_COUNT=1000&draw=2&length=10&start=0`;
        }
        else if (checkName === "AEC") {
          apiUrl = `/api/server5/MDMS-0.0.1/WS/getVEE_Energy_AEC_Report?CheckName=${checkName}&DataType=${dataType}&Date=${clickedDate}&OfficeId=${selectedOffice}`;
        }
        else if (checkName === "FORC") {
          apiUrl = `/api/server5/MDMS-0.0.1/WS/getValidationStatusEnergy_ForceReport?CheckName=${checkName}&DataType=${dataType}&Date=${clickedDate}&OfficeId=${selectedOffice}&TOTAL_COUNT=1000&draw=2&length=10&start=0`;
        }
        else if (checkName === "HLCC") {
          apiUrl = `/api/server5/MDMS-0.0.1/WS/getHLCC_DailyReport?CheckName=${checkName}&DataType=${dataType}&Date=${clickedDate}&OfficeId=${selectedOffice}&TOTAL_COUNT=10&draw=2&length=10&start=0`;
        }
        else if (checkName === "IMC") {

          apiUrl = `/api/server5/MDMS-0.0.1/WS/getValidationStatusEnergy_IMCReport?Date=${formattedDate}&OfficeId=${selectedOffice}&TOTAL_COUNT=10&draw=2&length=10&start=0`;
        }
        else if (checkName === "ZRC") {
          apiUrl = `/api/server5/MDMS-0.0.1/WS/getVEE_Energy_ZRC_Report?CheckName=${checkName}&DataType=${dataType}&Date=${clickedDate}&OfficeId=${selectedOffice}`;
        }
        else if (checkName === "EEC_CHK") {
          apiUrl = `/api/server5/MDMS-0.0.1/WS/getDLPExportEnergyComparisionCheck?Date=${clickedDate}&OfficeId=${selectedOffice}&TOTAL_COUNT=10&draw=2&length=10&start=0`;
        }
        else if (checkName === "INMC") {
          apiUrl = `/api/server5/MDMS-0.0.1/WS/getVEE_INMC_Report?CheckName=${checkName}&DataType=${dataType}&Date=${clickedDate}&OfficeId=${selectedOffice}&TOTAL_COUNT=10&draw=2&length=10&start=0`;
        }

        else if (checkName === "MIC") {
          apiUrl = `/api/server5/MDMS-0.0.1/WS/getVEE_MIC_Report?CheckName=${checkName}&DataType=${dataType}&Date=${clickedDate}&TOTAL_COUNT=10&draw=2&length=10&start=0`;
        }

        else {
          alert("Unknown checkName: " + checkName);
          return;
        }

        const response = await fetch(apiUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("API response:", apiUrl);
        const json = await response.json();
        console.log("API response:", json);

        if (json?.status && Array.isArray(json?.data)) {
          if (json.data.length === 0) {
            // alert(`No report data found for "${checkName}" on ${clickedDate}`);
            alert(`No report data found for "${checkName}" on ${formattedDate}`);

            setReportData([]);
          } else {
            setReportData(json.data);
          }
        } else {
          alert("No data returned from report.");
          setReportData([]);
        }
      } catch (err) {
        console.error("Error fetching report:", err);
        setError("Failed to fetch report.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clickedDate, selectedOffice, checkName, dataType]);

  // Columns (example: FORC only shown here for simplicity)





  const columnsAEC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Consumer Number", dataIndex: "AccountNumber", key: "AccountNumber" },
    { title: "Consumer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Sample Time", dataIndex: "SampleTime", key: "SampleTime" },
    { title: "Meter Time", dataIndex: "MeterTime", key: "MeterTime" },
    { title: "Active Energy Import (kWh)", dataIndex: "KW_IMP", key: "KW_IMP" },
    { title: "Active Energy Export (KWh)", dataIndex: "KW_EXP", key: "KW_EXP" },
    { title: "Apparent Energy Import (kVAh) ", dataIndex: "KvaImp", key: "KvaImp" },
    { title: "Apparent Energy Export (kVAh) ", dataIndex: "KvaExp", key: "KvaExp" },
  ];

  const columnsFORC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Account Number", dataIndex: "AccountNumber", key: "AccountNumber" },
    { title: "Customer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Sample Time", dataIndex: "SampleTime", key: "SampleTime" },
    { title: "Read Time", dataIndex: "MeterTime", key: "MeterTime" },
    { title: "Active Energy Import (kWh)", dataIndex: "ActiveEnergyImp", key: "ActiveEnergyImp" },
    { title: "Active Energy Export (kWh)", dataIndex: "ActiveEnergyExp", key: "ActiveEnergyExp" },
    { title: "Apparent Energy Import (kVAh)", dataIndex: "ApparEnergyImp", key: "ApparEnergyImp" },
    { title: "Apparent Energy Export (kVAh)", dataIndex: "ApparEnergyExp", key: "ApparEnergyExp" },
  ];

  const columnsHLCC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Consumer Number", dataIndex: "ConsumerNumber", key: "ConsumerNumber" },
    { title: "Customer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Address", dataIndex: "Address", key: "Address" },
    { title: "Meter Type", dataIndex: "MeterType", key: "MeterType" },
    { title: "Category", dataIndex: "CategoryName", key: "CategoryName" },
    { title: "Tariff", dataIndex: "Tariff", key: "Tariff" },
    { title: "Contracted Load", dataIndex: "ContractedLoad", key: "ContractedLoad" },
    { title: "Previous Day Read", dataIndex: "PrevDayRead", key: "PrevDayRead" },
    { title: "Present Day Read", dataIndex: "PresDayRead", key: "PresDayRead" },
    { title: "Present Consumption", dataIndex: "PresConsumption", key: "PresConsumption" },
    { title: "Load Percent", dataIndex: "LoadPercent", key: "LoadPercent" },
    { title: "Load Limit", dataIndex: "LoadLimit", key: "LoadLimit" },
    { title: "Threshold Value", dataIndex: "ThresholdValue", key: "ThresholdValue" },
    { title: "Status", dataIndex: "Status", key: "Status" },
  ];


  const columnsIEC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Account Number", dataIndex: "AccountNumber", key: "AccountNumber" },
    { title: "Customer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Sample Time", dataIndex: "SamplerTime", key: "SamplerTime" },
    { title: "Meter Time", dataIndex: "CurrBillDate", key: "CurrBillDate" },
    { title: "Active Energy Import(kWh)", dataIndex: "KwhImp", key: "KwhImp" },
    { title: "Active Energy Export(kWh)", dataIndex: "KwhExp", key: "KwhExp" },
    { title: "Apparent Energy Import(kVAh)", dataIndex: "KvaImp", key: "KvaImp" },
    { title: "Apparent Energy Export (kVAh)", dataIndex: "KvaExp", key: "KvaExp" },
    { title: "Meter Time", dataIndex: "PrevBillDate", key: "PrevBillDate" },
    { title: "Active Energy Import(kWh)", dataIndex: "PrevKwhImp", key: "PrevKwhImp" },
    { title: "Active Energy Export(kWh)", dataIndex: "PrevKwhExp", key: "PrevKwhExp" },
    { title: "Apparent Energy Import(kVAh)", dataIndex: "PrevKvaImp", key: "PrevKvaImp" },
    { title: "Apparent Energy Export(kVAh)", dataIndex: "PrevKvaExp", key: "PrevKvaExp" },
  ];


  const columnsIMC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Account Number", dataIndex: "AccountNo", key: "AccountNo" },
    { title: "Customer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
  ];

  const columnsZRC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Consumer Number", dataIndex: "AccountNumber", key: "AccountNumber" },
    { title: "Customer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Sample Time", dataIndex: "SampleTime", key: "SampleTime" },
    { title: "Meter Time", dataIndex: "MeterTime", key: "MeterTime" },
    { title: "Active Energy Import (kWh)", dataIndex: "KW_IMP", key: "KW_IMP" },
    { title: "Active Energy Export (kWh) ", dataIndex: "KW_EXP", key: "KW_EXP" },
    { title: "Apparent Energy Import (kVAh)", dataIndex: "KvaImp", key: "KvaImp" },
    { title: "Apparent Energy Export (kVAh)", dataIndex: "KvaExp", key: "KvaExp" },
  ];


  const columnsEEC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Circle", dataIndex: "Circle", key: "Circle" },
    { title: "Division", dataIndex: "Division", key: "Division" },
    { title: "Sub Division", dataIndex: "SubDivision", key: "SubDivision" },
    { title: "Substation", dataIndex: "Substation", key: "Substation" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "Feeder Code", dataIndex: "FeederCode", key: "FeederCode" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "DTR Code", dataIndex: "DTRCode", key: "DTRCode" },
    { title: "Consumer Number", dataIndex: "ConsumerNumber", key: "ConsumerNumber" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Meter Type", dataIndex: "MeterType", key: "MeterType" },
    { title: "Contracted Load", dataIndex: "ContractedLoad", key: "ContractedLoad" },
    { title: "Meter Date & Time", dataIndex: "Date", key: "Date" },
    { title: "Consumption (kWH Import)", dataIndex: "Consumption(kWh)", key: "Consumption(kWh)" },
    { title: "Consumption (kWH Export)", dataIndex: "Consumption(kVAh)", key: "Consumption(kVAh)" },
    { title: "Threshold", dataIndex: "Threshold", key: "Threshold" },
  ];

  const columnsINMC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Account Number", dataIndex: "AccountNo", key: "AccountNo" },
    { title: "Customer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Sample Time", dataIndex: "SampleTime", key: "SampleTime" },
    { title: "Meter Time", dataIndex: "MeterTime", key: "MeterTime" },
    { title: "Update Date", dataIndex: "UpdateDate", key: "UpdateDate" },
  ];

  const columnsMIC = [
    { title: "Sl. No.", dataIndex: "SNo", key: "SNo" },
    { title: "Office Name", dataIndex: "OfficeName", key: "OfficeName" },
    { title: "Substation Name", dataIndex: "SSName", key: "SSName" },
    { title: "Feeder Name", dataIndex: "FeederName", key: "FeederName" },
    { title: "DTR Name", dataIndex: "DTRName", key: "DTRName" },
    { title: "Account Number", dataIndex: "AccountNo", key: "AccountNo" },
    { title: "Customer Name", dataIndex: "CustomerName", key: "CustomerName" },
    { title: "Meter Number", dataIndex: "MeterNumber", key: "MeterNumber" },
    { title: "Sample Time", dataIndex: "SampleTime", key: "SampleTime" },
    { title: "Create Date", dataIndex: "CreateDate", key: "CreateDate" },
    { title: "Meter Time", dataIndex: "MeterTime", key: "MeterTime" },
  ];


  const columns =
    checkName === "AEC" ? columnsAEC
      : checkName === "FORC" ? columnsFORC
        : checkName === "HLCC" ? columnsHLCC
          : checkName === "IMC" ? columnsIMC
            : checkName === "ZRC" ? columnsZRC
              : checkName === "EEC_CHK" ? columnsEEC
                : checkName === "INMC" ? columnsINMC
                  : checkName === "MIC" ? columnsMIC
                    : columnsIEC;

  // Pagination logic
  const totalEntries = reportData.length;

  const paginatedData = reportData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );




  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const data = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });
    saveAs(data, `Report_${checkName}.xlsx`);
  };

  const exportToCSV = () => {
    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `Report_${checkName}.csv`);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const tableColumn = columns.map(col => col.title);
    const tableRows = reportData.map(data =>
      columns.map(col => data[col.dataIndex] || "")
    );

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      styles: { fontSize: 6 },
      margin: { top: 10 },
    });

    doc.save(`Report_${checkName}.pdf`);
  };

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
            getPopupContainer={triggerNode => triggerNode.parentNode}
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
    <div>
      {/* Loading Spinner */}
      {loading && (
        <div style={{ textAlign: "center", margin: "20px 0" }}>
          <Spin size="large" />
        </div>
      )}

      {/* Error */}
      {error && <Alert message={error} type="error" showIcon />}

      {/* Table */}
      {!loading && !error && (

        <>
          <Space style={{ marginBottom: 16 }}>
            <Button
              icon={<DownloadOutlined />}
              onClick={exportToExcel}
              style={{
                backgroundColor: "#3e5c76",
                color: "#fff",
                border: "none",
              }}
            >
              Excel
            </Button>
            <Button
              icon={<DownloadOutlined />}
              onClick={exportToCSV}
              style={{
                backgroundColor: "#3e5c76",
                color: "#fff",
                border: "none",
              }}
            >
              CSV
            </Button>
            <Button
              icon={<DownloadOutlined />}
              onClick={exportToPDF}
              style={{
                backgroundColor: "#3e5c76",
                color: "#fff",
                border: "none",
              }}
            >
              PDF
            </Button>
          </Space>



          <Table
            className="custom-table"
            columns={columns}
            dataSource={paginatedData}
            rowKey={(record, index) => record.SNo || record.AccountNumber || index}
            pagination={false}
            scroll={{ x: "max-content" }}
            bordered
            footer={renderFooter}
          />
        </>
      )}
    </div>
  );
};

export default Onclicks;
