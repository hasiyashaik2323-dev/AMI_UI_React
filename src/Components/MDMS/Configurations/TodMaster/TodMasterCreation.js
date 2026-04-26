import { Fragment, useEffect, useState } from "react";
import { Container, Form, Button, Row, Col, Alert } from "react-bootstrap";

const TodMasterCreation = ({ onCancel }) => {
  const [todName, setTodName] = useState('');
  const [profileCode, setProfileCode] = useState('');
  const [description, setDescription] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [error, setError] = useState(null);
  const [existingTodNames, setExistingTodNames] = useState([]);

  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
  const dataUrl = "/api/server5/MDMS-0.0.1/WS/getTodMasterDetails";

  //  Fetch OAuth Token
  useEffect(() => {
    const fetchAccessToken = async () => {
      try {
        const response = await fetch(tokenUrl, {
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

        if (!response.ok) throw new Error('Failed to authenticate');
        const data = await response.json();
        setAccessToken(data.access_token);
      } catch (err) {
        console.error(" Token error:", err.message);
      }
    };

    fetchAccessToken();
  }, []);

  //  Fetch existing TOD Names
  useEffect(() => {
    const fetchTodList = async () => {
      try {
        const response = await fetch(dataUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) throw new Error("Failed to fetch TOD master details");

        const result = await response.json();
        const names = result?.data?.map(item => item.todName?.toLowerCase()) || [];
        setExistingTodNames(names);
      } catch (err) {
        console.error(" Error fetching TOD list:", err.message);
      }
    };

    if (accessToken) fetchTodList();
  }, [accessToken]);

  //  Check if TOD Name already exists
  const checkTodExists = (name) => {
    if (existingTodNames.includes(name.toLowerCase())) {
      const msg = `Given Tod Name "${name}" is already existed.`;
      setError(msg);
      alert(msg);
      return true;
    }
    return false;
  };

  //  Save Data
  const handleSave = async () => {
    if (checkTodExists(todName)) return;

    const payload = {
      todName,
      profileCode,
      description,
      userId: "Chaitanya",
    };

    setError(null); // reset previous error
    console.log(" Submitting payload:", payload);

    try {
      const response = await fetch('/api/server5/MDMS-0.0.1/WS/saveTodMaster', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      const msg = result?.message || "Save failed";

      if (!response.ok || result?.status === false) {
        if (/tod.*exist|exist.*tod|already.*exist/i.test(msg)) {
          setError(" Given Tod Name is already Existed ");
          alert(" Given Tod Name is already Existed ");
        } else {
          setError(` ${msg}`);
        }
        return;
      }

      console.log(" TOD Master saved successfully.");
      alert("TOD Master saved successfully!");
      onCancel();
    } catch (err) {
      console.error(" Save error:", err.message);
      setError(" Something went wrong. Please try again.");
    }
  };

  return (
    <Fragment>
      <Container fluid className="p-3">
        <Form className="m-2">
          {/* Error Message */}
          {error && (
            <Alert
              variant="danger"
              dismissible
              onClose={() => setError(null)}
              style={{ zIndex: 9999 }}
            >
              {error}
            </Alert>
          )}

          <Row>
          {/* TOD Name */}
          <Col xs={4}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span> TOD Name</Form.Label>
              <Form.Control
                type="text"
                value={todName}
                onChange={(e) => {
                  const newValue = e.target.value;
                  setTodName(newValue);
                  setError(null);
                }}
                onBlur={() => {
                  if (todName) checkTodExists(todName);
                }}
                isInvalid={!!(error?.toLowerCase().includes("tod"))}
                required
              />
            </Form.Group>
          </Col>
        
          {/* Profile Code */}
          <Col xs={4}>
            <Form.Group>
              <Form.Label><span className="text-danger">*</span> Profile Code</Form.Label>
              <Form.Control
                type="text"
                value={profileCode}
                onChange={(e) => {
                  setProfileCode(e.target.value);
                  setError(null);
                }}
                required
              />
            </Form.Group>
          </Col>
        
          {/* Description */}
          <Col xs={4}>
            <Form.Group>
              <Form.Label>Description</Form.Label>
              <Form.Control
                type="text"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setError(null);
                }}
              />
            </Form.Group>
          </Col>
        </Row>
        

          {/* Buttons */}
          <Row className="m-2">
          <Col className="d-flex justify-content-center gap-2 mt-2">
            {todName && profileCode && description && (
              <Button
                className="mdms-buttons"
                onClick={handleSave}
              >
                Save
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={onCancel}
              className="mdms-buttons"
            >
              Cancel
            </Button>
          </Col>
        </Row>
        
          
        </Form>
      </Container>
    </Fragment>
  );
};

export default TodMasterCreation;
