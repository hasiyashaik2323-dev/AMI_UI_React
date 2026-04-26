import { useState, useCallback, useRef } from "react";
import { Tabs } from "antd";
import DLMSCommandsList from "./DLMSCommandsList";
import DLMSCommandName from "./DLMSCommandName";
import NewDLMSCommand from "./NewDLMSCommand";
import NewDLMSCommandsList from "./NewDLMSCommandsList";

function DLMSCommandsListTabs(){
    const[activekey,setActiveKey]=useState("1")
    const tabHistory = useRef(["1"]);
    const[tabs,setTabs]=useState([
        {
            key:"1",
            label:"DLMS Command Data",
            closable:false,
        },
    ]);
    const[isDialogOpen,setIsDialogOpen] = useState(false);
    const [newTabCounter, setNewTabCounter] = useState(1);
    const [newcommandCounter,setNewCommandCounter]=useState(1);
    
    const handleTabChange = (key) => {
    tabHistory.current.push(key); 
    setActiveKey(key);
  };
    let cmdID=null;
    const handleDLMSCommandNameClick = useCallback(
          (rowData)=>{
            cmdID=rowData.ID;
            console.log('row data of command list:',cmdID);
            const newkey = `dlmscommand-${cmdID}`;
            const existingTab = tabs.find((tab)=>tab.key == newkey);
            if (!existingTab) {
                if (tabs.length < 7) {
                  setTabs((prevTabs) => [
                    ...prevTabs,
                    {
                      key: newkey,
                      label: "DLMS Command List",
                      closable: true,
                      data: rowData,
                    },
                  ]);
                  handleTabChange(newkey); 
                } else {
                  setIsDialogOpen(true); 
                }
              } else {
                handleTabChange(newkey); 
              }
        },
        [tabs]
    )

    const handleCancel = () => {
      setTabs((prevTabs) => prevTabs.filter((tab) => tab.key !== activekey));
      tabHistory.current.pop(); 
      const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
      setActiveKey(previousKey); 
    };

    const onEdit = (targetKey, action) => {
        if (action === "remove") {
          const newTabs = tabs.filter((tab) => tab.key !== targetKey);
          setTabs(newTabs);
        }
        
      if (targetKey === activekey) {
        tabHistory.current.pop();
        const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
        setActiveKey(previousKey);
      }
    }

    const handleNewCommandList = () => {
      const newKey = `dlmscommandlist-new-${newTabCounter}`;

      if (tabs.length < 7) {
          setTabs((prevTabs) => [
              ...prevTabs,
              {
                  key: newKey,
                  label: 'New DLMS Command List',
                  closable: true,
                  data: {}, 
              },
          ]);
          setNewTabCounter(newTabCounter + 1);
          handleTabChange(newKey);
      }
  };
  const handleNewCommand=()=>{
    const newcommandKey=`dlmscommand-new-${newcommandCounter}`;
    if (tabs.length < 7) {
      setTabs((prevTabs) => [
          ...prevTabs,
          {
              key: newcommandKey,
              label: 'New DLMS Command',
              closable: true,
              data: {}, 
          },
      ]);
      setNewCommandCounter(newcommandCounter + 1);
      handleTabChange(newcommandKey);
  }
  };

  return (
  <div>
  <Tabs
      type="editable-card"
      hideAdd
      activeKey={activekey}
      onChange={handleTabChange}
      onEdit={onEdit}
      items={tabs.map((tab) => ({
        key: tab.key,
        label: tab.label,
        children: tab.key === "1" ? (
          <DLMSCommandsList onDLMSCommandName={handleDLMSCommandNameClick} onNewTab={handleNewCommandList} />
        ) : tab.key.startsWith("dlmscommandlist-new") ? (
          <NewDLMSCommandsList onCancel={handleCancel} />
        ) : tab.key.startsWith("dlmscommand-new") ? (
          <NewDLMSCommand onCancel={handleCancel}/>
        ):(
          <DLMSCommandName data={tab.data} onCancel={handleCancel} onNewCommand={handleNewCommand} />
        ),
        closable: tab.closable,
      }))}
  />
</div>
);
}
export default DLMSCommandsListTabs;