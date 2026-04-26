import { useState } from "react";
import MeterStatusGroupUpdateReload from "./MeterStatusGroupUpdationReload";
import MeterStatusGroupReload from "./MeterStatusGroupReload";
import CreateMeterStatusGroupReload from "./MeterStatusGroupCreationReload";

function MeterStatusGroupTabs() {
 const [activeKey] = useState("1");
    const [selectedRowData, setSelectedRowData] = useState(null);
    const [newTabMode, setNewTabMode] = useState(false);
    const [reloadFlag, setReloadFlag] = useState(false);

  const handleMeterStatusGroupClick = (rowData) => {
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
        <CreateMeterStatusGroupReload onCancel={handleCancel} />
    ) :  selectedRowData ? (
            <MeterStatusGroupUpdateReload
              data={selectedRowData}
              onCancel={handleCancel}
            />
          ) : (
            <MeterStatusGroupReload
              onMeterStatusGroup={handleMeterStatusGroupClick} 
              onNewTab={handleNewTab}
              reloadFlag={reloadFlag}
              

            />
        
  );
}

export default MeterStatusGroupTabs;
