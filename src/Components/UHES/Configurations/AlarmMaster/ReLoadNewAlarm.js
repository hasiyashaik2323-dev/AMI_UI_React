import { Fragment,useEffect,useState } from "react";
import { Container,Form,Button,Row,Col } from "react-bootstrap";

const ReLoadNewAlarm =({onCancel})=>{
  const [alarmType,setAlarmType]=useState();
  const [alarmCode,setAlarmCode]=useState();
  const [alarmName,setAlarmName]=useState();
  const [alarmDesc,setAlarmDesc]=useState();
  const [alarmTypeOpts,setAlarmTypeOpts]=useState([]);

  //SERVICE CALL
  const tokenUrl = '/api/server3/UHES-0.0.1/oauth/token';
  const fetchAlarmTypes = async () => {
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

      const dataResponse = await fetch(`/api/server3/UHES-0.0.1/WS/getAllfepAlaramType`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (!dataResponse.ok) throw new Error('Failed to fetch data');
      const responseData = await dataResponse.json();
      setAlarmTypeOpts(responseData.data);
      console.log('alarm types', (responseData.data));

    } catch (err) {
      console.error(err.message);
    }
  };
  useEffect(()=>{
    fetchAlarmTypes();
  },[]);
  return (
    <Fragment>
      <Container fluid className="p-1 text-align-center">
        <Form className="m-1 ml-2">
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Alarm Type</Form.Label>
                <Form.Control as="select" value={alarmType} onChange={(e)=>setAlarmType(e.target.value)} >
                {alarmTypeOpts?.map((almType, index) => (
                  <option key={index} value={almType.alarmCode}>{almType.alarmType}</option>
                ))}
                <option>-NA-</option>
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
                <Form.Group>
                  <Form.Label><span className="text-danger">*</span>Alarm Code</Form.Label>
                  <Form.Control type="text" value={alarmCode} onChange={(e)=>setAlarmCode(e.target.value)} />
                </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
                <Form.Group>
                  <Form.Label><span className="text-danger">*</span>Alarm Name</Form.Label>
                  <Form.Control type="text" value={alarmName} onChange={(e)=>setAlarmName(e.target.value)} />
                </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
                <Form.Group>
                  <Form.Label>Alarm Description</Form.Label>
                  <Form.Control as="textarea" rows={3} value={alarmDesc} onChange={(e)=>setAlarmDesc(e.target.value)} />
                </Form.Group>
            </Col>
          </Row>
          { (alarmType && alarmCode && alarmName) ? (
            <Row className="m-1">
              <Col className="d-flex justify-content-start gap-1">
                <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} > Save </Button>
                <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} onClick={onCancel}> Cancel </Button>
              </Col>
              </Row>
          ) : (
            <Row className="m-1">
              <Col>
              <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} onClick={onCancel}>Cancel</Button>
              </Col>
            </Row>
          )}
        </Form>
      </Container>
    </Fragment>
  )
}

export default ReLoadNewAlarm;