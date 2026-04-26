
// import { Fragment, useState, useEffect } from "react";
// import { Container, Form, Button, Row, Col } from "react-bootstrap";

// const ObjectsCreation = ({ onCancel }) => {
//   const [parentOptions, setParentOptions] = useState([]);
//   const [selectedParentId, setSelectedParentId] = useState("");
//   const [ObjectTypeOptions, setObjectTypeOptions] = useState([]);
//   const [ObjectTypeId, setSelectedObjectTypeId] = useState("");
//   const [description, setDescription] = useState("");
//   const [objectName, setObjectName] = useState("");
//   const [shortName, setShortName] = useState("");

//   const [accessToken, setAccessToken] = useState("");
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const tokenUrl = "/api/server7/RBAC-0.0.1/oauth/token";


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

     
     
//       const dataResponse = await fetch(
//         "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectDetails",
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       if (!dataResponse.ok) throw new Error("Failed to fetch Parent options");
//       const responseData = await dataResponse.json();
//       setParentOptions(responseData.data || []);

      
//       const typeResponse = await fetch(
//         "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectTypeMMDetails",
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       if (!typeResponse.ok) throw new Error("Failed to fetch Object Type options");
//       const typeData = await typeResponse.json();
//       setObjectTypeOptions(typeData.data || []);
//     } catch (err) {
//       console.error(err.message);
//     }
//   };

//    useEffect(() => {
//     fetchGroups();
//   }, []);

  
  
//   const handleSave = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     const payload = {
//       objectTypeId: ObjectTypeId,
//       parentId: selectedParentId,
//       objectNames: objectName,
//       shortName: shortName,
//       descriptions: description || "",
//             createdBy:'Admin',

//     };

//     try {
//       const response = await fetch(
//         "/api/server7/RBAC-0.0.1/RBAC/saveInformation",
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
//       onCancel();
//     } catch (err) {
//       console.error("Error saving Object Type:", err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isFormValid =
//     selectedParentId && ObjectTypeId && objectName && shortName;

//   return (
//     <Fragment>
//       <Container fluid className="p-1 text-align-center">
//         <Form className="m-1 ml-2">
//           <Row>
//             {/* Parent Name */}
//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Parent Name</Form.Label>
//                 <Form.Control
//                   as="select"
//                   value={selectedParentId}
//                   onChange={(e) => setSelectedParentId(e.target.value)}
//                 >
//                   <option value="">-- Select Parent --</option>
//                   {parentOptions.map((group, idx) => (
//                     <option key={idx} value={group.id}>
//                       {group.objectNames || group.parentId}
//                     </option>
//                   ))}
//                 </Form.Control>
//               </Form.Group>
//             </Col>

//             {/* Object Type */}
//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Object Type</Form.Label>
//                 <Form.Control
//                   as="select"
//                   value={ObjectTypeId}
//                   onChange={(e) => setSelectedObjectTypeId(e.target.value)}
//                 >
//                   <option value="">-- Select ObjectType --</option>
//                   {ObjectTypeOptions.map((group, idx) => (
//                     <option key={idx} value={group.id}>
//                       {group.objectNames || group.objectTypeId}
//                     </option>
//                   ))}
//                 </Form.Control>
//               </Form.Group>
//             </Col>

//             {/* Object Name */}
//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Object Name</Form.Label>
//                 <Form.Control
//                   type="text"
//                   value={objectName}
//                   onChange={(e) => setObjectName(e.target.value)}
//                 />
//               </Form.Group>
//             </Col>

//             {/* Short Name */}
//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Short Name</Form.Label>
//                 <Form.Control
//                   type="text"
//                   value={shortName}
//                   onChange={(e) => setShortName(e.target.value)}
//                 />
//               </Form.Group>
//             </Col>

//             {/* Description */}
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

//           {/* Action Buttons */}
//           <Row className="m-1">
//             <Col className="d-flex gap-2" style={{ margin: "10px" }}>
//               {isFormValid ? (
//                 <button className="submit-button" onClick={handleSave}>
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

// export default ObjectsCreation;

// import { Fragment, useState, useEffect } from "react";
// import { Container, Form, Row, Col } from "react-bootstrap";

// const ObjectsCreation = ({ onCancel }) => {
//   const [parentOptions, setParentOptions] = useState([]);
//   const [objectTypeOptions, setObjectTypeOptions] = useState([]);
//   const [selectedParentId, setSelectedParentId] = useState("");
//   const [selectedObjectTypeId, setSelectedObjectTypeId] = useState("");
//   const [description, setDescription] = useState("");
//   const [objectName, setObjectName] = useState("");
//   const [shortName, setShortName] = useState("");
//   const [accessToken, setAccessToken] = useState("");
//   const [loading, setLoading] = useState(false);
//   const tokenUrl = "/api/server7/RBAC-0.0.1/oauth/token";

//   // ✅ Get token and load dropdown data
//   const fetchData = async () => {
//     try {
//       const tokenRes = await fetch(tokenUrl, {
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

//       if (!tokenRes.ok) throw new Error("Token fetch failed");
//       const tokenData = await tokenRes.json();
//       const token = tokenData.access_token;
//       setAccessToken(token);

//       const parentRes = await fetch(
//         "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectDetails",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       const parentJson = await parentRes.json();
//       setParentOptions(parentJson.data || []);

//       const typeRes = await fetch(
//         "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectTypeMMDetails",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       const typeJson = await typeRes.json();
//       setObjectTypeOptions(typeJson.data || []);
//     } catch (err) {
//       console.error("Data load error:", err);
//       alert("Failed to load form data.");
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, []);

//   // ✅ Save data
//   const handleSave = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     const payload = {
//       objectTypeId: selectedObjectTypeId,
//       parentId: selectedParentId,
//       objectNames: objectName,
//       shortName: shortName,
//       descriptions: description,
//       createdBy: "Admin",
//     };

//     try {
//       const res = await fetch(
//         "/api/server7/RBAC-0.0.1/RBAC/saveInformation",
//         {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(payload),
//         }
//       );

//       if (!res.ok) throw new Error("Save failed");
//       const result = await res.json();
//       console.log("✅ Save successful:", result);
//       alert("Saved successfully!");

//       // ✅ Redirect to list & reload
//       onCancel(true);
//     } catch (err) {
//       console.error("Error saving:", err);
//       alert("Failed to save data.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isFormValid =
//     selectedParentId && selectedObjectTypeId && objectName && shortName;

//   return (
//     <Fragment>
//       <Container fluid className="p-1">
//         <Form className="m-1">
//           <Row>
//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Parent Name</Form.Label>
//                 <Form.Control
//                   as="select"
//                   value={selectedParentId}
//                   onChange={(e) => setSelectedParentId(e.target.value)}
//                 >
//                   <option value="">-- Select Parent --</option>
//                   {parentOptions.map((p) => (
//                     <option key={p.id} value={p.id}>
//                       {p.objectNames || p.parentId}
//                     </option>
//                   ))}
//                 </Form.Control>
//               </Form.Group>
//             </Col>

//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Object Type</Form.Label>
//                 <Form.Control
//                   as="select"
//                   value={selectedObjectTypeId}
//                   onChange={(e) => setSelectedObjectTypeId(e.target.value)}
//                 >
//                   {/* <option value="">-- Select ObjectType --</option>
//                   {objectTypeOptions.map((o) => (
//                     <option key={o.id} value={o.id}>
//                       {o.objectNames || o.objectTypeId}
//                     </option>
//                   ))}
//                 </Form.Control> */}
//                  <option value="">-- Select ObjectType --</option>
//     {objectTypeOptions.length === 0 ? (
//       <option disabled>Loading...</option>
//     ) : (
//       objectTypeOptions.map((o) => (
//         <option key={o.id} value={o.id}>
//           {o.objectType || o.objectNames || o.objectTypeId || o.name}
//         </option>
//       ))
//     )}
//   </Form.Control>

//               </Form.Group>
//             </Col>

//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Object Name</Form.Label>
//                 <Form.Control
//                   type="text"
//                   value={objectName}
//                   onChange={(e) => setObjectName(e.target.value)}
//                 />
//               </Form.Group>
//             </Col>

//             <Col xs={6}>
//               <Form.Group>
//                 <Form.Label>Short Name</Form.Label>
//                 <Form.Control
//                   type="text"
//                   value={shortName}
//                   onChange={(e) => setShortName(e.target.value)}
//                 />
//               </Form.Group>
//             </Col>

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

//           <Row className="m-1">
//             <Col className="d-flex gap-2">
//               {isFormValid && (
//                 <button
//                   className="submit-button"
//                   onClick={handleSave}
//                   disabled={loading}
//                 >
//                   {loading ? "Saving..." : "Save"}
//                 </button>
//               )}
//               <button
//                 className="cancel-button"
//                 onClick={() => onCancel(false)}
//               >
//                 Cancel
//               </button>
//             </Col>
//           </Row>
//         </Form>
//       </Container>
//     </Fragment>
//   );
// };
// export default ObjectsCreation;


import { Fragment, useState, useEffect, useCallback } from "react";
import { Form, Col, Container, Row, Spinner, Alert } from "react-bootstrap";

const ObjectsUpdate = ({ data = {}, onCancel = () => {} }) => {
  const [parentOptions, setParentOptions] = useState([]);
  const [objectTypeOptions, setObjectTypeOptions] = useState([]);

  const [selectedParentId, setSelectedParentId] = useState("");
  const [selectedObjectTypeId, setSelectedObjectTypeId] = useState("");

  const [objectName, setObjectName] = useState("");
  const [shortName, setShortName] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // APIs
  const tokenUrl = "/api/server7/RBAC-0.0.1/oauth/token";
  const parentUrl = "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectDetails";
  const objectTypeUrl =
    "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectTypeMMDetails";
  const detailsUrl = `/api/server7/RBAC-0.0.1/RBAC/getRbacObjectDetailsById?id=${data.id}`;

  // ⭕ Fetch token
  const fetchToken = useCallback(async () => {
    const res = await fetch(tokenUrl, {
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

    if (!res.ok) throw new Error("Token fetch failed");

    const json = await res.json();
    return json.access_token;
  }, []);

  // ⭕ Fetch Parent List
  const fetchParentData = useCallback(async (token) => {
    const res = await fetch(parentUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const json = await res.json();

    // map correctly
    const parents = (json.data || []).map((p) => ({
      id: p.id,
      name: p.objectNames,
    }));

    return parents;
  }, []);

  // ⭕ Fetch Object Type List
  const fetchObjectTypeData = useCallback(async (token) => {
    const res = await fetch(objectTypeUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const json = await res.json();

    const types = (json.data || []).map((t) => ({
      id: t.id,
      name: t.objectType || t.objectNames || t.objectTypeId,
    }));

    return types;
  }, []);

  // ⭕ Fetch Existing Data
  const fetchSelectedDetails = useCallback(
    async (token) => {
      const res = await fetch(detailsUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch details");

      const json = await res.json();
      return json.data;
    },
    [detailsUrl]
  );

  // ⭕ Load everything on mount
  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);

        const token = await fetchToken();

        const parents = await fetchParentData(token);
        setParentOptions(parents);

        const types = await fetchObjectTypeData(token);
        setObjectTypeOptions(types);

        const details = await fetchSelectedDetails(token);
        if (!details) throw new Error("Invalid details");

        setSelectedParentId(details.parentId || "");
        setSelectedObjectTypeId(details.objectTypeId || "");

        setObjectName(details.objectNames || "");
        setShortName(details.shortName || "");
        setDescription(details.descriptions || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, [
    data.id,
    fetchToken,
    fetchObjectTypeData,
    fetchParentData,
    fetchSelectedDetails,
  ]);

  // ⭕ Update API
  const update = async () => {
    if (!selectedParentId || !selectedObjectTypeId || !objectName || !shortName) {
      alert("Please fill all required fields.");
      return;
    }

    setLoading(true);

    try {
      const token = await fetchToken();

      const payload = {
        id: data.id,
        parentId: selectedParentId,
        objectTypeId: selectedObjectTypeId,
        objectNames: objectName,
        shortName: shortName,
        descriptions: description,
        updateBy: "Admin",
      };

      const res = await fetch(
        "/api/server7/RBAC-0.0.1/RBAC/updateInformation",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.message || "Update failed");
      }

      onCancel();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <Container className="text-center">
        <Spinner animation="border" />
      </Container>
    );

  return (
    <Fragment>
      <Container className="p-2">
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Form>
          {/* Parent Name */}
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label>Parent Name</Form.Label>
                <Form.Control
                  as="select"
                  value={selectedParentId}
                  onChange={(e) => setSelectedParentId(e.target.value)}
                >
                  <option value="">-- Select Parent --</option>
                  {parentOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>

          {/* Object Type */}
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label>Object Type</Form.Label>
                <Form.Control
                  as="select"
                  value={selectedObjectTypeId}
                  onChange={(e) => setSelectedObjectTypeId(e.target.value)}
                >
                  <option value="">-- Select Object Type --</option>
                  {objectTypeOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>

          {/* Object Name */}
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label>Object Name</Form.Label>
                <Form.Control
                  type="text"
                  value={objectName}
                  onChange={(e) => setObjectName(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Short Name */}
          <Row>
            <Col xs={10}>
              <Form.Group>
                <Form.Label>Short Name</Form.Label>
                <Form.Control
                  type="text"
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Description */}
          <Row>
            <Col xs={10}>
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

          {/* Buttons */}
          <Row className="mt-3">
            <Col className="d-flex gap-2">
              <button className="submit-button" onClick={update}>
                Update
              </button>
              <button className="cancel-button" onClick={onCancel}>
                Cancel
              </button>
            </Col>
          </Row>
        </Form>
      </Container>
    </Fragment>
  );
};

export default ObjectsUpdate;
