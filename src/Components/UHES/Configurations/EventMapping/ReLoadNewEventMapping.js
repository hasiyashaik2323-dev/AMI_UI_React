import { Fragment, useState } from "react"
import { Container,Row,Col,Form,Button } from "react-bootstrap"

const ReLoadNewEventMapping =({onCancel})=>{
  const [pName,setPName]=useState();
  const [eShortCode,setEShortCode]=useState();
  const [eCode,setECode]=useState();
  
  //SERVICE CALL

  return (
    <Fragment>
      <Container fluid className="p-1 text-align-center">
        <Form className="m-1 ml-2">
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Protocol Name</Form.Label>
                <Form.Control type="text" value={pName} onChange={(e)=>setPName(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Event Short Code</Form.Label>
                <Form.Control type="text" value={eShortCode} onChange={(e)=>setEShortCode(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label><span className="text-danger">*</span>Event Code</Form.Label>
                <Form.Control as="textarea"  rows={3} value={eCode} onChange={(e)=>setECode(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          { (pName&&eShortCode&&eCode) ? (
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

export default ReLoadNewEventMapping;