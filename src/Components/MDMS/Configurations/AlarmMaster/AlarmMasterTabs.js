import { useState, useCallback, useRef } from "react";
import { Tabs } from "antd";

import AlarmMasterCreationReload from "./AlarmMasterCreationReload.js";
import AlarmMasterReload from "./AlarmMasterReload.js";
import AlarmMasterUpdateReload from "./AlarmMasterUpdateReload";


function Alarmmaster() {
  const [activeKey, setActiveKey] = useState("1");
  const tabHistory = useRef(["1"]);
  const [tabs, setTabs] = useState([
    {
      key: "1",
      label: "", // Label is no longer needed
      closable: false,
    },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTabCounter, setNewTabCounter] = useState(1);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleTabChange = (key) => {
    tabHistory.current.push(key);
    setActiveKey(key);
  };

  const handleTodClick = useCallback(
    (rowData) => {
      const newKey = `AlarmMaster-${rowData}`;
      const existingTab = tabs.find((tab) => tab.key === newKey);

      if (!existingTab) {
        if (tabs.length < 7) {
          setTabs((prev) => [
            ...prev,
            {
              key: newKey,
              label: "",
              closable: true,
              data: rowData,
            },
          ]);
          handleTabChange(newKey);
        } else {
          setIsDialogOpen(true);
        }
      } else {
        handleTabChange(newKey);
      }
    },
    [tabs]
  );

  const handleCancel = () => {
    setTabs((prevTabs) => prevTabs.filter((tab) => tab.key !== activeKey));
    tabHistory.current.pop();
    const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
    setActiveKey(previousKey);
    setReloadFlag((prev) => !prev);
  };

  const onEdit = (targetKey, action) => {
    if (action === "remove") {
      const newTabs = tabs.filter((tab) => tab.key !== targetKey);
      setTabs(newTabs);

      if (targetKey === activeKey) {
        tabHistory.current.pop();
        const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
        setActiveKey(previousKey);
      }
    }
  };

  const handleNewTab = () => {
    setNewTabCounter((prev) => {
      const newCounter = prev + 1;
      const newKey = `AlarmMaster-new-${newCounter}`;

      if (tabs.length < 7) {
        setTabs((prevTabs) => [
          ...prevTabs,
          {
            key: newKey,
            label: "",
            closable: true,
            data: {},
          },
        ]);
        handleTabChange(newKey);
      } else {
        setIsDialogOpen(true);
      }

      return newCounter;
    });
  };

  return (
    // Open all table in single tab code

    <div>

      <Tabs
        className="hide-tab-header" //  Apply class to hide nav
        type="editable-card"
        hideAdd
        activeKey={activeKey}
        onChange={handleTabChange}
        onEdit={onEdit}
        items={tabs.map((tab) => ({
          key: tab.key,
          label: tab.label,
          closable: tab.closable,
          children:
            tab.key === "1" ? (
              <AlarmMasterReload
                onalarmName={handleTodClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            ) : tab.key.startsWith("AlarmMaster-new") ? (
              <AlarmMasterCreationReload onCancel={handleCancel} />
            ) : (
              <AlarmMasterUpdateReload data={tab.data} onCancel={handleCancel} />
            ),
        }))}
      />

      {isDialogOpen && (
        <div style={{ color: "red", marginTop: 10 }}>
           Maximum tab limit (7) reached. Please close a tab to continue.
        </div>
      )}
    </div>
  );
}

export default Alarmmaster;
