import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { TrashFill, Download, Search } from "react-bootstrap-icons";
import { Container, Row, Col, Button, Form } from "react-bootstrap";
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { Fragment,useState,useEffect } from 'react';

const ReLoadEventMapping = ({onNewTab}) => {
  const [eventData, setEventData] = useState();
  const [loadingStatus, setLoadingStatus] = useState('Data Loading');
  const [eventColDefs, setEventColDefs] = useState([
    { headerName: "", field: "checkbox", checkboxSelection: true, flex: 2, width: 100 },
    { headerName: "Protocol Name", field: "protocolName", flex: 4, filter: true },
    { headerName: "Event Short Code", field: "eventMCode", flex: 4, filter: true },
    { headerName: "Event Code", field: "eventCode", flex: 4, filter: true },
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
  const [evProfKey, setEvProfKey] = useState();
  const [evShCodeKey, setEvShCodeKey] = useState();
  const [evCodeKey,setEvCodeKey]=useState();
  //SERVICE CALL
  const tokenUrl = '/api/server3/UHES-0.0.1/oauth/token';
  const fetchEventGridData = async () => {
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

      const dataResponse = await fetch('/api/server3/UHES-0.0.1/WS/getAllFepEventMapping', {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setEventData(responseData.data);
      console.log('fetched service data:', (responseData.data));

    } catch (err) {
      setLoadingStatus('Data not found');
      console.error(err.message);
    }
  };
  useEffect(() => {
    fetchEventGridData();
  }, []);

  const exportCSV = () => {
    const csvData = eventData.map(row => ({
      ProtocolName: row.protocolName,
      EventShortCode: row.eventMCode,
      EventCode: row.eventCode
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'EventMapping.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Event Mapping Data');
    const headers = Object.keys(eventData[0] || {});
    const title = worksheet.addRow([`Event Mapping Data`]);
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

    eventData.forEach(row => {
      worksheet.addRow(Object.values(row));
    });

    worksheet.autoFilter = {
      from: 'A2',
      to: `${String.fromCharCode(64 + headers.length)}2`
    };

    headers.forEach((header, index) => {
      const maxLength = Math.max(
        header.length,
        ...eventData.map(row => row[header] ? row[header].toString().length : 0)
      );
      worksheet.getColumn(index + 1).width = maxLength + 2;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `EventMapping.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["Protocol Name","Event Short Code", "Event Code"];
    const tableRows = [];

    eventData.forEach(row => {
      tableRows.push([row.protocolName, row.eventMCode, row.eventCode]);
    });

    doc.autoTable(tableColumn, tableRows);
    doc.save('EventMapping.pdf');
  };
  const exportXML = () => {
    if (!eventData || eventData.length === 0) {
      alert("No data available to export.");
      return;
    }
  
    let xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n<EventMappings>\n`;
  
    eventData.forEach(row => {
      xmlContent += `  <EventMapping>\n`;
      xmlContent += `    <ProtocolName>${row.protocolName}</ProtocolName>\n`;
      xmlContent += `    <EventShortCode>${row.eventMCode}</EventShortCode>\n`;
      xmlContent += `    <EventCode>${row.eventCode}</EventCode>\n`;
      xmlContent += `  </EventMapping>\n`;
    });
  
    xmlContent += `</EventMappings>`;
  
    const blob = new Blob([xmlContent], { type: 'application/xml' });
    saveAs(blob, 'EventMapping.xml');
  };

  const searchData = () => {
    if (evProfKey==="" && evShCodeKey === "" && evCodeKey === "") {
      setEventData(eventData);
    } else {
      const filteredData = eventData.filter((row) =>
        Object.values(row).some((val) =>
          String(val).includes(evProfKey) ||
          String(val).includes(evShCodeKey) ||
          String(val).includes(evCodeKey)
        )
      );
      setEventData(filteredData);
    }
  }

  return (
    <Fragment>
      {
        eventData ? (
          <Container fluid className="p-1">
            <Row className="m-1">
              <Col xs={10} lg={6} className="d-flex justify-content-start gap-1">
                <Form.Group>
                  <Form.Control type="text" placeholder='protocolname' value={evProfKey} onChange={(e) => setEvProfKey(e.target.value)} />
                </Form.Group>
                <Form.Group>
                  <Form.Control type="text" placeholder='eventshortcode' value={evShCodeKey} onChange={(e) => setEvShCodeKey(e.target.value)} />
                </Form.Group>
                <Form.Group>
                  <Form.Control type="text" placeholder="eventcode" value={evCodeKey} onChange={(e) => setEvCodeKey(e.target.value)} />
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
                    rowData={eventData}
                    columnDefs={eventColDefs}
                    pagination={true}
                    paginationPageSize={5}
                    paginationPageSizeSelector={[5, 10, 15, 20]}
                  />
                </div>
              </Col>
            </Row>
            <Row className='mt-1 mr-1'>
              <Col xs={12} className="d-flex justify-content-end ">
                <span><Download color="black" size="10" /></span>
                <span className="text-primary" onClick={exportCSV}>CSV</span> |
                <span className="text-primary" onClick={exportExcel}>Excel</span> |
                <span className="text-primary" onClick={exportXML}>XML</span> |
                <span className="text-primary" onClick={exportPDF}>PDF</span>
              </Col>
            </Row>
            <Row className="m-1 mt-0">
              <Col xs={10} lg={4}>
                <Button size="sm" style={{backgroundColor:'#5cb0e7',borderColor:'#5cb0e7'}} onClick={onNewTab}>NEW</Button>
              </Col>
            </Row>
          </Container>
        ) :
          (
            <Row className='m-1'>
              <Col md={10} className="text-center text-danger mx-auto m-2 fs-5">
                {loadingStatus}
              </Col>
            </Row>
          )
      }
    </Fragment>
  );
}

export default ReLoadEventMapping;