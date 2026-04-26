import React, { useEffect, useState } from "react";
import { Form, Input, Select, Button, Row, Col, Alert } from "antd";
import FloatingFormItem from "../../Others/FloatingFormItem";

const { Option } = Select;

const AlarmMasterCreation = ({ onCancel }) => {
  const [alarmType, setAlarmType] = useState("");
  const [alarmCode, setAlarmCode] = useState("");
  const [alarmName, setAlarmName] = useState("");
  const [alarmDescription, setAlarmDescription] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [existingAlarms, setExistingAlarms] = useState([]);
  const [alertMsg, setAlertMsg] = useState("");

  const tokenUrl = "/api/server4/MDMS-0.0.1/oauth/token";
  const dataUrl = "/api/server4/MDMS-0.0.1/WS/getAllAlarams";
  const saveUrl = "/api/server4/MDMS-0.0.1/WS/saveAlarmMaster";

  useEffect(() => {
    const init = async () => {
      try {
        const token = await fetchAccessToken();
        setAccessToken(token);

        const resp = await fetch(dataUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await resp.json();
        if (resp.ok && Array.isArray(json.data)) {
          setExistingAlarms(json.data);
        } else {
          console.error("Failed to load existing alarms", json);
        }
      } catch (err) {
        console.error("Init failed:", err);
      }
    };
    init();
  }, []);

  const fetchAccessToken = async () => {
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
  };

  const handleSave = async () => {
    setAlertMsg("");

    const duplicate = existingAlarms.find(
      (a) => a.alarmName?.trim()?.toLowerCase() === alarmName.trim().toLowerCase()
    );
    if (duplicate) {
      setAlertMsg(`Alarm name "${alarmName}" already exists!`);
      return;
    }

    const payload = {
      alarmType,
      alarmCode,
      alarmName,
      alarmDescription,
      userid: "Admin",
    };

    try {
      const resp = await fetch(saveUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) throw new Error("Save failed");
      await resp.json();
      onCancel();
    } catch (err) {
      console.error("Error saving:", err);
      setAlertMsg("Error saving alarm.");
    }
  };


  return (
    <div style={{ padding: "16px" }}>
      {alertMsg && (
        <Alert
          message={alertMsg}
          type="warning"
          closable
          onClose={() => setAlertMsg("")}
          style={{ marginBottom: "16px" }}
        />
      )}
      <Form layout="vertical">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="Alarm Type" value={alarmType}>
              <Select
                value={alarmType}
                onChange={setAlarmType}
                placeholder=""
                
              >
              <Option value="NA">NA</Option>
              <Option value="critical">Critical</Option>
              <Option value="non-critical">Non-Critical</Option>
              </Select>
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="Alarm Name" value={alarmName}>
              <Input
                value={alarmName}
                
                onChange={(e) => {
                  const name = e.target.value;
                  setAlarmName(name);
                  const duplicate = existingAlarms.find(
                    (a) =>
                      a.alarmName?.trim()?.toLowerCase() === name.trim().toLowerCase()
                  );
                  if (duplicate) {
                    setAlertMsg(`Alarm name "${name}" already exists!`);
                  } else {
                    setAlertMsg("");
                  }
                }}
              />
            </FloatingFormItem>
          </Col>

          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="Alarm Code" value={alarmCode}>
              <Input
                value={alarmCode}
                
                onChange={(e) => setAlarmCode(e.target.value)}
              />
            </FloatingFormItem>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <FloatingFormItem label="Alarm Description" value={alarmDescription}>
              <Input
                value={alarmDescription}
                
                onChange={(e) => setAlarmDescription(e.target.value)}
              />
            </FloatingFormItem>
          </Col>

          <Col span={8} style={{display:'flex',justifyContent:'flex-start', gap:'10px', marginTop:'3px'}}>
              <Button
                style={{ backgroundColor: '#3e5c76', borderColor: '#3e5c76', color: 'white' }}

                type="primary"
                onClick={handleSave}
                disabled={!(alarmType && alarmName && alarmCode && alarmDescription)}
              >
                Save
              </Button>
              <Button
  style={{
    borderColor: '#3e5c76',
    color: '#3e5c76'
  }}
  onClick={onCancel}
>
  Cancel
</Button>

          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default AlarmMasterCreation;