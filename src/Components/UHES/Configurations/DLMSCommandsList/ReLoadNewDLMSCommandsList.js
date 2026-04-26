import { Fragment,useState } from "react"
import { Form,Container,Row,Col,Button } from "react-bootstrap";

const ReLoadNewDLMSCommand =({onCancel})=>{
  const [uploadType,setUploadType]=useState();
  let FileUploadCnt;
  switch(uploadType){
    case 'fileup':
      FileUploadCnt=<FileUploadCmp />
      break;
    case 'manent':
      FileUploadCnt= <ManEntryCmp onCancel={onCancel} />
      break;
    case 'std':
      FileUploadCnt= <StandCmp />
  }
  
  return (
    <Fragment>
      <Container fluid>
        <Row className='mx-auto text-center mx-auto'>
          <Col xs={10} md={6} className='d-flex justify-content-start gap-1'>
          <span className="text-danger">*</span>
              <Form.Check inline label="File Upload" type="radio" id="radio1" value="fileup" checked={uploadType=='fileup'} onChange={(e)=>setUploadType(e.target.value)} />
              <Form.Check inline label="Manual Entry" type="radio" id="radio2" value="manent" checked={uploadType=='manent'} onChange={(e)=>setUploadType(e.target.value)} />
              <Form.Check inline label="Standards" type="radio" id="radio3" value="std" checked={uploadType=='std'} onChange={(e)=>setUploadType(e.target.value)} />
          </Col>
        </Row>
        {FileUploadCnt}        
      </Container> 
    </Fragment>
  )
}

const FileUploadCmp=()=>{
  const [metermnfType,setMeterMnfType]=useState();
  const [meterType,setMeterType]=useState();
  return (
    <Container fluid className="p-1">
    <Form>
            <Row className="m-1">
              <Col xs={12} lg={6}>
              <Form.Group>
                <Form.Label><span className='text-danger'>*</span>MeterManufacture</Form.Label>
                <Form.Control as='select' value={metermnfType} onChange={(e)=>setMeterMnfType(e.target.value)}>
                  <option>1</option>
                </Form.Control>
              </Form.Group>
              </Col>
              <Col xs={12} lg={6}>
                <Form.Group>
                  <Form.Label><span className='text-danger'>*</span>MeterType</Form.Label>
                  <Form.Control as='select' value={meterType} onChange={(e)=>setMeterType(e.target.value)}>
                    <option>1</option>
                  </Form.Control>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col xs={10} lg={4}>
              <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} size="sm">DOWNLOAD SAMPLE FILE</Button> 
              </Col>
            </Row>
            <Row>
              <Col xs={12} lg={4}>
                <Form.Group>
                  <Form.Label><span className='text-danger'>*</span>Upload File</Form.Label>
                  <Form.Control type="file" />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col xs={10} lg={4} className="mx-auto">
              <Button style={{ backgroundColor: '#5cb0e7', borderColor: '#5cb0e7' }} size="md">Upload</Button>
              </Col>
            </Row>
          </Form>
    </Container>
  )
}
const ManEntryCmp=({onCancel})=>{
  const [meterMnf,setMeterMnf]=useState();
  const [meterType,setMeterType]=useState();
  const [version,setVersion]=useState();
  const [classType,setClassType]=useState();
  const [interfaceClass,setInterfaceClass]=useState();
  const [attID,setAttID]=useState();
  const [obisName,setObisName]=useState();
  const [obisCode,setObisCode]=useState();
  const [shortCode,setShortCode]=useState();
  const [dataType, setDataType] = useState();
  const [confType, setConfType] = useState();
  const [innerDataType, setInnerDataType] = useState();
  return(
    <Container fluid className="p-1">
      <Form>
        <Row className='m-1'>
          <Col xs={12} lg={4}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Meter Manufacture</Form.Label>
              <Form.Control as='select' value={meterMnf} onChange={(e)=>setMeterMnf(e.target.value)} >
                <option>1</option>
              </Form.Control>
            </Form.Group>
          </Col>
          <Col xs={12} lg={4}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Meter Type</Form.Label>
              <Form.Control as='select' value={meterType} onChange={(e)=>setMeterType(e.target.value)} >
                <option>1</option>
              </Form.Control>
            </Form.Group>
          </Col>
          <Col xs={12} lg={4}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Version</Form.Label>
              <Form.Control as='select' value={version} onChange={(e)=>setVersion(e.target.value)} >
                <option>1</option>
              </Form.Control>
            </Form.Group>
          </Col>
        </Row>
        <Row className="m-1">
          <Col xs={12} lg={4}>
            <Form.Group>
              <Form.Label><span className='text-danger'>*</span>Class Type</Form.Label>
              <Form.Control as='select' value={classType} onChange={(e)=>setClassType(e.target.value)}>
                <option value=''>-NA-</option>
                <option value='Reading'>Reading</option>
                <option value='Controls'>Controls</option>
                <option value='Config'>Configurations</option>
              </Form.Control>
            </Form.Group>
          </Col>
          <Col xs={12} lg={4}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Interface Class</Form.Label>
              <Form.Control as='select' value={interfaceClass} onChange={(e)=>setInterfaceClass(e.target.value)} >
                <option>1</option>
              </Form.Control>
            </Form.Group>
          </Col>
          <Col xs={12} lg={4}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span>Attribute Id</Form.Label>
              <Form.Control as='select' value={attID} onChange={(e)=>setAttID(e.target.value)}>
                <option value=''>-NA-</option>
                <option value='1'>1</option>
                <option value='2'>2</option>
                <option value='3'>3</option>
                <option value='4'>4</option>
                <option value='5'>5</option>
              </Form.Control>
            </Form.Group>
          </Col>
        </Row>
        <Row className='m-1'>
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
            <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Short Code</Form.Label>
                <Form.Control type="text" value={shortCode} onChange={(e) => setShortCode(e.target.value)} />
              </Form.Group>
            </Col>
        </Row>
        <Row className="m-1">
          <Col xs={12} lg={4}>
              <Form.Group>
                <Form.Label>Data Type</Form.Label>
                <Form.Control as='select' value={dataType} onChange={(e) => setDataType(e.target.value)}>
                  <option value='1'>1</option>
                  <option value='2'>2</option>
                </Form.Control>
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
  )
}
const StandCmp=()=>{

  return(
  <Container fluid className="p-1">
    <Form>
      <Row className="m-1">

      </Row>
    </Form>
  </Container>
  )
}
export default ReLoadNewDLMSCommand;