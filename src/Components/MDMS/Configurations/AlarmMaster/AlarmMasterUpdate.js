import { useState, useEffect, Fragment } from "react";
import { Form, Row, Col, Input, Button, Select, Spin, message } from "antd";
import FloatingFormItem from "../../Others/FloatingFormItem";

const { Option } = Select;

const AlarmMasterUpdate = ({ data, onCancel }) => {
  const [alarmType, setAlarmType] = useState("");
  const [alarmCode, setAlarmCode] = useState("");
  const [alarmName, setAlarmName] = useState("");
  const [alarmDescription, setAlarmDescription] = useState("");
  const [loading, setLoading] = useState(true);

  const tokenUrl = "/api/server4/MDMS-0.0.1/oauth/token";
  const detailUrl = `/api/server4/MDMS-0.0.1/WS/getAlaramsById?Id=${data}`;
  const updateUrl = "/api/server4/MDMS-0.0.1/WS/updateAlarmMaster";

  // Fetch Access Token
  const fetchAccessToken = async () => {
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

    if (!response.ok) throw new Error("Failed to authenticate");
    const data = await response.json();
    return data.access_token;
  };

  // Fetch Alarm Details
  const fetchAlarmDetails = async (token) => {
    const response = await fetch(detailUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to fetch alarm details");
    const result = await response.json();
    return result.data;
  };

  // Load data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const token = await fetchAccessToken();
        const alarm = await fetchAlarmDetails(token);
        setAlarmType(alarm.alarmType || "");
        setAlarmCode(alarm.alarmCode || "");
        setAlarmName(alarm.alarmName || "");
        setAlarmDescription(alarm.alarmDescription || "");
      } catch (err) {
        message.error(err.message || "Error fetching data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [data]);

  // Update
  const handleUpdate = async () => {
    try {
      setLoading(true);
      const token = await fetchAccessToken();
      const payload = {
        id: data,
        alarmCode,
        alarmDescription,
        alarmName,
        alarmType,
        userid: "Admin",
      };
      const response = await fetch(updateUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update alarm");
      }

      message.success("Alarm master updated successfully!");
      onCancel();
    } catch (err) {
      message.error(err.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "2rem" }}>
        <Spin size="large" />
      </div>
    );
  }

 return (
  <Fragment>
    <div style={{ padding: '15px' }}>

    <Form layout="vertical">
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8}>
          <FloatingFormItem label="Alarm Type" value={alarmType}>
            <Select value={alarmType} onChange={setAlarmType} placeholder="Select Type">
              <Option value="critical">Critical</Option>
              <Option value="non-critical">Non-Critical</Option>
              <Option value="NA">NA</Option>
            </Select>
          </FloatingFormItem>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <FloatingFormItem label="Alarm Name" value={alarmName}>
            <Input value={alarmName} onChange={(e) => setAlarmName(e.target.value)} />
          </FloatingFormItem>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <FloatingFormItem label="Alarm Code" value={alarmCode}>
            <Input value={alarmCode} onChange={(e) => setAlarmCode(e.target.value)} />
          </FloatingFormItem>
        </Col>
      </Row>

      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={12} md={8}>
          <FloatingFormItem label="Alarm Description" value={alarmDescription}>
            <Input
              value={alarmDescription}
              onChange={(e) => setAlarmDescription(e.target.value)}
            />
          </FloatingFormItem>
        </Col>

          <Col span={8} style={{display:'flex',justifyContent:'flex-start', gap:'10px', marginTop:'-30px', paddingLeft: '15px'}}>
          <Button
          style={{ backgroundColor: '#3e5c76', borderColor: '#3e5c76', color: 'white' }}
           type="primary"
            onClick={handleUpdate}
            disabled={!(alarmType && alarmName && alarmCode && alarmDescription)}
          >
            Update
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
  </Fragment>
);

};

export default AlarmMasterUpdate;
