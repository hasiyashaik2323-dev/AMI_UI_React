import React, { useState, useCallback, useEffect } from "react";
import {
  Layout,
  Menu,
  Tabs, // ✅ Added this
  Button,
  Typography
} from "antd";
import {
  HomeOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  AppstoreOutlined
} from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import Logo from "../../Assets/images/img5.png";
import Logo1 from "../../Assets/images/img5.png";
// import "../../Layout.css";
//import Screen1 from "../RBAC/Screen1";
//import Screen2 from "../RBAC/Screen2";
//import Screen3 from "../RBAC/Screen3";
//import Screen4 from "../RBAC/Screen4";
//import Screen5 from "../RBAC/Screen5";
// import MeterStatusMList from "./MeterStatus/MeterStatus";
// import MeterStatusCreation from "./MeterStatus/MeterStatusCreation";
// import MeterStatusTabs from "./MeterStatus/MeterStatusTabs";
// import MeterStatusUpdate from "./MeterStatus/MeterStatusUpdate"
// import MeterStatusReload from "./MeterStatus/MeterStatusReload";
// import MeterStatusCreationreload from "./MeterStatus/MeterStatusCreationreload";
//import ObjectTypesList from "./ObjectTypes/ObjectTypes"; 
//import ObjectTypesReload from "./ObjectTypes/ObjectTypesReload";
//import ObjectTypesCreation from  "./ObjectTypes/ObjectTypesCreation";
//import ObjectTypesCreationReload from  "./ObjectTypes/ObjectTypesCreationReload" ;
import ObjectTypesTabs from "./ObjectTypes/ObjectTypesTabs" ;
//import ObjectsList from "./Objects/Objects";
//import ObjectsCreation from "./Objects/ObjectsCreation";
import ObjectsUpdate from "./Objects/ObjectsUpdate";
import ObjectsUpdateReload from "./Objects/ObjectsUpdateReload"
//import ObjectsReload from "./Objects/ObjectsReload";
//import ObjectsCreationReload from  "./Objects/ObjectsCreationReload" ;
import ObjectsTabs from "./Objects/ObjectsTabs" ;
// import ObjectTypesUpdate from "./ObjectTypes/ObjectTypesUpdate";
// import ObjectTypesUpdateReload from "./ObjectTypes/ObjectTypesUpdateReload";

const { Header, Sider, Content } = Layout;
const { TabPane } = Tabs;
const { SubMenu } = Menu;
const { Title } = Typography;

const componentsMap = {
  //screen1 : Screen1,
  //screen2 : Screen2,
  //screen3 : Screen3,
  //screen4 : Screen4,
  //screen5 : Screen5,
  // MeterStatusMList:MeterStatusMList,
  // MeterStatusCreation:MeterStatusCreation,
  // MeterStatusTabs:MeterStatusTabs,
  // MeterStatusUpdate:MeterStatusUpdate,
  // MeterStatusReload:MeterStatusReload,
  // MeterStatusCreationreload:MeterStatusCreationreload,
  //ObjectTypesList:ObjectTypesList,
  // ObjectTypesReload:ObjectTypesReload,
  // ObjectTypesCreation:ObjectTypesCreation,
  // ObjectTypesCreationReload:ObjectTypesCreationReload,
   ObjectTypesTabs:ObjectTypesTabs,
  //  ObjectTypesUpdate:ObjectTypesUpdate,
  //  ObjectTypesUpdateReload:ObjectTypesUpdateReload,
  //ObjectsList:ObjectsList,
  //ObjectsCreation:ObjectsCreation,
  ObjectsUpdate:ObjectsUpdate,
  ObjectsUpdateReload:ObjectsUpdateReload,

  // ObjectsReload:ObjectsReload,
  // ObjectsCreationReload:ObjectsCreationReload,
  ObjectsTabs:ObjectsTabs,
  //ObjectsUpdateReload:ObjectsUpdateReload,

};

const RbacDashboard = () => {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();
  const [activeKey, setActiveKey] = useState("");
  const [tabs, setTabs] = useState([{ key: "", title: "" } ]);
  const username = localStorage.getItem("username");
  const [isHovered, setIsHovered] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handleTabChange = useCallback((newActiveKey) => {
    setActiveKey(newActiveKey);
  }, []);

  const handleTabClose = useCallback(
    (targetKey) => {
      setTabs((prevTabs) => {
        if (prevTabs.length === 1) return prevTabs;
        const filteredTabs = prevTabs.filter((tab) => tab.key !== targetKey);
        if (activeKey === targetKey && filteredTabs.length > 0) {
          const newActiveKey = filteredTabs[filteredTabs.length - 1].key;
          setActiveKey(newActiveKey);
        }
        return filteredTabs;
      });
    },
    [activeKey]
  );

  const handleMenuClick = useCallback(({ key }) => {
    setTabs((prev) => {
      if (prev.some((tab) => tab.key === key)) {
        setActiveKey(key);
        return prev;
      }

      if (prev.length >= 7) {
        setIsDialogOpen(true);
        return prev;
      }

      setActiveKey(key);
      return [...prev, { key, title: key.charAt(0).toUpperCase() + key.slice(1) }];
    });
  }, []);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        width={200}
        collapsedWidth={60}
        style={{
          position: "fixed",
          height: "100vh",
          transition: "all 0.3s ease",
          backgroundColor: "#293846",
          overflowY: "auto",
          overflowX: "hidden"
        }}
      >
        <div
          className="logo"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "64px"
          }}
        >
          {collapsed ? (
            <img src={Logo1} alt="Collapsed Logo" style={{ width: "40px", height: "40px" }} />
          ) : (
            <img src={Logo} alt="Expanded Logo" style={{ width: "120px", height: "40px" }} />
          )}
        </div>
        <Menu
          mode="inline"
          style={{ backgroundColor: "#293846" }}
          theme="dark"
          onClick={handleMenuClick}
        >
          <SubMenu
            key="home"
            icon={<HomeOutlined />}
            title="Screens"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
        
            {/* <Menu.Item
              key="MeterStatusMList"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              MeterStatus
            </Menu.Item>
            <Menu.Item
              key="MeterStatusCreation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              MeterStatusCreation
            </Menu.Item>
            <Menu.Item
              key="MeterStatusUpdate"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              MeterStatusUpdate
            </Menu.Item>
            <Menu.Item
              key="MeterStatusTabs"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              MeterStatusTabs
            </Menu.Item>
            <Menu.Item
              key="MeterStatusReload"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              MeterStatus Reload
            </Menu.Item>
            <Menu.Item
              key="MeterStatusCreationreload"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              MeterStatus CreationReload
            </Menu.Item> */}
            {/* <Menu.Item
              key="ObjectTypesList"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectTypesList            
            </Menu.Item> */}
            {/* <Menu.Item
              key="ObjectTypesReload"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectTypesReload            
            </Menu.Item>
            <Menu.Item
              key="ObjectTypesCreation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectTypesCreation            
            </Menu.Item>
            <Menu.Item
              key="ObjectTypesCreationReload"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectTypesCreationReload            
            </Menu.Item> */}
            <Menu.Item
              key="ObjectTypesTabs"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectTypesTabs            
            </Menu.Item>
            <Menu.Item
              key="ObjectsUpdate"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectsUpdate            
            </Menu.Item>
            <Menu.Item
              key="ObjectsUpdateReload"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectsUpdateReload            
            </Menu.Item>

            
            {/* <Menu.Item
              key="ObjectsList"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectsList 
           </Menu.Item> */}
           
         
           {/* <Menu.Item
              key="ObjectsCreation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectsCreation 
           </Menu.Item>
           <Menu.Item
              key="ObjectsReload"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectsReload            
            </Menu.Item>
            
            <Menu.Item
              key="ObjectsCreationReload"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectsCreationReload            
            </Menu.Item> */}
            <Menu.Item
              key="ObjectsTabs"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ObjectsTabs            
            </Menu.Item>
          </SubMenu>
        </Menu>
      </Sider>

      {/* Main Layout */}
      <Layout style={{ marginLeft: collapsed ? 60 : 200, transition: "all 0.3s ease" }}>
        {/* Header */}
        <Header
          style={{
            position: "fixed",
            top: 0,
            zIndex: 1000,
            width: `calc(100% - ${collapsed ? 60 : 200}px)`,
            padding: "0 16px",
            background: "#f3f3f4",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "50px"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h4
              style={{ margin: 0, color: "#293846", cursor: "pointer" }}
              onClick={() => navigate("/modules")}
            >
              R-BAC
            </h4>
            <Button
              type="text"
              onClick={() => setCollapsed(!collapsed)}
              style={{
                marginLeft: "10px",
                border: "2px solid #0081c2",
                borderRadius: "5px",
                backgroundColor: "#0081c2",
                color: "white",
                width: "30px",
                height: "26px"
              }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </Button>
          </div>
          <div
            onClick={() => setIsHovered((prev) => !prev)}
            style={{ position: "relative", cursor: "pointer" }}
          >
            <FontAwesomeIcon icon={faUser} color="#1890ff" />
            <span
              style={{ marginLeft: "8px", fontWeight: "bolder", color: "#1890ff" }}
            >
              {username}
            </span>
            {isHovered && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  right: "0",
                  backgroundColor: "#fff",
                  boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
                  borderRadius: "5px",
                  zIndex: 1000,
                  width: "150px",
                  padding: "10px"
                }}
              >
                <span
                  style={{ cursor: "pointer", fontWeight: "bold", color: "black" }}
                  onClick={() => alert("Profile Clicked")}
                >
                  Profile
                </span>
                <br />
                <span
                  style={{ cursor: "pointer", fontWeight: "bold", color: "black" }}
                  onClick={handleLogout}
                >
                  Logout
                </span>
              </div>
            )}
          </div>
        </Header>

        {/* Content */}
        <Content style={{ marginTop: "52px", padding: "6px" }}>
          <Tabs
            hideAdd
            onChange={handleTabChange}
            activeKey={activeKey}
            type="editable-card"
            onEdit={(targetKey, action) => {
              if (action === "remove") {
                handleTabClose(targetKey);
              }
            }}
          >
            {tabs.map((tab) => (
              <TabPane tab={tab.title} key={tab.key}>
                {componentsMap[tab.key]
                  ? React.createElement(componentsMap[tab.key])
                  : null}
              </TabPane>
            ))}
          </Tabs>
        </Content>
      </Layout>
    </Layout>
  );
};

export default RbacDashboard;