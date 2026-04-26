import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Row } from 'react-bootstrap';
import { Fragment, useState, useEffect } from "react";
import FieldDeviceAttributeList from "./FieldDeviceAttributes";

const FieldDeviceAttributeReload = ({ onFieldDeviceId, onNewTab, reloadFlag }) => {
    // 🔹 State to manage dynamic re-rendering of field device attribute using the key
    const [key, setKey] = useState(0);

    /**
     * 🔄 Manually triggers reload by changing the key
     */
    const reloadComponent = () => {
        setKey(prevKey => {
            const newKey = prevKey + 1;
            console.log(`🔄 Manual reload triggered. Component key changed from ${prevKey} to ${newKey}`);
            return newKey;
        });
    };

    /**
     * 🔁 Automatically triggers a reload whenever the reloadFlag prop changes
     */
    useEffect(() => {
        console.log("🛎 reloadFlag changed. Triggering auto-reload...");
        setKey(prevKey => {
            const newKey = prevKey + 1;
            console.log(`🔁 Auto reload. Component key changed from ${prevKey} to ${newKey}`);
            return newKey;
        });
    }, [reloadFlag]);

    return (
        <Fragment>
            <Row>
                <div

                    className="form-title-cmds"
                >
                    {/* 🔹 Title and reload icon */}
                    <h5 style={{ margin: 0 }}>Field Device Attributes</h5>
                    <FontAwesomeIcon
                        icon={faRotateRight}
                        onClick={reloadComponent}
                        className="reload-icon"
                        title="Reload"
                    />
                </div>
            </Row>

            {/* 🔄 Dynamic reload of the MeterMakeList component */}
            <FieldDeviceAttributeList
                key={key}
                onFieldDeviceId={(val) => {
                    console.log("📦 onFieldDeviceId callback triggered with value:", val);
                    onFieldDeviceId(val);
                }}
                onNewTab={(val) => {
                    console.log("🆕 onNewTab callback triggered with value:", val);
                    onNewTab(val);
                }}
            />
        </Fragment>
    );
};

export default FieldDeviceAttributeReload;
