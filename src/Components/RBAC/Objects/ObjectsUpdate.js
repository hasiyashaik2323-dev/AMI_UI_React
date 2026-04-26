// // import { Fragment, useState, useEffect } from "react";
// // import { Form, Col, Button, Container, Row, Spinner, Alert } from "react-bootstrap";

// // /**
// //  * ✅ ObjectsUpdate Component
// //  * Allows updating of Meter Status M details:
// //  * Group Name, Meter Status, Status Code, and Description.
// //  */
// // const ObjectsUpdate = ({ data, onCancel }) => {
// //  const [parentOptions, setParentOptions] = useState([]);  // Correctly define parentOptions
// //   const [selectedParentId, setSelectedParentId] = useState("");
// //   const [ObjectTypeOptions, setObjectTypeOptions] = useState([]);  // Correctly define parentOptions
// //   const [selectedObjectTypeId, setSelectedObjectTypeId] = useState("");
// //   const [ObjectType, setObjectType] = useState("");
// //   const [description, setDescription] = useState("");
// //   const [parentName, setParentName] = useState("");
// //   const [objectName, setObjectName] = useState("");
// //   const [shortName,setShortName] = useState("");
// //   // API Endpoints
// //   // ✅ API Endpoints
// // const tokenUrl = "/api/server4/Rbac-0.0.1/oauth/token";
// // const groupUrl = "/api/server4/Rbac-0.0.1/Rbac/getRbacObjectDetails";
// // const statusDetailsUrl = `/api/server4/Rbac-0.0.1/Rbac/getObjectsById?id=${data.id}`;
// // const updateUrl = "/api/server4/Rbac-0.0.1/Rbac/updateInformation";

// //   /**
// //    * 🔑 Fetch OAuth token for API calls.
// //    */
// //   const fetchAccessToken = async () => {
// //     console.log("🔑 Fetching access token...");
// //     const response = await fetch(tokenUrl, {
// //       method: "POST",
// //       headers: { "Content-Type": "application/x-www-form-urlencoded" },
// //       body: new URLSearchParams({
// //         grant_type: "password",
// //         username: "Admin",
// //         password: "Admin@123",
// //         client_id: "fooClientId",
// //         client_secret: "secret",
// //       }),
// //     });

// //     if (!response.ok) {
// //       console.error("❌ Failed to authenticate");
// //       throw new Error("Failed to authenticate");
// //     }

// //     const json = await response.json();
// //     console.log("✅ Access token:", json.access_token);
// //     return json.access_token;
// //   };

// //   /**
// //    * 📋 Fetch all available meter status groups.
// //    */
// //   const fetchGroups = async (token) => {
// //     console.log("📋 Fetching group options...");
// //     const response = await fetch(groupUrl, {
// //       headers: { Authorization: `Bearer ${token}` },
// //     });

// //     const json = await response.json();

// //     if (!response.ok || !json.data || !Array.isArray(json.data)) {
// //       console.error("❌ Invalid group data:", json);
// //       throw new Error("Failed to fetch groups");
// //     }

// //     const groups = json.data.map((g) => ({
// //       id: g.id,
// //       name: g.objectName,
// //     }));

// //     console.log("✅ Groups fetched:", groups);
// //     return groups;
// //   };

// //   /**
// //    * 🔍 Fetch existing meter status details by ID.
// //    */
// //   const fetchStatusDetails = async (token) => {
// //     console.log(`🔍 Fetching status details for ID: ${data.id}...`);
// //     const response = await fetch(statusDetailsUrl, {
// //       headers: { Authorization: `Bearer ${token}` },
// //     });

// //     if (!response.ok) {
// //       console.error("❌ Failed to fetch status details");
// //       throw new Error("Failed to fetch status details");
// //     }

// //     const json = await response.json();
// //     console.log("✅ Status details fetched:", json.data);
// //     return json.data;
// //   };

// //   /**
// //    * 🔄 Initialize: fetch token, groups, and status details.
// //    */
// //   useEffect(() => {
// //     const initialize = async () => {
// //       try {
// //         setLoading(true);
// //         setError(null);

// //         const token = await fetchAccessToken();
// //         const groups = await fetchGroups(token);
// //         setGroupOptions(groups);

// //         const details = await fetchStatusDetails(token);
// //         setObjectType(details.ObjectType || "");
// //         setParentId(details.ParentId || "");
// //         setObjectNames(details.objectName || "");
// //         setShortName(details.shortNameName || "");
// //         setDescription(details.description || "");

// //         // Match the group ID
// //         const matched = groups.find(
// //           (g) =>
// //             g.id?.toString().trim().toLowerCase() ===
// //             details.groupId?.toString().trim().toLowerCase()
// //         );

// //         if (matched) {
// //           console.log("✅ Matched group:", matched);
// //           setSelectedParentId(matched.id);
// //         } else {
// //           console.warn("⚠️ No matching group found for ID:", details.ParentId);
// //           setSelectedGroupId("");
// //         }
// //       } catch (err) {
// //         console.error("❌ Initialization error:", err);
// //         setError(err.message || "Initialization failed");
// //       } finally {
// //         setLoading(false);
// //       }
// //     };

// //     initialize();
// //   }, [data.id]);

// //   /**
// //    * 💾 Update meter status details.
// //    */
// //   const updateStatus = async () => {
// //    if (!selectedParentId || !objectName || !ObjectType || !shortName) {
// //   alert("Object Type, Object Name, Parent, and Short Name are required.");
// //   return;
// // }

// //     }

// //     setLoading(true);
// //     setError(null);

// //     try {
// //       const token = await fetchAccessToken();

// //       const payload = {
// //       objectType: ObjectType,
// //       parentId: selectedParentId,
// //       objectName: objectName,
// //       shortName: shortName,
// //       description: description,
// //       userId: "pratyusha",
// //       };
      


// //       console.log("📦 Update payload:", payload);

// //       const response = await fetch("/api/server7/RBAC-0.0.1/RBAC/updateInformation", {
// //         method: "PUT",
// //         headers: {
// //           "Content-Type": "application/json",
// //           Authorization: `Bearer ${token}`,
// //         },
// //         body: JSON.stringify(payload),
// //       });

// //       if (!response.ok) {
// //         const errorData = await response.json();
// //         console.error("❌ Update failed:", errorData);
// //         throw new Error(errorData.message || "Failed to update status");
// //       }

// //       console.log("✅ Meter Status updated successfully!");
// //       alert("Meter Status updated successfully!");
// //       onCancel();
// //     } catch (err) {
// //       console.error("❌ Update error:", err);
// //       setError(err.message || "Update failed");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   if (loading) {
// //     return (
// //       <Container className="text-center p-3">
// //         <Spinner animation="border" role="status" />
// //       </Container>
// //     );
// //   }

// //   return (
// //     <Fragment>
// //       <Container fluid className="p-1">
// //         {error && (
// //           <Alert variant="danger" dismissible onClose={() => setError(null)}>
// //             {error}
// //           </Alert>
// //         )}

// //         <Form className="m-1 ml-2">
// //           <Row>
// //             <Col xs={6}>
// //               <Form.Group> {/* Changed Form.Parent to Form.Group */}
// //                 <Form.Label>
// //                   <span className="text-danger"></span>Parent Name
// //                 </Form.Label>
// //                 <Form.Control
// //                   as="select"
// //                   value={selectedParentId}
// //                   onChange={(e) => setSelectedParentId(e.target.value)}
// //                 >
// //                   <option value="">-- Select Parent --</option>
// //                   {parentOptions.map((group, idx) => (
// //                     <option key={idx} value={group.id}> {/* Use group.id and group.parentName */}
// //                       {group.parentId}
// //                     </option>
// //                   ))}
// //                 </Form.Control>
// //               </Form.Group>
// //             </Col>
// //             <Col xs={6}>
// //               <Form.Group> {/* Changed Form.Parent to Form.Group */}
// //                 <Form.Label>
// //                   <span className="text-danger">*</span>Object Type
// //                 </Form.Label>
// //                 <Form.Control
// //                   as="select"
// //                   value={selectedObjectTypeId}
// //                   onChange={(e) => setSelectedObjectTypeId(e.target.value)}
// //                 >
// //                   <option value="">-- Select ObjectType --</option>
// //                   {ObjectTypeOptions.map((group, idx) => (
// //                     <option key={idx} value={group.id}> {/* Use group.id and group.parentName */}
// //                       {group.objectTypeId}
// //                     </option>
// //                   ))}
// //                 </Form.Control>
// //               </Form.Group>
// //             </Col>
            
// //             <Col xs={6}>
// //               <Form.Group>
// //                 <Form.Label>
// //                   <span className="text-danger"></span>Object Name
// //                 </Form.Label>
// //                 <Form.Control
// //                   type="text"
// //                   value={objectName}
// //                   onChange={(e) => setObjectType(e.target.value)}
// //                 />
// //               </Form.Group>
// //             </Col>
// //             <Col xs={6}>
// //               <Form.Group>
// //                 <Form.Label>
// //                   <span className="text-danger">*</span>Short Name
// //                 </Form.Label>
// //                 <Form.Control
// //                   type="text"
// //                   value={shortName}
// //                   onChange={(e) => setObjectType(e.target.value)}
// //                 />
// //               </Form.Group>
// //             </Col>
 
// //             <Col xs={6}>
// //               <Form.Group>
// //                 <Form.Label>Description</Form.Label>
// //                 <Form.Control
// //                   type="text"
// //                   value={description}
// //                   onChange={(e) => setDescription(e.target.value)}
// //                 />
// //               </Form.Group>
// //             </Col>
// //           </Row>
 
// //           {/* Action buttons */}
// //           <Row className="m-1">
// //             <Col className="spaced-flex-start" >
// //               <button
// //                 size="sm"
// //                className="submit-button"
// //                 onClick={updateStatus}
// //               >
// //                 Update
// //               </button>
// //               <button
// //                 size="sm"
// //                 className="cancel-button"
// //                 onClick={onCancel}
// //               >
// //                 Cancel
// //               </button>
// //             </Col>
// //           </Row>
// //         </Form>
// //       </Container>
// //     </Fragment>
// //   );
// // };

// // export default ObjectsUpdate;
// import { Fragment, useState, useEffect, useCallback } from "react";
// import { Form, Col, Button, Container, Row, Spinner, Alert } from "react-bootstrap";
 

// const ObjectsUpdate = ({ data = {}, onCancel = () => {} }) => {
//  const [parentOptions, setParentOptions] = useState([]);
//   const [selectedParentId, setSelectedParentId] = useState("");
//   const [ObjectTypeId, setObjectTypeId] = useState("");

//   const [ObjectTypeOptions, setObjectTypeOptions] = useState([]);
//   const [selectedObjectTypeId, setSelectedObjectTypeId] = useState("");
//   const [description, setDescription] = useState("");
//   const [objectName, setObjectName] = useState("");
//   const [shortName, setShortName] = useState("");

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const tokenUrl = "/api/server7/RBAC-0.0.1/oauth/token";
//     const groupUrl = "/api/server7/RBAC-0.0.1/RBAC/getRbacObjectDetails";
//  const statusDetailsUrl = `/api/server7/RBAC-0.0.1/RBAC/getRbacObjectDetailsById?id=${data.id}`;
 
//   /**
//    * 🔑 Fetch OAuth token for API calls.
//    */
//   const fetchAccessToken = useCallback(async () => {
//     console.log("🔑 Fetching access token...");
//     const response = await fetch(tokenUrl, {
//       method: "POST",
//       headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       body: new URLSearchParams({
//         grant_type: "password",
//         username: "Admin",
//         password: "Admin@123",
//         client_id: "fooClientId",
//         client_secret: "secret",
//       }),
//     });
 
//     if (!response.ok) {
//       console.error("❌ Failed to authenticate");
//       throw new Error("Failed to authenticate");
//     }
 
//     const json = await response.json();
//     console.log("✅ Access token:", json.access_token);
//     return json.access_token;
//   }, []);
 
//   /**
//    * 📋 Fetch all available meter status groups.
//    */
//   const fetchGroups = useCallback(async (token) => {
//     console.log("📋 Fetching group options...");
//     const response = await fetch(groupUrl, {
//       headers: { Authorization: `Bearer ${token}` },
//     });
 
//     const json = await response.json();
 
//     if (!response.ok || !json.data || !Array.isArray(json.data)) {
//       console.error("❌ Invalid group data:", json);
//       throw new Error("Failed to fetch groups");
//     }
 
//     console.log("✅ Group API Raw Data:", json.data);
// const groups = (json.data || []).map((g) => ({
//   id: g.id,
//   name:g.objectTypeId,
// }));
//     console.log("✅ Groups fetched:", groups);
//     return groups;
//   }, []);
 
//   /**
//    * 🔍 Fetch existing meter status details by ID.
//    */
//   const fetchStatusDetails = useCallback(async (token) => {
//     console.log(`🔍 Fetching status details for ID: ${data.id}...`);
//     const response = await fetch(statusDetailsUrl, {
//       headers: { Authorization: `Bearer ${token}` },
//     });
 
//     if (!response.ok) {
//       console.error("❌ Failed to fetch status details");
//       throw new Error("Failed to fetch status details");
//     }
 
//     const json = await response.json();
//     console.log("✅ Status details fetched:", json.data);
//     return json.data;
//   }, [data.id, statusDetailsUrl]);
 
//   /**
//    * 🔄 Initialize: fetch token, groups, and status details.
//    */
//   useEffect(() => {
//     const initialize = async () => {
//   try {
//     setLoading(true);
//     setError(null);
 
//     const token = await fetchAccessToken();
//     const groups = await fetchGroups(token);
//     setParentOptions(groups);
 
//     const details = await fetchStatusDetails(token);
 
//     if (!details) {
//       console.warn("⚠️ No details returned for ID:", data.id);
//       setError(`No valid details returned for ID: ${data.id}`);
//       setLoading(false);
//       return;
//     }
 
//      setObjectTypeId(details.objectTypeId || "");
//         setSelectedParentId(details.parentId || "");
//         setObjectName(details.objectNames || "");
//         setShortName(details.shortName || "");
//         setDescription(details.descriptions || "");
//     // Match the group ID
//     const matched = groups.find(
//       (g) =>
//         g.id?.toString().trim().toLowerCase() ===
//         details.parentId?.toString().trim().toLowerCase()
//     );
 
//     if (matched) {
//       console.log("✅ Matched group:", matched);
//       setSelectedParentId(matched.id);
//     } else {
//       console.warn("⚠️ No matching group found for ID:", details.parentId);
//       setSelectedParentId("");
//     }
//   } catch (err) {
//     console.error("❌ Initialization error:", err);
//     setError(err.message || "Initialization failed");
//   } finally {
//     setLoading(false);
//   }
// };
 
//   initialize();
//   }, [data.id, fetchAccessToken, fetchGroups, fetchStatusDetails]); // ✅ fixed dependencies
 
//   /**
//    * 💾 Update meter status details.
//    */
//   const updateStatus = async () => {
//      if (!selectedParentId || !ObjectTypeId || !objectName || !shortName) {
//       alert("Parent, Object Type, Object Name, and Short Name are required.");
//       return;
//     }
 
//     setLoading(true);
//     setError(null);
 
//     try {
//       const token = await fetchAccessToken();
 
//       const payload = {
//        id: data.id,
//         parentId: selectedParentId,
//         objectNames: objectName,
//         shortName: shortName,
//         descriptions: description,
//         createdBy: "Admin",
//         updateBy: "Admin"

//       };
 
//       console.log("📦 Update payload:", payload);
 
//       const response = await fetch("/api/server7/RBAC-0.0.1/RBAC/updateInformation", {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(payload),
//       });
 
//       if (!response.ok) {
//         const errorData = await response.json();
//         console.error("❌ Update failed:", errorData);
//         throw new Error(errorData.message || "Failed to update status");
//       }
 
//       console.log("✅ Object Types updated successfully!");
//      //alert("Object Types updated successfully!");
//       onCancel();
//     } catch (err) {
//       console.error("❌ Update error:", err);
//       setError(err.message || "Update failed");
//     } finally {
//       setLoading(false);
//     }
//   };
 
//   if (loading) {
//     return (
//       <Container className="text-center p-3">
//         <Spinner animation="border" role="status" />
//       </Container>
//     );
//   }
 
//   return (
//     <Fragment>
//       <Container fluid className="p-1">
//         {error && (
//           <Alert variant="danger" dismissible onClose={() => setError(null)}>
//             {error}
//           </Alert>
//         )}
 
//         <Form className="m-1 ml-2">
//           {/* Parent Dropdown */}
//           <Row>
//             <Col xs={10}>
//               <Form.Group controlId="group-select">
//                 <Form.Label>
//                   <span className="text-danger">*</span> Parent Name
//                 </Form.Label>
//                  <Form.Control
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
//           </Row>
 
//           {/* Object Type */}
//           <Row>
//             <Col xs={10}>
//               <Form.Group controlId="Object-Type-input">
//                 <Form.Label>
//                   <span className="text-danger">*</span> Object Type
//                 </Form.Label>
//                 <Form.Control
//                   as="select"
//                   value={selectedObjectTypeId}
//                   onChange={(e) => setSelectedObjectTypeId(e.target.value)}
//                 >
//                   <option value="">-- Select ObjectType --</option>
//     {ObjectTypeOptionsbjectTypeOptions.length === 0 ? (
//       <option disabled>Loading...</option>
//     ) : (
//       ObjectTypeOptions.map((o) => (
//         <option key={o.id} value={o.id}>
//           {o.objectType || o.objectNames || o.objectTypeId || o.name}
//         </option>
//       ))
//     )}
//                 </Form.Control>

//               </Form.Group>
//             </Col>
//           </Row>
//           {/* Object Name */}
//           <Row>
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
//           </Row>
//           {/* Description */}
//           <Row>
//             <Col xs={10}>
//               <Form.Group controlId="description-input">
//                 <Form.Label>Description</Form.Label>
//                 <Form.Control
//                   type="text"
//                   value={description}
//                   onChange={(e) => setDescription(e.target.value)}
//                 />
//               </Form.Group>
//             </Col>
//           </Row>
 
//           {/* Action buttons */}
//           <Row className="m-1">
//             <Col className="spaced-flex-start">
//               <button size="sm" className="submit-button" onClick={updateStatus}>
//                 Update
//               </button>
//               <button size="sm" className="cancel-button" onClick={onCancel}>
//                 Cancel
//               </button>
//             </Col>
//           </Row>
//         </Form>
//       </Container>
//     </Fragment>
//   );
// };
 
// export default ObjectsUpdate;
 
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
