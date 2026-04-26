import React, { useState } from "react";
import { Form } from "antd";

const FloatingFormItem = ({ label, children, value, required = false }) => {
  const [focused, setFocused] = useState(false);

  const isFilled = value !== undefined && value !== "" && value !== null;

  return (
    <Form.Item
      className={`floating-form-item ${focused ? "focused" : ""} ${isFilled ? "filled" : ""}`}
      label={
        <span>
          {label}{" "}
        </span>
      }
      colon={false}
      style={{ marginBottom: 24 }}
      required={required}
    >
      {React.cloneElement(children, {
        onFocus: () => setFocused(true),
        onBlur: () => setFocused(false),
      })}
    </Form.Item>
  );
};

export default FloatingFormItem;
