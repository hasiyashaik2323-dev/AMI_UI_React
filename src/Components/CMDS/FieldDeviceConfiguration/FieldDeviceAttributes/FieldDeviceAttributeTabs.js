import { useState } from "react";
import CreateFieldDeviceAttributeReload from "./FieldDeviceAttributeCreationReload";
import FieldDeviceAttributeReload from "./FieldDeviceAttributesReload";
import FieldDeviceAttributeUpdateReload from "./FieldDeviceAttributeUpdateReload";

function FieldDeviceAttributesTabs() {
    const [activeKey] = useState("1");
    const [selectedRowData, setSelectedRowData] = useState(null);
    const [newTabMode, setNewTabMode] = useState(false);
    const [reloadFlag, setReloadFlag] = useState(false);

    const handleAttributeClick = (rowData) => {
        console.log("➡️ Meter Field Device Attribute:", rowData);
        setSelectedRowData(rowData);
        setNewTabMode(false);
    };

    const handleNewTab = () => {
        console.log("➕ New Field Device Attribute requested");
        setSelectedRowData(null);
        setNewTabMode(true);
    };

    const handleCancel = () => {
        console.log("❌ Cancel update/new");
        setSelectedRowData(null);
        setNewTabMode(false);
        setReloadFlag((prev) => !prev);
    };

    return newTabMode ? (
        <CreateFieldDeviceAttributeReload onCancel={handleCancel} />
    ) : 
    selectedRowData ? (
     <FieldDeviceAttributeUpdateReload data={selectedRowData} onCancel={handleCancel} />
    ) :
     (
        <FieldDeviceAttributeReload
            onFieldDeviceId ={handleAttributeClick}
            onNewTab={handleNewTab}
            reloadFlag={reloadFlag}
        />
    );
}

export default FieldDeviceAttributesTabs;
