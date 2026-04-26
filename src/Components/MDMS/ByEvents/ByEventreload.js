import { Fragment, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Row } from "react-bootstrap";
import "../../UHES/Reports/styless.css";
import ByEvent from "./ByEvent";

const ByEventreload = () => {
  const [key, setKey] = useState(0);

  const reloadComponent = () => {
    setKey((prevKey) => prevKey + 1);
  };

  return (
    <Fragment>
      <Row>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "calc(100% - 40px)",
            maxWidth: "100%",
            padding: "10px",
            boxSizing: "border-box",
            marginLeft: "12px",
          }}
          className="form-titles"
        >
          <h5 style={{ margin: 0 }}>By Event</h5>
          <div>
            <FontAwesomeIcon
              icon={faRotateRight}
              onClick={reloadComponent}
              style={{
                color: "#fff",
                cursor: "pointer",
                fontSize: "19px",
                marginRight: "15px",
              }}
            />
          </div>
        </div>
      </Row>

      <ByEvent key={key} />

    </Fragment>
  );
};

export default ByEventreload;