import { Fragment, useState } from "react";
import { Container, Row, Col, Form,Button } from "react-bootstrap";

const ReLoadNewDLMSCommand = ({onCancel}) => {
  // INPUTS SERVICE NEEDED : INTERFACE CLASS,DATA TYPE,
  const [infClassType, setInfClassType] = useState();
  const [obisName, setObisName] = useState();
  const [obisCode, setObisCode] = useState();
  const [attID, setAttID] = useState();
  const [classType, setClassType] = useState();
  const [dataType, setDataType] = useState();
  const [shortCode, setShortCode] = useState();
  const [confType,setConfType]=useState();
  const [innerDataType,setInnerDataType]=useState();
  return (
    <Fragment>
      <Container fluid className="p-1">
        <Form >
          <Row className="m-1">
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Interface Class</Form.Label>
                <Form.Control as="select" value={infClassType} onChange={(e) => setInfClassType(e.target.value)}>
                  <option value="">-NA-</option>
                  <option value="1">1</option>
                </Form.Control>
              </Form.Group>
            </Col>
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>OBIS Name</Form.Label>
                <Form.Control type="text" value={obisName} onChange={(e) => setObisName(e.target.value)} />
              </Form.Group>
            </Col>
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>OBIS Code</Form.Label>
                <Form.Control type="text" value={obisCode} onChange={(e) => setObisCode(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          <Row className="m-1">
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Attribute ID</Form.Label>
                <Form.Control as="select" value={attID} onChange={(e) => setAttID(e.target.value)}>
                  <option value="">-NA-</option>
                  <option value='1'>1</option>
                  <option value='2'>2</option>
                </Form.Control>
              </Form.Group>
            </Col>
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Class Type</Form.Label>
                <Form.Control as='select' value={classType} onChange={(e) => setClassType(e.target.value)}>
                  <option value='Reading'>Reading</option>
                  <option value='Controls'>Controls</option>
                  <option value='Config'>Configurations</option>
                </Form.Control>
              </Form.Group>
            </Col>
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Data Type</Form.Label>
                <Form.Control as='select' value={dataType} onChange={(e) => setDataType(e.target.value)}>
                  <option value='1'>1</option>
                  <option value='2'>2</option>
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>
          <Row className="m-1">
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Short Code</Form.Label>
                <Form.Control type="text" value={shortCode} onChange={(e) => setShortCode(e.target.value)} />
              </Form.Group>
            </Col>
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Get_Set</Form.Label>
                <Form.Control as='select' value={confType} onChange={(e)=>setConfType(e.target.value)}>
                  <option value=''>-NA-</option>
                  <option value='0'>0</option>
                  <option value='1'>1</option>
                </Form.Control>
              </Form.Group>
            </Col>
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Inner Data Type</Form.Label>
                <Form.Control type='text' value={innerDataType} onChange={(e)=>setInnerDataType(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
          <Row className='m-1'>
            <Col className='d-flex justify-content-start gap-1'>
              <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} size="md">Save</Button>
              <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} size="md" onClick={onCancel}>Cancel</Button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
}

export default ReLoadNewDLMSCommand;