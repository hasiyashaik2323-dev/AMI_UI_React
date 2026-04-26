import { Fragment, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
// import MainDashboard from "./MainDashboard";/
import { Row } from "react-bootstrap";
import Consumer from "./Consumer";

const ConsumerReload = ({ meterId, data }) => {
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
          <h5 style={{ margin: 0 }}>Panaromic View</h5>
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

      <Consumer key={key} meterId={meterId} data={data}/>

    </Fragment>
  );
};

export default ConsumerReload;

