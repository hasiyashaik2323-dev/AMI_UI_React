import React, { useState, useEffect } from "react";
import { TreeSelect, Spin, Row, Col } from "antd";
import FloatingFormItem from "../Others/FloatingFormItem";

const OfficeComponent = ({ onOfficeChange }) => {
  const tokenUrl = "/api/server5/MDMS-0.0.1/oauth/token";

  const [officeids, setOfficeids] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [selectedOffice, setSelectedOffice] = useState(undefined);
  const [accessToken, setAccessToken] = useState("");

  const officeid =
    "/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik";

  // Key transformer
  const renameKeys = (data, keyMap) => {
    return data.map((item) => {
      const newItem = {
        [keyMap.title]: item.text,
        [keyMap.value]: item.id,
        [keyMap.code]: item.code,
      };

      if (item.inc) {
        newItem[keyMap.children] = renameKeys(item.inc, keyMap);
      }

      return newItem;
    });
  };

  const keyMap = {
    title: "title",
    children: "children",
    value: "value",
    code: "code",
  };

  useEffect(() => {
    const fetchTokenAndOffice = async () => {
      try {
        // Get access token
        const tokenResponse = await fetch(tokenUrl, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            grant_type: "password",
            username: "Admin",
            password: "Admin@123",
            client_id: "fooClientId",
            client_secret: "secret",
          }),
        });

        if (!tokenResponse.ok) throw new Error("Failed to authenticate");
        const tokenData = await tokenResponse.json();
        setAccessToken(tokenData.access_token);

        // Get office hierarchy
        const headers = { Authorization: `Bearer ${tokenData.access_token}` };
        const officeRes = await fetch(officeid, { headers });
        const officeData = await officeRes.json();
        const transformedOfficeData = renameKeys(
          [officeData.officetree],
          keyMap
        );

        setOfficeids(transformedOfficeData);
        const defaultOffice = transformedOfficeData[0]?.value;
        setSelectedOffice(defaultOffice);

        if (onOfficeChange) onOfficeChange(defaultOffice);
      } catch (err) {
        console.error("Error fetching data:", err.message);
      } finally {
        setLoadingOffice(false);
      }
    };

    fetchTokenAndOffice();
  }, []);

  return (
    <div className="containers">
      {loadingOffice ? (
        <Spin tip="Loading Office data" />
      ) : (
            <FloatingFormItem label="Office" required value={selectedOffice}>
              <TreeSelect
                style={{ width: "100%",height: 35 }}
                value={selectedOffice}
                dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                treeData={officeids}
                placeholder="Select Office"
                treeDefaultExpandAll
                showSearch
                onChange={(value) => {
                  setSelectedOffice(value);
                  if (onOfficeChange) onOfficeChange(value);
                }}
              />
            </FloatingFormItem>
      )}
    </div>
  );
};

export default OfficeComponent;
