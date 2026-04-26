import { Fragment, useState, useEffect } from "react";
import { Container, Form, Button, Row, Col, Alert, Spinner } from "react-bootstrap";

/**
 * UpdateServiceProvider Component
 * Allows updating of Service Provider details.
 */
const UpdateServiceProvider = ({ data, onCancel }) => {
    // Form field states
    const [vendorName, setVendorName] = useState("");
    const [vendorCode, setVendorCode] = useState("");
    const [apnName, setApnName] = useState("");
    const [apnUsername, setApnUsername] = useState("");
    const [apnPassword, setApnPassword] = useState("");

    // Control states
    const [accessToken, setAccessToken] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // API URLs
    const tokenUrl = "/api/server2/AMI-0.0.1/oauth/token";
    const getServiceProviderUrl = `/api/server2/AMI-0.0.1/MC/getServiceproviderMById?id=${data.id}`;
    const updateServiceProviderUrl = "/api/server2/AMI-0.0.1/MC/updateServiceproviderM";

    /**
     * Fetch OAuth token
     */
    const fetchAccessToken = async () => {
        console.log("Fetching access token...");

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

        const tokenData = await response.json();
        return tokenData.access_token;
    };

    /**
     * Fetch Service Provider details by ID
     */
    const fetchServiceProviderDetails = async (accessToken) => {
        console.log("Fetching Service Provider details...");

        const response = await fetch(getServiceProviderUrl, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (!response.ok) throw new Error("Failed to fetch Service Provider details");

        const json = await response.json();
        return json.data;
    };

    /**
     * Initialize data
     */
    useEffect(() => {
        const initialize = async () => {
            try {
                setLoading(true);
                setError(null);

                const token = await fetchAccessToken();
                setAccessToken(token);

                const details = await fetchServiceProviderDetails(token);

                setVendorName(details.vendorName || "");
                setVendorCode(details.vendorCode || "");
                setApnName(details.apnName || "");
                setApnUsername(details.apnUsername || "");
                setApnPassword(details.apnPassword || "");

            } catch (err) {
                console.error("Initialization error:", err);
                setError(err.message || "Something went wrong");
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, [data.id]);

    /**
     * Update Service Provider details
     */
    const updateServiceProvider = async () => {
        setLoading(true);
        setError(null);

        try {
            const token = await fetchAccessToken();

            const payload = {
                id: data.id,
                vendorName,
                vendorCode,
                apnName,
                apnUsername,
                apnPassword,
                userId: "pratyusha", // Replace with actual userId if needed
            };

            console.log("Update payload:", payload);

            const response = await fetch(updateServiceProviderUrl, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to update Service Provider");
            }

            alert("Service Provider updated successfully!");
            onCancel();
        } catch (err) {
            console.error("Update error:", err);
            setError(err.message || "Failed to update Service Provider");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Container className="text-center p-3">
                <Spinner animation="border" role="status" />
            </Container>
        );
    }

    return (
        <Fragment>
            <Container fluid className="p-1">
                {error && (
                    <Alert variant="danger" onClose={() => setError(null)} dismissible>
                        {error}
                    </Alert>
                )}

                <Form className="m-1 ml-2">
                    {/* Vendor Name */}
                    <Row>
                        <Col xs={5}>
                            <Form.Group controlId="vendor-name-input">
                                <Form.Label>Telecom Operator</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Enter Telecom Operator"
                                    value={vendorName}
                                    onChange={(e) => setVendorName(e.target.value)}
                                />
                            </Form.Group>
                        </Col>


                        {/* Vendor Code */}

                        <Col xs={5}>
                            <Form.Group controlId="vendor-code-input">
                                <Form.Label>Vendor Code</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Enter Vendor Code"
                                    value={vendorCode}
                                    onChange={(e) => setVendorCode(e.target.value)}
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    {/* APN Name */}
                    <Row>
                        <Col xs={4}>
                            <Form.Group controlId="apn-name-input">
                                <Form.Label>APN Name</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Enter APN Name"
                                    value={apnName}
                                    onChange={(e) => setApnName(e.target.value)}
                                />
                            </Form.Group>
                        </Col>


                        {/* APN Username */}

                        <Col xs={4}>
                            <Form.Group controlId="apn-username-input">
                                <Form.Label>APN Username</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Enter APN Username"
                                    value={apnUsername}
                                    onChange={(e) => setApnUsername(e.target.value)}
                                />
                            </Form.Group>
                        </Col>

                        {/* APN Password */}
                        <Col xs={4}>
                            <Form.Group controlId="apn-password-input">
                                <Form.Label>APN Password</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Enter APN Password"
                                    value={apnPassword}
                                    onChange={(e) => setApnPassword(e.target.value)}
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    {/* Buttons */}
                    <Row className="m-1">
                        <Col className="spaced-flex-start" >
                            <button
                                size="sm"
                               className="submit-button"
                                onClick={updateServiceProvider}
                                disabled={
                                    !vendorName || !vendorCode || !apnName || !apnUsername || !apnPassword
                                }
                            >
                                Update
                            </button>
                            <button
                                size="sm"
                                className="cancel-button"
                                onClick={onCancel}
                            >
                                Cancel
                            </button>
                        </Col>
                    </Row>
                </Form>
            </Container>
        </Fragment>
    );
};

export default UpdateServiceProvider;
