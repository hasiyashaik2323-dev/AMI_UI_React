// import { Fragment, useState, useEffect } from "react";
// import { Container, Form, Row, Col } from "react-bootstrap";
 
// const ObjectTypesCreation = ({ onCancel }) => {
//   const [parentOptions, setParentOptions] = useState([]);
//   const [selectedParentId, setSelectedParentId] = useState("");
//   const [ObjectType, setObjectType] = useState("");
//   const [description, setDescription] = useState("");
//   const [parentName] = useState("");
//   const [accessToken, setAccessToken] = useState("");
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const tokenUrl = "/api/server7/RBAC-0.0.1/oauth/token";
 
//   // ✅ Fetch access token and parent options
//   const fetchGroups = async () => {
//     try {
//       const tokenResponse = await fetch(tokenUrl, {
//         method: "POST",
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//         body: new URLSearchParams({
//           grant_type: "password",
//           username: "Admin",
//           password: "Admin@123",
//           client_id: "fooClientId",
//           client_secret: "secret",
//         }),
//       });
 
//       if (!tokenResponse.ok) throw new Error("Failed to authenticate");
//       const tokenData = await tokenResponse.json();
//       const token = tokenData.access_token;
//       setAccessToken(token);
 
//       // ✅ Fetch parent options
//       const dataResponse = await fetch(
//         "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectTypeMMDetails",
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
 
//       if (!dataResponse.ok) throw new Error("Failed to fetch Parent options");
//       const responseData = await dataResponse.json();
//       setParentOptions(responseData.data || []);
//     } catch (err) {
//       console.error(err.message);
//     }
//   };
 
//   useEffect(() => {
//     fetchGroups();
//   }, []);
 
//   // ✅ Save handler
//   const handleSave = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);
 
//     const payload = {
//       objectType: ObjectType, // ✅ backend field name
//       parentTypeId: selectedParentId, // ✅ corrected to send selected ID, not parentName
//       description: description || "", // ✅ default to empty string
//       createdBy:'Admin',
//     };
 
//     try {
//       const response = await fetch(
//         "/api/server7/RBAC-0.0.1/RBAC/saveDataPassingMM",
//         {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(payload),
//         }
//       );
 
//       if (!response.ok) throw new Error("Save failed");
//       const result = await response.json();
//       console.log("Save successful:", result);
//       onCancel(); // ✅ close form
//     } catch (err) {
//       console.error("Error saving Object Type:", err.message);
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };
 
//   const isFormValid = selectedParentId && ObjectType;
 
//   return (
//     <Fragment>
//       <Container fluid className="p-1 text-align-center">
//         <Form className="m-1 ml-2">
//           <Row>
//             {/* ✅ Parent Dropdown */}
//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>
//                   <span className="text-danger">*</span>Parent Name
//                 </Form.Label>
//                 <Form.Control
//                   as="select"
//                   value={selectedParentId}
//                   onChange={(e) => setSelectedParentId(e.target.value)}
//                 >
//                   <option value="">-- Select Parent --</option>
//                   {parentOptions.map((group, idx) => (
//                     <option key={idx} value={group.id}>
//                       {group.parentTypeId || group.objectType}
//                     </option>
//                   ))}
//                 </Form.Control>
//               </Form.Group>
//             </Col>
 
//             {/* ✅ Object Type */}
//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>
//                   <span className="text-danger">*</span>Object Type
//                 </Form.Label>
//                 <Form.Control
//                   type="text"
//                   value={ObjectType}
//                   onChange={(e) => setObjectType(e.target.value)}
//                 />
//               </Form.Group>
//             </Col>
 
//             {/* ✅ Description */}
//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Description</Form.Label>
//                 <Form.Control
//                   type="text"
//                   value={description}
//                   onChange={(e) => setDescription(e.target.value)}
//                 />
//               </Form.Group>
//             </Col>
//           </Row>
 
//           {/* ✅ Action Buttons */}
//           <Row className="m-1">
//             <Col className="d-flex gap-2" style={{ margin: "10px" }}>
//               {isFormValid && !error ? (
//                 <button
//                   className="submit-button"
//                   onClick={handleSave}
//                   disabled={loading}
//                 >
//                   {loading ? "Saving..." : "Save"}
//                 </button>
//               ) : null}
//               <button className="cancel-button" onClick={onCancel}>
//                 Cancel
//               </button>
//             </Col>
//           </Row>
//         </Form>
//       </Container>
//     </Fragment>
//   );
// };
 
// export default ObjectTypesCreation;
import { Fragment, useState, useEffect } from "react";
import { Container, Form, Row, Col } from "react-bootstrap";
 
const ObjectTypesCreation = ({ onCancel }) => {
  const [parentOptions, setParentOptions] = useState([]);
  const [selectedParentId, setSelectedParentId] = useState("");
  const [ObjectType, setObjectType] = useState("");
  const [description, setDescription] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
 
  const tokenUrl = "/api/server7/RBAC-0.0.1/oauth/token";
 
  const fetchGroups = async () => {
    try {
      const tokenResponse = await fetch(tokenUrl, {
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
 
      if (!tokenResponse.ok) throw new Error("Failed to authenticate");
      const tokenData = await tokenResponse.json();
      const token = tokenData.access_token;
      setAccessToken(token);
 
      const dataResponse = await fetch(
        "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectTypeMMDetails",
        { headers: { Authorization: `Bearer ${token}` } }
      );
 
      if (!dataResponse.ok) throw new Error("Failed to fetch Parent options");
      const responseData = await dataResponse.json();
      setParentOptions(responseData.data || []);
    } catch (err) {
      console.error(err.message);
    }
  };
 
  useEffect(() => {
    fetchGroups();
  }, []);
 
  // Save handler
  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
 
    const payload = {
      objectType: ObjectType,
      parentTypeId: selectedParentId,
      description: description || "",
      createdBy: "Admin",
    };
 
    try {
      const response = await fetch(
        "/api/server7/RBAC-0.0.1/RBAC/saveDataPassingMM",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
 
      if (!response.ok) throw new Error("Save failed");
      const result = await response.json();
      console.log(" Save successful:", result);
 
      // Redirect back to list and trigger reload
      onCancel(); // pass true to refresh list
    } catch (err) {
      console.error("Error saving Object Type:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
 
  const isFormValid = selectedParentId && ObjectType;
 
  return (
    <Fragment>
      <Container fluid className="p-1 text-align-center">
        <Form className="m-1 ml-2">
          <Row>
            <Col xs={6}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span>Parent Name
                </Form.Label>
                <Form.Control
                  as="select"
                  value={selectedParentId}
                  onChange={(e) => setSelectedParentId(e.target.value)}
                >
                  <option value="">-- Select Parent --</option>
                  {parentOptions.map((group, idx) => (
                    <option key={idx} value={group.id}>
                      {group.parentTypeId || group.objectType}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
 
            <Col xs={6}>
              <Form.Group>
                <Form.Label>
                  <span className="text-danger">*</span>Object Type
                </Form.Label>
                <Form.Control
                  type="text"
                  value={ObjectType}
                  onChange={(e) => setObjectType(e.target.value)}
                />
              </Form.Group>
            </Col>
 
            <Col xs={6}>
              <Form.Group>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>
 
          <Row className="m-1">
            <Col className="d-flex gap-2" style={{ margin: "10px" }}>
              {isFormValid && !error ? (
                <button
                  className="submit-button"
                  onClick={handleSave}
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save"}
                </button>
              ) : null}
 
              <button
                type="button"
                className="cancel-button"
                onClick={() => onCancel()}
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
 
export default ObjectTypesCreation;
 
 