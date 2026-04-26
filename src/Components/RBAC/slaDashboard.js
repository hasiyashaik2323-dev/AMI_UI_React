import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Layout, Menu, Tabs, Button, Input, AutoComplete, Typography  } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import {
  HomeOutlined,
  UserOutlined,
  SearchOutlined,
  SettingOutlined,
  MenuOutlined,
  AppstoreOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import '../../Layout.css';
import Logo from "../../Assets/images/logo.png";
import Logo1 from "../../Assets/images/img5.png";
 
const { Header, Sider, Content } = Layout;
const { TabPane } = Tabs;
const { SubMenu } = Menu;
const { Title } = Typography;

const SlaDashboard = () => {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();
  const [activeKey, setActiveKey] = useState("dashboard");
  const [tabs, setTabs] = useState([{ key: "dashboard", title: "Dashboard" }]);
  const username = localStorage.getItem("username");
  const [isHovered, setIsHovered] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleLogout = () => {
    localStorage.clear(); // Clears local storage
    navigate("/"); // Redirect to home/login page
  };
 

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
          overflowX: "hidden",
        }}
      >
        <div
          className="logo"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "64px",
          }}
        >
          {collapsed ? (
            <img src={Logo1} alt="Collapsed Logo" style={{ width: "40px", height: "40px" }} />
          ) : (
            <img src={Logo} alt="Expanded Logo" style={{ width: "120px", height: "40px" }} />
          )}
        </div>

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
            height: "50px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <h4 style={{ margin: 0 , color:"#293846", cursor:"pointer"}} onClick={() => navigate('/modules')}>SLA</h4>
          <Button
            type="text"
            onClick={() => setCollapsed(!collapsed)}
            style={{ marginLeft: "10px", border:"2px solid #0081c2", borderRadius:"5px" , backgroundColor:"#0081c2", color:"white", width:"30px", height:"26px"}}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </Button>
          </div>
          <div
            onClick={() => setIsHovered((prev)=>!prev)}
            style={{ position: "relative", cursor: "pointer" }}
          >
            <FontAwesomeIcon icon={faUser} color="#1890ff" />
            <span style={{ marginLeft: "8px", fontWeight: "bolder", color: "#1890ff" }}>{username}</span>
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
                  padding: "10px",
                }}
              >
                <span style={{ cursor: "pointer", fontWeight: "bold", color: "black" }} onClick={() => alert("Profile Clicked")}>Profile</span><br/>
                <span style={{ cursor: "pointer", fontWeight: "bold", color: "black" }} onClick={handleLogout}>Logout</span>
              </div>
            )}
          </div>
        </Header>

        {/* Content */}
        <Content style={{ marginTop: "52px", padding: "6px" }}>
          SLA Dashboard
        </Content>
      </Layout>
    </Layout>
  );
};
export default SlaDashboard;
