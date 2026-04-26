import { Fragment, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Row } from "react-bootstrap";
import EventOutages from "./EventOutages";

const EventOutageReload = ({ meterId, data }) => {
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
          <h5 style={{ margin: 0 }}>Outages and Events</h5>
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

      <EventOutages key={key} meterId={meterId} data={data}/>

    </Fragment>
  );
};

export default EventOutageReload;