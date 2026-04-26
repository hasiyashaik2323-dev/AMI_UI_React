import React, { useState, useEffect } from 'react';
import { TreeSelect, Select, Spin, Row, Col } from 'antd';
import DataAvailabilityTable from './Widgets/DataAvailabilityTable';
import EventAnalysisDashboard from './Widgets/EventAnalysisDashboard';
import AlarmGraph from './Widgets/AlarmGraph';
import CommunicationandNoncommunication from './Widgets/CommunicationandNoncommunication';
import ValidationScreen from './Widgets/ValidationScreen';
const { Option } = Select;
const MainDashboard = () => {
  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';

  const widgetConfig = [
    { id: "communication", priority: 3 },
    { id: "eventAnalysis", priority: 5 },
    { id: "alarmGraph", priority: 2 },
    { id: "dataAvailability", priority: 1 },
    { id: "validation", priority: 4 }
  ];

  // Map IDs to actual components
  const widgetMap = {
    communication: <CommunicationandNoncommunication />,
    eventAnalysis: <EventAnalysisDashboard />,
    alarmGraph: <AlarmGraph />,
    dataAvailability: <DataAvailabilityTable />,
    validation: <ValidationScreen />
  };

  const sortedWidgets = widgetConfig
  .sort((a, b) => a.priority - b.priority)
  .map((item) => ({
    id: item.id,
    component: widgetMap[item.id]
  }));

  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [loadingDependent, setLoadingDependent] = useState(false);
  const [selectedOffice, setSelectedOffice] = useState('100-0');
  const [accessToken, setAccessToken] = useState('');
  const [offiiceid, setOfficeid] = useState('');

  const officeid = '/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik';

  // Key transformer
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

  // Fetch token and office hierarchy
  useEffect(() => {
    const fetchTokenAndOffice = async () => {
      try {
        // Get access token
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
        console.log(tokenData.access_token);

        // Get office hierarchy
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

  return (
  <div className="container">

    <Row gutter={[16, 16]} wrap justify="center" align="middle" style={{ marginBottom: 6, marginTop: 0 }}>
      <Col xs={24} sm={12} md={8}>
        {loadingOffice ? (
          <Spin tip="Loading Network Hierarchy Data..." />
        ) : (
          <TreeSelect
            style={{ width: '80%', height: '10px' }}
            className="custom-treeselect"
            value={selectedOffice}
            dropdownStyle={{ maxHeight: 900, overflow: 'auto' }}
            treeData={officeids}
            placeholder="Select Office"
            treeDefaultExpandAll
            showSearch
            onChange={(value) => {
              setSelectedOffice(value);
            }}
          />
        )}
      </Col>
    </Row>

    {/* Always show these widgets/cards */}
    <Row gutter={[16, 16]}>
      {sortedWidgets.map((widget) => (
        <Col xs={24} md={12} key={widget.id}>
          <div className="dashboard-card">
            {React.cloneElement(widget.component, { selectedOffice })}
          </div>
        </Col>
      ))}
    </Row>
  </div>
);


};

export default MainDashboard;
