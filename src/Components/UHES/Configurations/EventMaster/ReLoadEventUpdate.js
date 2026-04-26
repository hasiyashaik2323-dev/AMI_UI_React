import { Fragment, useState, useEffect } from "react";
import { Form, Col, Button, Container, Row } from 'react-bootstrap';

const ReLoadEventUpdate = ({ data, onCancel }) => {
  const [eventCode, setEventCode] = useState(data.evenCode);
  const [eventName, setEventName] = useState(data.evenName);
  const [eventDesc, setEventDesc] = useState(data.evenDescription);
  const [eventType, setEventType] = useState();

  //SERVICE CALL
  const tokenUrl = "/api/server3/UHES-0.0.1/oauth/token";
  const evUrl = `/api/server3/UHES-0.0.1/WS/getAllFepEventMasterById?id=${data.id}`;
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

  const fetchEventDet = async () => {
    try {
      const accessToken = await fetchAccessToken();
      const dataResponse = await fetch(evUrl, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      const evDet = responseData.data;
      console.log('event det:', responseData.data);
      setEventCode(evDet.evenCode);
      setEventName(evDet.evenName);
      setEventDesc(evDet.evenDescription);
    } catch (err) {
      console.error(err.message);
    }
  }
  useEffect(() => {
    fetchEventDet();
  }, []);
  return (
    <Fragment>
      <Container fluid className="p-1">
        <Form className="m-1 ml-2">
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Event Short Code</Form.Label>
                <Form.Control type="text" value={eventCode} onChange={(e) => setEventCode(e.target.value)} required />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Event Name</Form.Label>
                <Form.Control type="text" value={eventName} onChange={(e) => setEventName(e.target.value)} required />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Event Description</Form.Label>
                <Form.Control type="text" value={eventDesc} onChange={(e) => setEventDesc(e.target.value)} required />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={6} md={4} className='d-flex justify-content-start gap-1'>
              <Form.Label>Event Type</Form.Label>
              <Form.Check inline label="Event" name="eventTypes" type="radio" id="radio1" value="Event" checked={eventType === "Event"} onChange={(e) => setEventType(e.target.value)} />
              <Form.Check inline label="Tamper" name="eventTypes" type="radio" id="radio2" value="Tamper" checked={eventType === "Tamper"} onChange={(e) => setEventType(e.target.value)} />
            </Col>
          </Row>
          {/* <Col xs={10} lg={6} className='d-flex justify-content-start m-2'> */}
            {eventCode ? (
              <Row className="m-1">
                <Col xs={10} md={6} className="d-flex justify-content-start gap-1">
                  <Button size="md" style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }}>Update</Button>
                  <Button size="md" onClick={onCancel} style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }}>Cancel</Button>
                </Col>
              </Row>
            ) : (
              <Row className="m-1">
                <Col>
                  <Button size="md" onClick={onCancel} style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }}>Cancel</Button>
                </Col>
              </Row>
            )}
          {/* </Col> */}
        </Form>
      </Container>
    </Fragment>
  );
}

export default ReLoadEventUpdate;