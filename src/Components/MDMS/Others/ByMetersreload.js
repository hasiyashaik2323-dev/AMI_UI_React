import { Fragment, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Row } from "react-bootstrap";
import "../../UHES/Reports/styless.css";
import ByMeters from "./ByMeters";

const ByMetersreload = () => {
  const [key, setKey] = useState(0);

  const reloadComponent = () => {
    setKey((prevKey) => prevKey + 1);
  };

  return (
    <Fragment>
      <Row>
        <div
          className="form-titles"
        >
          <h5 style={{ margin: 0 }}>By Meter</h5>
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

      <ByMeters key={key} />

    </Fragment>
  );
};

export default ByMetersreload;
