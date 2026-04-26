import { Fragment, useState, useEffect } from "react";
import { TreeSelect, DatePicker, Table, Pagination } from 'antd';
import { Container, Form, Button, Row, Col } from 'react-bootstrap';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import ExcelJS from 'exceljs';
import dayjs from "dayjs";
import { DownloadOutlined } from '@ant-design/icons';
import FloatingFormItem from "../Others/FloatingFormItem";

const DailyBillingEstimation = () => {
  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [loadingStatus, setLoadingStatus] = useState();
  const [accessToken, setAccessToken] = useState('');
  const [fromDate, setFromDate] = useState(dayjs());
  const [fromDateString, setFromDateString] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Single source of truth for pagination (current, pageSize, total)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  const columns = [
    { title: 'SNo', dataIndex: 'SNo', key: 'SNo' },
    { title: 'Office', dataIndex: 'Office', key: 'Office' },
    { title: 'Meter Number', dataIndex: 'MeterNumber', key: 'MeterNumber' },
    { title: 'Consumer Number', dataIndex: 'Consumer Number', key: 'Consumer Number' },
    { title: 'Consumer Name', dataIndex: 'Consumer Name', key: 'Consumer Name' },
    { title: 'Meter Type', dataIndex: 'METERTYPE', key: 'METERTYPE' },
    { title: 'Meter Category', dataIndex: 'Meter Category', key: 'Meter Category' },
    { title: 'Contracted Load', dataIndex: 'Contracted Load', key: 'Contracted Load' },
    { title: 'Active Energy Import', dataIndex: 'Active Energy', key: 'Active Energy' },
    { title: 'Apparent Energy Import', dataIndex: 'Apparent Energy', key: 'Apparent Energy' },
    { title: 'Active Energy Export', dataIndex: 'Active Energy Export(kWh_Exp)', key: 'Active Energy Export(kWh_Exp)' },
    { title: 'Apparent Energy Export', dataIndex: 'Apparent Energy Export(kVA_Exp)', key: 'Apparent Energy Export(kVA_Exp)' },
    { title: 'Average Pf', dataIndex: 'Average Pf', key: 'Average Pf' },
  ];

  useEffect(() => {
    const today = dayjs();
    setFromDate(today);
    setFromDateString(today.format("YYYYMMDD"));
  }, []);

  const officeid = '/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik';
  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';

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

  const keyMap = { title: "title", children: "children", value: "value", code: "code" };

  /**
   * fetchGridData: fetches a single page and keeps pagination state in sync.
   * Important behaviour changes compared to original:
   *  - updates pagination.current & pagination.pageSize so UI and footer use same source
   *  - calculates "total" robustly from multiple possible fields returned by backend
   *  - footer range is computed from data.length (start + data.length - 1), so "1 to 1 of 1" works
   */
  const fetchGridData = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const tokenResponse = await fetch(tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'password',
          username: 'Admin',
          password: 'Admin@123',
          client_id: 'fooClientId',
          client_secret: 'secret',
        }),
      });
      if (!tokenResponse.ok) throw new Error('Failed to authenticate');
      const tokenData = await tokenResponse.json();
      setAccessToken(tokenData.access_token);

      const dataResponse = await fetch(
        `/api/server5/MDMS-0.0.1/WS/Exception/getDailyBillingEstimationReport?Date=${fromDateString}&Office=${selectedOffice}&draw=${page}&length=${pageSize}&TOTAL_COUNT=1&start=${(page - 1) * pageSize}`,
        { headers: { Authorization: `Bearer ${tokenData.access_token}` } }
      );
      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();

      const fetchedData = responseData.data || [];

      // determine total from likely fields. fallback to fetchedData.length
      const total = responseData.totalCount ?? responseData.recordsTotal ?? responseData.total ?? fetchedData.length ?? 0;

      setData(fetchedData);

      // keep pagination state in sync
      setPagination({ current: page, pageSize, total });

      // show friendly messages
      if (fetchedData.length === 0) setLoadingStatus('Data Not Found');
      else setLoadingStatus('');
    } catch (err) {
      console.error(err.message);
      setLoadingStatus('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchTokenAndOffice = async () => {
      try {
        const tokenResponse = await fetch(tokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            grant_type: 'password',
            username: 'Admin',
            password: 'Admin@123',
            client_id: 'fooClientId',
            client_secret: 'secret',
          }),
        });
        if (!tokenResponse.ok) throw new Error('Failed to authenticate');
        const tokenData = await tokenResponse.json();
        setAccessToken(tokenData.access_token);
        const headers = { 'Authorization': `Bearer ${tokenData.access_token}` };
        const officeRes = await fetch(officeid, { headers });
        const officeData = await officeRes.json();
        const transformedOfficeData = renameKeys([officeData.officetree], keyMap);
        setOfficeids(transformedOfficeData);
        setSelectedOffice(transformedOfficeData[0]?.value);
      } catch (err) {
        console.error('Error fetching data:', err.message);
      } finally {
        setLoadingOffice(false);
      }
    };
    fetchTokenAndOffice();
  }, []);

  const fetchAllData = async () => {
    const page = 1;
    const pageSize = 5000000;

    try {
      const res = await fetch(
        `/api/server5/MDMS-0.0.1/WS/Report/getDataAvailabilityReport?Date=${fromDateString}&OfficeId=${selectedOffice}&draw=${page}&length=max&start=${(page - 1) * pageSize}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!res.ok) throw new Error('Failed to fetch full data');
      const json = await res.json();
      return json.data || [];
    } catch (err) {
      console.error('Export error:', err);
      return [];
    }
  };

  const exportCSV = async () => {
    const fullData = await fetchAllData();
    const headers = columns.map(col => col.title);

    // Determine exact max width for each column (header or data)
    const colWidths = columns.map((col, i) => {
      const maxDataLength = Math.max(
        ...fullData.map(row => String(row[col.dataIndex] ?? '').length)
      );
      return Math.max(headers[i].length, maxDataLength); // exact max
    });

    // Pad each value to match max column width
    const padValue = (val, width) => `"${String(val ?? '').padEnd(width, ' ')}"`;

    // Pad headers
    const paddedHeaders = headers.map((h, i) => padValue(h, colWidths[i]));

    // Pad data rows
    const paddedRows = fullData.map(row =>
      columns.map((col, i) => padValue(row[col.dataIndex], colWidths[i])).join(',')
    );

    const csvContent = [paddedHeaders.join(','), ...paddedRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'DailyBillingEstimation.csv');
  };

  const exportExcel = async () => {
    const fullData = await fetchAllData();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('DATA AVAILABILITY REPORT');

    const headers = columns.map(col => col.title);

    // Current date in DD-MMM-YYYY format
    const formattedDate = dayjs().format("DD-MMM-YYYY");

    // Title Row with date
    const titleRow = worksheet.addRow([`Daily Billing Estimation on ${formattedDate}`]);
    titleRow.font = { bold: false, size: 11 };

    // Merge cells for title
    const mergeRange = `A1:${String.fromCharCode(64 + headers.length)}1`;
    worksheet.mergeCells(mergeRange);

    // Ensure center alignment for merged title
    worksheet.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };

    // Header Row (no bold)
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: false }; // no bold for headers
    headerRow.eachCell((cell) => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' }; // center align headers
    });

    // Data Rows (center aligned)
    fullData.forEach(row => {
      const newRow = worksheet.addRow(columns.map(col => row[col.dataIndex] ?? ''));
      newRow.eachCell((cell) => {
        cell.alignment = { horizontal: 'center', vertical: 'middle' }; // center align data
      });
    });

    // Set fixed column width
    worksheet.columns.forEach((column) => {
      column.width = 22;
    });

    // Export file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'DailyBillingEstimation.xlsx');
  };

  const exportPDF = async () => {
    const fullData = await fetchAllData();
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "A4" });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Format date as DD-MMM-YYYY
    const formattedDate = dayjs().format("DD-MMM-YYYY");

    // Title with date
    doc.setFontSize(9);
    doc.text(`Daily Billing Estimation on ${formattedDate}`, pageWidth / 2, 30, { align: "center" });

    const headers = columns.map(col => col.title);
    const rows = fullData.map(row => columns.map(col => row[col.dataIndex] ?? ''));

    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 50,
      styles: { fontSize: 8, cellPadding: 3, lineColor: [200, 200, 200], lineWidth: 0.5 },
      headStyles: {
        fillColor: [62, 92, 118], // #3e5c76
        textColor: [255, 255, 255],
        halign: 'center',
        lineColor: [200, 200, 200],
        lineWidth: 0.5
      },
      bodyStyles: { halign: 'center' },
      theme: 'grid',
      margin: { left: 40, right: 40 }, // Equal margins
      tableWidth: pageWidth - 80,      // 40 left + 40 right
      didDrawPage: function () {
        const now = new Date();
        const pageNo = "Page No: " + doc.internal.getNumberOfPages();
        const generatedDate = dayjs(now).format("DD-MMM-YYYY HH:mm");
        doc.setFontSize(8);
        doc.text(pageNo, pageWidth - 50, pageHeight - 10);
        doc.text(`Generated on: ${generatedDate}`, 40, pageHeight - 10);
      },
    });

    doc.save('DailyBillingEstimation.pdf');
  };

  // compute displayed start/end indexes for footer using data.length
  const startIndex = (data.length === 0 || pagination.total === 0) ? 0 : (pagination.current - 1) * pagination.pageSize + 1;
  const endIndex = (data.length === 0 || pagination.total === 0) ? 0 : startIndex + data.length - 1;

  return (
    <Fragment>
      <Container fluid>
        <Form className="m-1" style={{ padding: "16px",marginLeft:"5px", marginRight:"50px" }}>
        <Row className="m-1 align-items-end">
        <Col
          xs={12}
          lg={3}
          className="mb-2"
          style={{ maxWidth: "250px",marginLeft:"-13px" }} // shifted slightly left
        >      
              <FloatingFormItem
                label={<span><span style={{ color: 'red' }}>*</span> Office</span>}
                value={selectedOffice}
              >
                <TreeSelect
                  style={{ width: '100%' }}
                  value={selectedOffice}
                  dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                  treeData={officeids}
                  placeholder=""
                  treeDefaultExpandAll
                  showSearch
                  onChange={(value) => setSelectedOffice(value)}
                />
              </FloatingFormItem>
            </Col>

            <Col xs={12} lg={3} className="mb-2" style={{ maxWidth: "250px" }}>
              <FloatingFormItem
                label={<><span className="text-danger">*</span> Date</>}
                value={fromDate}
                style={{ width: "100%" }}
              >
                <DatePicker
                  value={fromDate}
                  onChange={(date) => {
                    setFromDate(date);
                    setFromDateString(date ? dayjs(date).format("YYYYMMDD") : "");
                  }}
                  format="DD-MMM-YYYY"
                  placeholder=""
                  style={{
                    width: "100%",
                    height: 40,
                  }}
                  disabledDate={(current) => current && current > dayjs().endOf("day")}
                />
              </FloatingFormItem>
            </Col>

            <Col xs={12} lg={2} className="mb-3 d-flex align-items-center">
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  setLoadingStatus('Loading Data');
                  // use pagination.pageSize as current pageSize
                  fetchGridData(1, pagination.pageSize);
                }}
                className="mdms-button"
                style={{marginTop:5,width: "80%"}}
              >
                Submit
              </Button>
            </Col>
          </Row>
        </Form>

        {data.length > 0 ? (
          <div>
            <div
              className="d-flex justify-content-between align-items-center px-2 my-2 flex-wrap"
              style={{ marginTop: 0 }}
            >
              <div
                className="d-flex align-items-center"
                style={{ marginLeft: 13, marginTop: "-10px" }}
              >
                <Button size="small" style={buttonStyle} onClick={exportExcel}>
                  <DownloadOutlined style={{ fontSize: "12px", marginRight: "4px" }} /> Excel
                </Button>
                <Button size="small" style={buttonStyle} onClick={exportCSV}>
                  <DownloadOutlined style={{ fontSize: "12px", marginRight: "4px" }} /> CSV
                </Button>
                <Button size="small" style={buttonStyle} onClick={exportPDF}>
                  <DownloadOutlined style={{ fontSize: "12px", marginRight: "4px" }} /> PDF
                </Button>
              </div>
            </div>

            <Row>
              <div style={{ width: "100%" , marginLeft: 13, marginRight: 15, paddingRight: 33, paddingLeft: 19 }}>
                <div className="table-wrapper-with-footer">
                  <Table
                    columns={columns}
                    dataSource={data}
                    rowKey="SNo"
                    bordered
                    size="small"
                    pagination={false}
                    className="custom-pagination-table"
                    scroll={{ x: "max-content" }}
                    loading={loading}
                  />

                  {/* Custom footer below table */}
                  <div className="custom-footer">
                    <div className="footer-left">
                      Showing Entities {startIndex} to {endIndex} of {pagination.total}
                    </div>

                    <div className="footer-right">
                      <Pagination
                        current={pagination.current}
                        pageSize={pagination.pageSize}
                        total={pagination.total}
                        showSizeChanger
                        simple
                        showLessItems
                        pageSizeOptions={['10', '20', '30', '50']}
                        onChange={(page, size) => fetchGridData(page, size)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Row>
          </div>
        ) : (
          <Row>
            <Col md={10} className="text-center text-danger mx-auto m-2">
              {loadingStatus}
            </Col>
          </Row>
        )}
      </Container>
    </Fragment>
  );
};

const buttonStyle = {
  backgroundColor: '#3e5c76',
  borderColor: '#3e5c76',
  color: 'white',
  borderRadius: 0,
  paddingLeft: 16,
  paddingRight: 16,
  height: "30px",
  marginRight: "8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export default DailyBillingEstimation;
