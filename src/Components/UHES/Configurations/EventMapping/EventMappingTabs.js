import { useState, useCallback, useRef } from "react";
import { Tabs } from "antd";
import EventMapping from "./EventMapping.js";
import NewEventMapping from "./NewEventMapping.js";

function EventMappingTabs() {
  const [activeKey, setActiveKey] = useState("1");
  const [tabs, setTabs] = useState([
    {
      key: "1",
      label: "Event Mapping",
      closable: false,
    },
  ]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTabCounter, setNewTabCounter] = useState(1);


  // Keep track of tab navigation history
  const tabHistory = useRef(["1"]);

  // Update active tab and track history
  const handleTabChange = (key) => {
    tabHistory.current.push(key); // Add the current tab to history
    setActiveKey(key);
  };

  // Handle "Profile Name" click to create a new tab
  const handleNewEventMapping =()=>{
      const newKey = `neweventmapping-${newTabCounter}`;
      const existingTab = tabs.find((tab) => tab.key === newKey);

      if (!existingTab) {
        if (tabs.length < 7) {
          setTabs((prevTabs) => [
            ...prevTabs,
            {
              key: newKey,
              label: "New Event Mapping",
              closable: true,
            },
          ]);
          handleTabChange(newKey); // Set the new tab as active
        } else {
          setIsDialogOpen(true); // Show dialog if the tab limit is reached
        }
      } else {
        handleTabChange(newKey); // Switch to existing tab
      }
    };

  // Handle tab close
  const onEdit = (targetKey, action) => {
    if (action === "remove") {
      const newTabs = tabs.filter((tab) => tab.key !== targetKey);
      setTabs(newTabs);

      if (targetKey === activeKey) {
        // Switch to the previous tab when the active tab is closed
        tabHistory.current.pop(); // Remove the current tab from history
        const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
        setActiveKey(previousKey);
      }
    }
  };

  const handleCancel = () => {
    setTabs((prevTabs) => prevTabs.filter((tab) => tab.key !== activeKey));
    tabHistory.current.pop(); 
    const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
    setActiveKey(previousKey); 
  };

  return (
    <div>
      <Tabs
        type="editable-card"
        hideAdd
        activeKey={activeKey}
        onChange={handleTabChange}
        onEdit={onEdit}
        items={tabs.map((tab) => ({
          key: tab.key,
          label: tab.label,
          children:
            tab.key === "1" ? (
              <EventMapping onNewTab={handleNewEventMapping}  />
            ) : (
              <NewEventMapping onCancel={handleCancel}  />
            ),
          closable: tab.closable,
        }))}
      />
    </div>
  );
}

export default EventMappingTabs;
