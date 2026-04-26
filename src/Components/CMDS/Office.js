import React, { useState, useEffect } from 'react';
import { TreeSelect, Spin, Row, Col } from 'antd';

const OfficeComponent = ({  onOfficeSelect }) => {
  const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";

  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [accessToken, setAccessToken] = useState('');

  const officeid = '/api/server2/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=pratyusha';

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

        // Get office hierarchy
        const headers = { 'Authorization': `Bearer ${tokenData.access_token}` };
        const officeRes = await fetch(officeid, { headers });
        const officeData = await officeRes.json();
        const transformedOfficeData = renameKeys([officeData.officetree], keyMap);
        
        setOfficeids(transformedOfficeData);
       // setSelectedOffice(transformedOfficeData[0]?.value);

        // Also trigger callback for initial value
        if (onOfficeSelect && transformedOfficeData[0]?.value) {
          onOfficeSelect(transformedOfficeData[0].value);
        }
      } catch (err) {
        console.error('Error fetching data:', err.message);
      } finally {
        setLoadingOffice(false);
      }
    };

    fetchTokenAndOffice();
  }, [onOfficeSelect]);

  // Handle change in selection
  const handleOfficeChange = (value) => {
    setSelectedOffice(value);
    if (onOfficeSelect) {
      onOfficeSelect(value); // pass value to parent
    }
  };

  return (
    <div style={{ padding: 20 }} className="container">
      {loadingOffice ? (
        <Spin tip="Loading Network Hierarchy Data..." />
      ) : (
        <div>
          <Row gutter={[16, 16]} wrap align="middle" style={{ marginBottom: 20 }}>
            <Col xs={3} sm={12} md={8}>
              <label style={{ fontWeight: 'bolder' }}>Office</label>
              <TreeSelect
                style={{ width: '100%', height:'50%' ,marginBlockStart:'2%'}}
                value={selectedOffice}
                dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                treeData={officeids}
                placeholder="Select Office"
                treeDefaultExpandAll
                showSearch
                onChange={handleOfficeChange}
              />
            </Col>
          </Row>
        </div>
      )}
    </div>
  );
};

export default OfficeComponent;
