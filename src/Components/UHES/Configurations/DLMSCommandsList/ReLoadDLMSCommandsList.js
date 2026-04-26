import { Fragment, useEffect, useState } from "react";
import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { TrashFill, Download, Search } from "react-bootstrap-icons";
import { Container, Row, Col, Button, Form } from "react-bootstrap";
import { saveAs } from 'file-saver';
import 'jspdf-autotable';
import jsPDF from 'jspdf';
import ExcelJS from 'exceljs';

const ReLoadDLMSCommandsList = ({ onDLMSCommandName, onNewTab }) => {
  const [commandData, setCommandData] = useState();
  const [loadingStatus, setLoadingStatus] = useState('Data Loading');
  const [commandColDefs, setCommandColDefs] = useState([
    { headerName: "", field: "checkbox", checkboxSelection: true, flex: 2, width: 100 },
    {
      headerName: "Meter Manufacture", field: "MTR_MAKE", flex: 4, filter: true,
      cellStyle: { color: 'blue' },
      onCellClicked: (params) => {
        onDLMSCommandName(params.data)
      }
    },
    {
      headerName: "Meter Type", field: "MTR_TYPE", flex: 4, filter: true
    },
    {
      headerName: "",
      field: "actions",
      cellRenderer: (params) => {
        return (
          <span
            style={{ cursor: "pointer" }}
            title="Delete Row"
          >
            <TrashFill color="red" size="20" />
          </span>
        );
      },
      flex: 2
    }
  ]);
  const [meterMnfKey, setMeterMnfKey] = useState();
  const [meterTypeKey, setMeterTypeKey] = useState();
  //SERVICE CALL
  const tokenUrl = '/api/server3/UHES-0.0.1/oauth/token';
  const fetchCommandGridData = async () => {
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
      const accessToken = tokenData.access_token;

      const dataResponse = await fetch('/api/server3/UHES-0.0.1/WS/getOBISCodeListwithDistintMeterMakeAndMeterType', {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setCommandData((responseData.data) || []);
      console.log('fetched service data:', (responseData.data));

    } catch (err) {
      setLoadingStatus('Data not found');
      console.error(err.message);
    }
  };
  useEffect(() => {
    fetchCommandGridData();
  }, []);
  const exportCSV = () => {
    const csvData = commandData.map(row => ({
      METERMANUFACTURE: row.MTR_MAKE,
      METERTYPE: row.MTR_TYPE
      }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'DLMSCOMMANDSLIST.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('DLMS COMMANDS LIST');
    const headers = Object.keys(commandData[0] || {});
    const title = worksheet.addRow([`DLMS COMMANDS LIST`]);
    title.font = { bold: true, size: 16, color: { argb: 'FFFF00' } };
    title.alignment = { horizontal: 'center' };
    worksheet.mergeCells('A1', `${String.fromCharCode(64 + headers.length)}1`);

    const headerRow = worksheet.addRow(headers);

    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFADD8E6' },
      };
    });

    commandData.forEach(row => {
      worksheet.addRow(Object.values(row));
    });

    worksheet.autoFilter = {
      from: 'A2',
      to: `${String.fromCharCode(64 + headers.length)}2`
    };

    headers.forEach((header, index) => {
      const maxLength = Math.max(
        header.length,
        ...commandData.map(row => row[header] ? row[header].toString().length : 0)
      );
      worksheet.getColumn(index + 1).width = maxLength + 2;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `DLMSCOMMANDSLIST.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["METERMANUFACTURE", "METERTYPE"];
    const tableRows = [];

    commandData.forEach(row => {
      tableRows.push([row.MTR_MAKE, row.MTR_TYPE]);
    });

    doc.autoTable(tableColumn, tableRows);
    doc.save('DLMSCOMMANDSLIST.pdf');
  };
  const exportXML = () => {
    if (!commandData || commandData.length === 0) {
      alert("No data available to export.");
      return;
    }

    let xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n<DLMSCommandsList>\n`;

    commandData.forEach(row => {
      xmlContent += `  <DLMSCommands>\n`;
      xmlContent += `    <MeterManufacture>${row.MTR_MAKE}</MeterManufacture>\n`;
      xmlContent += `    <MeterType>${row.MTR_TYPE}</MeterType>\n`;
      xmlContent += `  </DLMSCommands>\n`;
    });

    xmlContent += `</DLMSCommands>`;

    const blob = new Blob([xmlContent], { type: 'application/xml' });
    saveAs(blob, 'DLMSCOMMANDSLIST.xml');
  };
  const searchData = () => {
    if (meterMnfKey == "" && meterTypeKey == "") {
      setCommandData(commandData);
    } else {
      let filteredData = [];
      if (meterTypeKey != "" && meterMnfKey != "") {
        filteredData = commandData.filter((row) =>
          Object.values(row).some((val) =>
            String(val).includes(meterMnfKey) &&
            String(val).includes(meterTypeKey)
          )
        );
      }
      else {
        filteredData = commandData.filter((row) =>
          Object.values(row).some((val) =>
            String(val).includes(meterMnfKey) ||
            String(val).includes(meterTypeKey)
          )
        );
      }
      console.log('filtered data:', filteredData);
      setCommandData(filteredData);
      setMeterMnfKey('');
      setMeterTypeKey('');
    }
  }
  return (
    <Fragment>
      {
        commandData ? (
          <Container fluid className="p-1">
            <Row className="m-1">
              <Col xs={10} lg={6} className="d-flex justify-content-start gap-1">
                <Form.Group>
                  <Form.Control type="text" placeholder='metermanufacture' value={meterMnfKey} onChange={(e) => setMeterMnfKey(e.target.value)} />
                </Form.Group>
                <Form.Group>
                  <Form.Control type="text" placeholder="metertype" value={meterTypeKey} onChange={(e) => setMeterTypeKey(e.target.value)} />
                </Form.Group>
                <Search color="blue" size="15" onClick={searchData} className='my-auto ml-1' />
              </Col>
            </Row>
            <Row className="m-1">
              <Col xs={12} className="mx-auto">
                <div
                  className="ag-theme-quartz"
                  style={{ height: 300, width: "100%" }}
                >
                  <AgGridReact
                    rowData={commandData}
                    columnDefs={commandColDefs}
                    pagination={true}
                    paginationPageSize={5}
                    paginationPageSizeSelector={[5, 10, 15, 20]}
                  />
                </div>
              </Col>
            </Row>
            <Row className="mt-1 mr-1">
              <Col xs={12} className="d-flex justify-content-end mt-2">
                <span><Download color="black" size="10" /></span>
                <span className="text-primary" onClick={exportCSV}>CSV</span> |
                <span className="text-primary" onClick={exportExcel}>Excel</span> |
                <span className="text-primary" onClick={exportXML}>XML</span> |
                <span className="text-primary" onClick={exportPDF}>PDF</span>
              </Col>
            </Row>
            <Row className="m-1 mt-0">
              <Col xs={10} lg={4}>
                <Button size="sm" onClick={onNewTab} style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }}>NEW</Button>
              </Col>
            </Row>
          </Container>
        ) :
          (
            <Row>
              <Col md={10} className="text-center text-danger mx-auto m-2 fs-5">
                {loadingStatus}
              </Col>
            </Row>
          )
      }
    </Fragment>
  );
}

export default ReLoadDLMSCommandsList;