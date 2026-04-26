import { Fragment, useState, useEffect } from "react";
import { Row } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import TodMasterList from "./TodMaster";
import TodMasterCreationReload from "./TodMasterCreationReload";
import TodMasterUpdateReload from "./TodMasterUpdateReload";

const TodMasterReload = ({ reloadFlag }) => {
  const [key, setKey] = useState(0);
  const [mode, setMode] = useState("list"); // list | edit | new
  const [selectedRowData, setSelectedRowData] = useState(null);

  const reloadComponent = () => {
    setKey(prev => prev + 1);
  };

  useEffect(() => {
    setKey(prev => prev + 1);
  }, [reloadFlag]);

  const handleEdit = (rowData) => {
    setSelectedRowData(rowData);
    setMode("edit");
  };

  const handleNew = () => {
    setSelectedRowData(null);
    setMode("new");
  };

  const handleCancel = () => {
    setMode("list");
    setSelectedRowData(null);
    reloadComponent(); // Optionally reload the list after cancel
  };

  return (
    <Fragment>
      {mode === "list" && (
        <Row>
          <div
            className="form-titles"
          >
            <h5 style={{ margin: 0 }}>TOD Master List</h5>
            <FontAwesomeIcon
              icon={faRotateRight}
              onClick={reloadComponent}
              style={{
                color: "#F8F9FA",         // light gray like header
                cursor: 'pointer',
                fontSize: '18px',         // slightly smaller for icon harmony
                marginRight: '10px',
                fontWeight: 'normal',     // make sure it’s not bold
                fontStyle: 'normal',
                lineHeight: 'normal'      // avoids thick/bold rendering
              }}
              title="Reload"
            />
          </div>
        </Row>
      )}

      {mode === "list" && (
        <TodMasterList
          key={key}
          ontodName={handleEdit}
          onNewTab={handleNew}
        />
      )}

      {mode === "edit" && (
        <TodMasterUpdateReload data={selectedRowData} onCancel={handleCancel} />
      )}

      {mode === "new" && (
        <TodMasterCreationReload onCancel={handleCancel} />
      )}
    </Fragment>
  );
};

export default TodMasterReload;
