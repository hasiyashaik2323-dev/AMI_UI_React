import { useState } from "react";
import { Tabs } from "antd";
import MeterManufacturerUpdateReload from "./MeterManufacturerUpdationReload";
import MetermanufacturerReload from "./MeterManufacturerReload";
import MeterManufacturerCreationReload from "./MeterManufacturerCreationReload.js";

function MeterManufacturerTabs() {
 const [activeKey] = useState("1");
    const [selectedRowData, setSelectedRowData] = useState(null);
    const [newTabMode, setNewTabMode] = useState(false);
    const [reloadFlag, setReloadFlag] = useState(false);

  const handleCManufacturerClick = (rowData) => {
     console.log("➡️ Meter Field Device type:", rowData);
        setSelectedRowData(rowData);
        setNewTabMode(false);
    };

    const handleNewTab = () => {
        console.log("➕ New Field Device type requested");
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
        <MeterManufacturerCreationReload onCancel={handleCancel} />
    ) :  selectedRowData ? (
            <MeterManufacturerUpdateReload
              data={selectedRowData}
              onCancel={handleCancel}
            />
          ) : (
            <MetermanufacturerReload
              onManfacuturer={handleCManufacturerClick}
               onNewTab={handleNewTab}
               reloadFlag={reloadFlag}

            />
            );
}

export default MeterManufacturerTabs;
