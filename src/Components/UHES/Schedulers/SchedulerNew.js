import React, { useState } from "react";
import { Form, Button, Modal, Card, Alert, Row, Col } from "react-bootstrap";
import Cron from "react-cron-generator";
import "bootstrap/dist/css/bootstrap.min.css";
import "./SchedulerNew.css"; 
import TreeSelectCmp from "../TreeDropdown/TreeSelect";
 
const SchedulerNew = ({ onCancel }) => {
  const [cronValue, setCronValue] = useState("0 0 0 * * ?");
  const [isCronModalOpen, setIsCronModalOpen] = useState(false);
  const [isPluginModalOpen, setIsPluginModalOpen] = useState(false);
   const [pluginConfig, setPluginConfig] = useState({
    priority: "",
    offices: "",
    retryCount: "",
    delayBetweenRetries: "",
    onDemandCommands: "",
    selectionType: "",
    meterInterface: "",
  });
  const [formValues, setFormValues] = useState({
    jobName: "",
    jobDescription: "",
    jobState: "Enable",
    cronExpression: "0 0 0 * * ?",
    onDemandCommands: "MeterRelay",
    meterInterface: "RS232",
    selectionType: "OFFICE",
    schedulerNotification: 0,
    asynchronous: false,
  });
 
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormValues({
      ...formValues,
      [name]: type === "checkbox" ? checked : value,
    });
  };
    const handlePluginChange = (e) => {
    const { name, value } = e.target;
    setPluginConfig({
      ...pluginConfig,
      [name]: value,
    });
  };
 
const onFinish = (e) => {
    e.preventDefault();
 
    const schedulerData = {
  jobName: formValues.jobName,
  jobDescription: formValues.jobDescription,
  moduleName: "HES",
  appServerId: "HESID",
  serviceHttpMethod: "POST",
  serviceHttpScheme: "http",
  serviceHostName: "10.10.69.217",
  serviceHttpPort: 9000,
  serviceURI: "/Manager/api/Scheduler",
  serviceQuery: "",
  serviceBody: JSON.stringify({
    moduleType: "UHES",
    commandShortName: formValues.onDemandCommands || "INSTD",   // from dropdown
    userId: formValues.createdBy || "User Alpha",               // default user
    dtype: "1",
    commandName: formValues.jobDescription || "Instantaneous Data",
    communicationMode: formValues.asynchronous ? "true" : "false",
    jobGroup: formValues.jobName || "Default Group",
    commandCode: formValues.onDemandCommands || "INSTD",
    allOffices: pluginConfig.offices || "'100-0'",              // from plugin modal
    schedulerId: "13734ea6-cc15-403f-af41-8109d4320280165554",  // fixed UUID
    previousFireTime: "2025-08-18T10:00:00",
    nextFireTime: "2025-08-18T11:00:00",
    fireTime: "2025-08-18T10:30:00",
    retryCount: pluginConfig.retryCount || 0,                   // from plugin modal
    totalRetries: pluginConfig.retryCount || 0,
    retryInterval: pluginConfig.delayBetweenRetries || 0,       // from plugin modal
    selectionType: pluginConfig.selectionType,                  // from plugin modal
    mtrInterface: pluginConfig.meterInterface,                  // from plugin modal
    priority: pluginConfig.priority || "Normal",                // from plugin modal
  }),
  cronExpression: formValues.cronExpression,
  cronExprDesc: "",
  jobState: formValues.jobState === "Enable",                   // true/false
  orgId: "PHX",
  retries: pluginConfig.retryCount || 3,
  createDate: new Date().toISOString().slice(0, 19).replace("T", " "), // dynamic timestamp
  updateDate: new Date().toISOString().slice(0, 19).replace("T", " "),
  createdBy: "User Alpha",
  updatedBy: "User Gamma",
  serverIp: "10.10.45.216",
};

 
    console.log("✅ Final Scheduler JSON:", schedulerData);
    alert("Form submitted! Check console for JSON data.");
  };
 
  const pluginoptions = [
    { value: "MeterReadPlugin", label: "MeterReadPlugin" },
    { value: "MeterReadBulkPlugin", label: "MeterReadBulkPlugin" },
  ];
 
  const jobStateOptions = [
    { value: "Enabled", label: "Enabled" },
    { value: "Disabled", label: "Disabled" },
  ];
 
  const onDemandOptions = [
    { value: "MeterRelay", label: "Meter Relay" },
    { value: "Command2", label: "Advanced Command" },
  ];
 
  const meterOptions = [
    { value: "RS232", label: "RS232 Interface" },
    { value: "RS485", label: "RS485 Interface" },
  ];
 
  const selectionOptions = [
    { value: "OFFICE", label: "Office Configuration" },
    { value: "CUSTOM", label: "Custom Configuration" },
  ];
 
  return (
    <>
      <div className="container py-4">
        <Card>
          <Card.Header as="h4" className="text-primary">
            Create New Scheduler
          </Card.Header>
          <Card.Body>
            <Alert variant="info">
              Configure your automated tasks with cron expressions and plugin
              configurations.
            </Alert>
 
            <Form onSubmit={onFinish}>
              {/* Job Name */}
              <Form.Group className="mb-3">
                <Form.Label>Job Name</Form.Label>
                <Form.Control
                  type="text"
                  name="jobName"
                  placeholder="Enter job name"
                  value={formValues.jobName}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Job Description</Form.Label>
                <Form.Control
                  type="text"
                  name="jobDescription"
                  placeholder="Enter job description"
                  value={formValues.jobDescription}
                  onChange={handleChange}
                />
              </Form.Group>
 
 
              {/* Cron Expression */}
              <Form.Group className="mb-3">
                <Form.Label>Cron Expression</Form.Label>
                <div className="d-flex">
                  <Form.Control
                    type="text"
                    name="cronExpression"
                    value={cronValue}
                    readOnly
                  />
                  <Button
                    variant="success"
                    className="ms-2"
                    onClick={() => setIsCronModalOpen(true)}
                  >
                    Generate
                  </Button>
                </div>
                <Form.Text className="text-muted">
                  Syntax: Seconds Minutes Hours Day-of-Month Month Day-of-Week Year
                </Form.Text>
              </Form.Group>
 
              {/* Dropdowns */}
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Plugin</Form.Label>
                    <Form.Select
                      name="pluginoptions"
                      value={formValues.onDemandCommands}
                      onChange={handleChange}
                    >
                      {pluginoptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                <Form.Label>Job State</Form.Label>
                <Form.Select
                  name="jobState"
                  value={formValues.jobState}
                  onChange={handleChange}
                >
                  <option value="Enable">Enabled</option>
                  <option value="Disable">Disabled</option>
                </Form.Select>
              </Form.Group>
                </Col>
              </Row>
 
              {/* Notification Level */}
              <Form.Group className="mb-3">
                <Form.Label>Scheduler Complete Notification</Form.Label>
                <Form.Control
                    type="number"
                    name="schedulerNotification"
                    value={formValues.schedulerNotification}
                    onChange={handleChange}
                    min={0}
                    placeholder="Enter notification level"
                />
              </Form.Group>
 
              {/* Execution Mode */}
              <Form.Group className="mb-3">
                <div>
                  <Form.Check
                    inline
                    label="Asynchronous"
                    type="radio"
                    name="asynchronous"
                    value={true}
                    checked={formValues.asynchronous}
                    onChange={() =>
                      setFormValues({ ...formValues, asynchronous: true })
                    }
                  />
                </div>
              </Form.Group>
 
              {/* Buttons */}
              <div className="d-flex justify-content-end gap-2">
                <Button
                  variant="warning"
                  onClick={() => setIsPluginModalOpen(true)}
                >
                  Configure Plugin
                </Button>
                <Button variant="danger" onClick={onCancel}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Create Scheduler
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </div>
 
      {/* Cron Generator Modal */}
      <Modal
        show={isCronModalOpen}
        onHide={() => setIsCronModalOpen(false)}
        size="lg"
        centered
        scrollable
      >
        <Modal.Header closeButton>
          <Modal.Title>Cron Expression Generator</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          <Cron
            value={cronValue}
            onChange={(e) => setCronValue(e)}
            showResultText={true}
            showResultCron={true}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setIsCronModalOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setFormValues({ ...formValues, cronExpression: cronValue });
              setIsCronModalOpen(false);
            }}
          >
            Use Expression
          </Button>
        </Modal.Footer>
      </Modal>
 
      {/* Plugin Configuration Modal */}
      {/* Plugin Configuration Modal */}
<Modal
  show={isPluginModalOpen}
  onHide={() => setIsPluginModalOpen(false)}
  size="lg"
  centered
  scrollable
>
  <Modal.Header closeButton>
    <Modal.Title>Plugin Configuration</Modal.Title>
  </Modal.Header>
  <Modal.Body className="modal-body-scrollable">
    <Form>
      <Form.Group className="mb-3">
        <Form.Label>Priority</Form.Label>
        <div>
          <Form.Check
            inline
            label="SLA"
            type="radio"
            name="priority"
            value="SLA"
            checked={pluginConfig.priority === "SLA"}
            onChange={handlePluginChange}
          />
          <Form.Check
            inline
            label="Normal"
            type="radio"
            name="priority"
            value="Normal"
            checked={pluginConfig.priority === "Normal"}
            onChange={handlePluginChange}
          />
          <Form.Check
            inline
            label="Intermediate"
            type="radio"
            name="priority"
            value="Intermediate"
            checked={pluginConfig.priority === "Intermediate"}
            onChange={handlePluginChange}
          />
        </div>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Retry Count</Form.Label>
        <Form.Control
          type="number"
          name="retryCount"
          min={0}
          max={10}
          value={pluginConfig.retryCount}
          style={{width:'70%'}}
          onChange={handlePluginChange}
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Delay Between Retries (Min)</Form.Label>
        <Form.Control
          type="number"
          name="delayBetweenRetries"
          min={0}
          max={60}
          style={{width:'70%'}}
          value={pluginConfig.delayBetweenRetries}
          onChange={handlePluginChange}
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>On-Demand Commands</Form.Label>
        <Form.Select
          name="onDemandCommands"
          value={pluginConfig.onDemandCommands}
          style={{width:'70%'}}
          onChange={handlePluginChange}
        >
          {onDemandOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Meter Interface</Form.Label>
        <Form.Select
          name="meterInterface"
          style={{width:'70%'}}
          value={pluginConfig.meterInterface}
          onChange={handlePluginChange}
        >
          {meterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Selection Type</Form.Label>
        <Form.Select
          name="selectionType"
          value={pluginConfig.selectionType}
          style={{width:'70%'}}
          onChange={handlePluginChange}
        >
          {selectionOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Offices</Form.Label>
        <Form.Control
          type="text"
          name="offices"
          value={pluginConfig.offices}
          style={{width:'70%'}}
          onChange={handlePluginChange}
          placeholder="Enter office codes"
        />
      </Form.Group>
    </Form>
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setIsPluginModalOpen(false)}>
      Cancel
    </Button>
    <Button
      variant="primary"
      onClick={() => {
        console.log("✅ Saved Plugin Config:", pluginConfig);
        setIsPluginModalOpen(false);
      }}
    >
      Save
    </Button>
  </Modal.Footer>
</Modal>
    </>
  );
};
 
export default SchedulerNew;