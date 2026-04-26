import { Fragment, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { QuestionCircleFilled } from "@ant-design/icons";
import MainDashboard from "./MainDashboard";
import { Row } from "react-bootstrap";
import "../../UHES/Reports/styless.css";
import { Modal } from "antd";
import HomeDashboardHelp from "../Others/HomeDashboardHelp";

const MainDashboardreload = ({ onAlarmName, onNewTab }) => {
  const [key, setKey] = useState(0);
  const [isHelpModalVisible, setIsHelpModalVisible] = useState(false);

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
          <h5 style={{ margin: 0 }}>Home Dashboard</h5>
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
            <QuestionCircleFilled
              onClick={() => setIsHelpModalVisible(true)}
              style={{ fontSize: "20px", color: "#fff", cursor: "pointer" }}
            />
          </div>
        </div>
      </Row>

      <MainDashboard key={key} />

      {/* Help Modal */}
      <Modal
        title="Home Dashboard Help"
        open={isHelpModalVisible}
        onCancel={() => setIsHelpModalVisible(false)}
        footer={null}
        width={1000}
        destroyOnClose
      >
        <HomeDashboardHelp />
      </Modal>
    </Fragment>
  );
};

export default MainDashboardreload;
