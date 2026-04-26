import React, { useState } from 'react'
import { Layout, Menu, Tabs, Button, Input, AutoComplete, Typography  } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import Logo from "../src/Assets/images/logo.png";
import Logo1 from "../src/Assets/images/img5.png";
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
import Modulecontent from "./Modulecontent";
// import './Layout.css';
const { Header, Sider, Content } = Layout;
const { TabPane } = Tabs;
const { SubMenu } = Menu;
const { Title } = Typography;

const Modules = () => {
    const [collapsed, setCollapsed] = useState(false);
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
    <div>
      <Layout>
      <Layout>
        {/* Header */}
        <Header
            style={{
            position: "fixed",
            top: 0,
            zIndex: 1000,
            width: '100%',
            background: "#293846",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "50px",
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <img src={Logo} alt="Expanded Logo" style={{ width: "120px", height: "40px" }} />
            </div>
            <div
            onClick={() => setIsHovered((prev)=>!prev)}
            style={{ position: "relative", cursor: "pointer" }}
            >
            <FontAwesomeIcon icon={faUser} color="#1890ff" />
            <span style={{ fontWeight: "bolder", color: "#1890ff" }}>{username}</span>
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
        <Content style={{ marginTop: "52px", padding: "6px", backgroundColor:'#fff' }}>
          <Modulecontent />
          
        </Content>
      </Layout>
      </Layout>
    </div>
  )
}

export default Modules
