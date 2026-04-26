import React, { useState, useEffect } from 'react';
// import './AlarmDetails.css';
import AlarmDetails from './AlarmDetailsGrid';
import { TreeSelect, Row , Col} from 'antd';
import * as ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { saveAs } from 'file-saver';
import FloatingFormItem from '../../Others/FloatingFormItem';


function AlarmFilters() {
  const [selectedOption, setSelectedOption] = useState('Today');
  const [checkedBoxes, setCheckedBoxes] = useState({
    feeder: false,
    dtr: false,
    consumer: true,
  });
  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [accessToken, setAccessToken] = useState('');
  const [gridData, setGridData] = useState([]);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [grid, setGrid] = useState(false);

  //fix the server
  const officeid =
    '/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik';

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
    title: 'title',
    children: 'children',
    value: 'value',
    code: 'code',
  };

  const getElementType = () => {
    let types = [];
    if (checkedBoxes.feeder) types.push('F');
    if (checkedBoxes.dtr) types.push('D');
    if (checkedBoxes.consumer) types.push('C');
    return types.join(',');
  };

  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';

  const fetchGridData = async () => {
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

      const dataResponse = await fetch(
        `/api/server5/MDMS-0.0.1/WS/Report/getAlarmDetailsGrid?Date=20230225&OfficeId=${selectedOffice}&TOTAL_COUNT=10&draw=2&length=10&start=0`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setGridData(responseData.data || []);
      if ((responseData.data || []).length === 0) {
        setLoadingStatus('Data Not Found');
      }
    } catch (err) {
      console.error(err.message);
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

        const headers = { Authorization: `Bearer ${tokenData.access_token}` };
        const officeRes = await fetch(officeid, { headers });
        const officeData = await officeRes.json();

        const transformedOfficeData = renameKeys(
          [officeData.officetree],
          keyMap
        );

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

  const handleOptionChange = (e) => {
    setSelectedOption(e.target.value);
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setCheckedBoxes((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSubmit = () => {
    setGrid(true);
    fetchGridData();
  };

  // Export Functions
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Alarm Data');

    worksheet.columns = [
      { header: 'SNo', key: 'SNo' },
      { header: 'Meter Number', key: 'Meter Id' },
      { header: 'Alarm Name', key: 'Alaram Name' },
      { header: 'Occurred Date and Time', key: 'Occured Date And Time' },
    ];

    worksheet.addRows(gridData || []);
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), 'AlarmDetails.xlsx');
  };

  const exportCSV = () => {
    if (!gridData || gridData.length === 0) return;
    const headers = ['SNo', 'Meter Id', 'Alaram Name', 'Occured Date And Time'];
    const csv = [
      headers.join(','),
      ...gridData.map((row) =>
        [
          row['SNo'],
          row['Meter Id'],
          row['Alaram Name'],
          row['Occured Date And Time'],
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'AlarmDetails.csv');
  };

  const exportPDF = () => {
    if (!gridData || gridData.length === 0) return;
    const doc = new jsPDF();
    doc.text('Alarm Details', 14, 15);
    doc.autoTable({
      startY: 20,
      head: [['SNo', 'Meter Number', 'Alarm Name', 'Occurred Date and Time']],
      body: gridData.map((row) => [
        row['SNo'],
        row['Meter Id'],
        row['Alaram Name'],
        row['Occured Date And Time'],
      ]),
    });
    doc.save('AlarmDetails.pdf');
  };       

  return (
    <div className="alarm-filter-wrapper">
  <Row gutter={[16, 16]} align="middle" justify="start" style={{display:'flex', justifyContent:'space-between', marginLeft:'30px', marginRight:'46px'}}>
    {/* Office TreeSelect */}
    <Col style={{ padding: '10px' } }>
    <FloatingFormItem label="Office" value={officeid}>
      
      <TreeSelect
        style={{ width: 200}}
        value={selectedOffice}
        dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
        treeData={officeids}
        placeholder="Select Office"
        treeDefaultExpandAll
        showSearch
        onChange={(value) => setSelectedOffice(value)}
      />
    </FloatingFormItem>

    </Col>

    {/* Date Options */}
   <Col>
  <div>
    <label style={{ marginRight: '10px', display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
      <input
        type="radio"
        value="Today"
        checked={selectedOption === 'Today'}
        onChange={handleOptionChange}
        style={{ display: 'none' }}
      />
      <span style={{
        height: '16px',
        width: '16px',
        borderRadius: '50%',
        border: '2px solid #3e5c76',
        marginRight: '5px',
        display: 'inline-block',
        position: 'relative',
      }}>
        {selectedOption === 'Today' && (
          <span style={{
            content: '""',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            height: '8px',
            width: '8px',
            borderRadius: '50%',
            backgroundColor: '#3e5c76',
          }} />
        )}
      </span>
      Today
    </label>

    <label style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
      <input
        type="radio"
        value="Seven"
        checked={selectedOption === 'Seven'}
        onChange={handleOptionChange}
        style={{ display: 'none' }}
      />
      <span style={{
        height: '16px',
        width: '16px',
        borderRadius: '50%',
        border: '2px solid #3e5c76',
        marginRight: '5px',
        display: 'inline-block',
        position: 'relative',
      }}>
        {selectedOption === 'Seven' && (
          <span style={{
            content: '""',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            height: '8px',
            width: '8px',
            borderRadius: '50%',
            backgroundColor: '#3e5c76',
          }} />
        )}
      </span>
      Last 7 Days
    </label>
  </div>
</Col>


    {/* Element Types */}
    <Col>
      <div>
        <label style={{ marginRight: '8px' }}>
          <input
            type="checkbox"
            name="feeder"
            checked={checkedBoxes.feeder}
            onChange={handleCheckboxChange}
                    style={{ accentColor: '#3e5c76' }}

          />{' '}
          Feeder
        </label>
        <label style={{ marginRight: '8px' }}>
          <input
            type="checkbox"
            name="dtr"
            checked={checkedBoxes.dtr}
            onChange={handleCheckboxChange}
                    style={{ accentColor: '#3e5c76' }}

          />{' '}
          DTR
        </label>
        <label>
          <input
            type="checkbox"
            name="consumer"
            checked={checkedBoxes.consumer}
            onChange={handleCheckboxChange}
                    style={{ accentColor: '#3e5c76' }}

          />{' '}
          Consumer
        </label>
      </div>
    </Col>

    {/* Submit Button */}
    <Col>
      <button
  onClick={handleSubmit}
  style={{
    padding: '4px 10px',
    fontSize: '12px',
    lineHeight: '1.5',
    marginBottom: '12px',
    backgroundColor: '#3e5c76',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  }}
>
  Submit
</button>


    </Col>
  </Row>

  {/* Grid + Export Buttons */}
  {grid && (
    <>
      <Row gutter={16}>
        
      </Row>


        <AlarmDetails
          date={selectedOption}
          ElemenType={getElementType()}
          officeId={selectedOffice}
        />
    </>
  )}
</div>

  );
}

export default AlarmFilters;
