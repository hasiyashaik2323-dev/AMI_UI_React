import { Fragment, useState, useEffect } from "react";
import { Form, Col, Button, Container, Row } from 'react-bootstrap';

const ReLoadAlarmUpdate = ({ data, onCancel }) => {
  const [alarmCode, setAlarmCode] = useState();
  const [alarmName, setAlarmName] = useState();
  const [alarmDesc, setAlarmDesc] = useState();
  const [alarmType, setAlarmType] = useState();
  const [alarmTypeOptions, setAlarmTypeOptions] = useState([]);

  //SERVICE CALL
  const tokenUrl = "/api/server3/UHES-0.0.1/oauth/token";
  const almUrl = `/api/server3/UHES-0.0.1/WS/getAllFepAlaramsbyId?id=${data.alaramCode}`;
  const almTypeUrl = '/api/server3/UHES-0.0.1/WS/getAllfepAlaramType';
  const fetchAccessToken = async () => {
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
    return tokenData.access_token;
  }

  const fetchAlarmDet = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const dataResponse = await fetch(almUrl, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      const alarmDet = responseData.data;
      console.log('alarm det:', responseData.data);
      setAlarmCode(alarmDet.alaramCode);
      setAlarmName(alarmDet.alaramName);
      setAlarmDesc(alarmDet.alaramDescription);
    } catch (err) {
      console.error(err.message);
    }
  }
  const fetchAlarmTypeDet = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const dataResponse = await fetch(almTypeUrl, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      const alarmTypes = responseData.data;
      console.log('alarm det:', alarmTypes);
      console.log('types:', typeof (alarmTypes));
      setAlarmTypeOptions(alarmTypes);
    } catch (err) {
      console.error(err.message);
      setAlarmTypeOptions([]);
    }
  }

  useEffect(() => {
    fetchAlarmDet();
    fetchAlarmTypeDet();
  }, []);
  return (
    <Fragment>
      <Container fluid className="p-1">
        <Form className="m-1 ml-2">
          <Row>
          <Col xs={10}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Alarm Type</Form.Label>
              <Form.Control as='select' value={alarmType} onChange={(e) => setAlarmType(e.target.value)}>
                <option value="">-NA-</option>
                {alarmTypeOptions?.map((almType, index) => (
                  <option key={index} value={almType.alarmCode}>{almType.alarmType}</option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>
          </Row>
          <Row>
          <Col xs={10}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Alarm Code</Form.Label>
              <Form.Control type="text" value={alarmCode} readOnly required />
            </Form.Group>
          </Col>
          </Row>
          <Row>
          <Col xs={10}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Alarm Name</Form.Label>
              <Form.Control type="text" value={alarmName} readOnly required />
            </Form.Group>
          </Col>
          </Row>
          <Row>
          <Col xs={10}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Alarm Description</Form.Label>
              <Form.Control type="text" value={alarmDesc} readOnly required />
            </Form.Group>
          </Col>
          </Row>
          <Row className="m-1">
            <Col className='d-flex justify-content-start gap-2' style={{margin:'10px'}}>
              <Button size="md" style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }}>Update</Button>
              <Button size="md" onClick={onCancel} style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }}>Cancel</Button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
}

export default ReLoadAlarmUpdate;