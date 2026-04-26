import { Fragment, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { QuestionCircleFilled } from "@ant-design/icons";
// import MainDashboard from "./MainDashboard";/
import { Row } from "react-bootstrap";
import { Modal } from "antd";
import PanoramicView from "./PanoramicView";

const PanoramicViewReload = ({ openTab }) => {
  const [key, setKey] = useState(0);
  const [isHelpModalVisible, setIsHelpModalVisible] = useState(false);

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

      <PanoramicView key={key} openTab={openTab}/>

    </Fragment>
  );
};

export default PanoramicViewReload;

