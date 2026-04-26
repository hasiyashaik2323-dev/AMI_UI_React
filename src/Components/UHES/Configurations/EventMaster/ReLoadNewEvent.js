import { Fragment, useState } from "react"
import { Container,Row,Col,Form,Button } from "react-bootstrap"

const ReLoadNewEvent =({onCancel})=>{
  const [eshortCode,setEShortCode]=useState();
  const [eName,setEName]=useState();
  const [eDesc,setEDesc]=useState();
  const [eventType,setEventType]=useState();

  //SERVICE CALL

  return (
    <Fragment>
      <Container fluid className="p-1 text-align-center">
        <Form className="m-1 ml-2">
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Event Short Code</Form.Label>
                <Form.Control type="number" value={eshortCode} onChange={(e)=>setEShortCode(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Event Name</Form.Label>
                <Form.Control type="text" value={eName} onChange={(e)=>setEName(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label>Event Description</Form.Label>
                <Form.Control as="textarea"  rows={3} value={eDesc} onChange={(e)=>setEDesc(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={6} md={4} className='d-flex justify-content-start gap-1'>
              <Form.Label>Event Type</Form.Label>
              <Form.Check inline label="Event" name="eventTypes" type="radio" id="radio1" value="Event" checked={eventType==="Event"} onChange={(e)=>setEventType(e.target.value)} />
              <Form.Check inline label="Tamper" name="eventTypes" type="radio" id="radio2" value="Tamper" checked={eventType==="Tamper"} onChange={(e)=>setEventType(e.target.value)} />
            </Col>
          </Row>
          { (eshortCode&&eName) ? (
            <Row className="m-1">
              <Col className="d-flex justify-content-start gap-1">
                <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} size="md">Save</Button>
                <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} size="md" onClick={onCancel}>Cancel</Button>
              </Col>
            </Row>
          ):(
            <Row className="m-1">
              <Col>
                <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} size="md" onClick={onCancel}>Cancel</Button>
              </Col>
            </Row>
          )}
        </Form>
      </Container>
    </Fragment>
  )
}

export default ReLoadNewEvent;