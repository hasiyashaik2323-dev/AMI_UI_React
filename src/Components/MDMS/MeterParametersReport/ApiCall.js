import React, { useEffect } from "react";
import $ from "jquery";

const ApiCallComponent = () => {
  useEffect(() => {
    const apiUrl = "/api/server7/fgScheduler/api/v1/fgSchedulerDashboard/getActiveServers";
    const username = "testuser";
    const password = "testuser";

    $.ajax({
      url: apiUrl,
      method: "GET",
      dataType: "json",
      beforeSend: function (xhr) {
        // Add Basic Auth header
        xhr.setRequestHeader("Authorization", "Basic " + btoa(username + ":" + password));
      },
      success: function (data) {
        console.log("Success:", data);
        alert("Success: Data fetched");
      },
      error: function (xhr, status, error) {
        console.log("Error response:", xhr.responseText);
        console.error("Error:", error);
        alert("Error while fetching data");
      },
    });
  }, []);

  return (
    <div>
      <h2>API Call Example (jQuery AJAX)</h2>
    </div>
  );
};

export default ApiCallComponent;
