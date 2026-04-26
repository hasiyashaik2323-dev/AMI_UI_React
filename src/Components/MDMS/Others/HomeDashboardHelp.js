import React from 'react';

const HomeDashboardHelp = () => {
  return (
    <div className="p-6 max-w-5l mx-auto bg-white shadow-md rounded-lg">
      <h4 className="text-2l font-bold mb-4">Home Dashboard Widget Configuration</h4>

      <p className="mb-4">
        To enable widgets in the Home Dashboard, configure them in the <strong>Home Dashboard Widget Configuration</strong> screen.
      </p>

      <div className="mb-6">
        <strong>Navigation:</strong><br />
        <code>MDMS → Configurations → Home Dashboard Widget Configuration Screen</code>
      </div>

      {/* 1. Configured Widgets List */}
      <div className="mb-6">
        <h4 className="text-sm font-bold mb-2">1. Configured Widgets List</h4>
        <p className="mb-2">
          This screen displays existing available widgets. If a record's status is <strong>enabled</strong>, that widget will be visible on the Home Dashboard screen.
        </p>
        <p className="mb-2">
          To create a new widget, click on <strong>New</strong>. You can also enable/disable an existing widget by clicking its Widget ID.
        </p>
      </div>

      {/* 2. NEW */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold mb-2">2. NEW</h4>
        <p className="mb-2">
          This screen is used to create new widgets that are already available in the Home Dashboard screen, and to configure their properties.
        </p>
        <table className="w-full table-auto border border-gray-300 mt-2">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2 text-lgeft">Field</th>
              <th className="border px-4 py-2 text-lgeft">Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border px-4 py-2">Title (Text Field)</td>
              <td className="border px-4 py-2">Provide Widget Label</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Code (Text Field)</td>
              <td className="border px-4 py-2">Provide Widget ID which is configured in Home Dashboard (Refer 2.1)</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Is Default (Radio)</td>
              <td className="border px-4 py-2">Enable/Disable widget configuration at user level</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Enable (Radio)</td>
              <td className="border px-4 py-2">Enable/Disable widget in Home Dashboard screen</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 2.1 Available Widgets */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold mb-2">2.1 Available Widgets</h4>
        <p className="mb-2">Below is the list of pre-configured Widget IDs developed in EIP:</p>
        <ul className="list-decimal ml-6">
          {[
            'MetersProcessedStatusGraphTotal',
            'FilesProcessedStatusGraphTotal',
            'MetersProcessedDataProfilesGraphTotal',
            'EOBDataTableGraphTotal',
            'DataAvailabilityGridTotal',
            'VEEGraphTotal',
            'AlarmDetailsGraphTotal',
            'EventAnalysisGridTotal',
            'FilesProcessedDataProfilesGraphTotal',
            'CommunicatedGraphTotal',
          ].map((widget, index) => (
            <li key={index} className="mb-1">{widget}</li>
          ))}
        </ul>
      </div>

      {/* 3. Update */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold mb-2">3. Update</h4>
        <p>
          This screen is used to update widget configuration details like enabling for all users, enabling/disabling on screen level, or modifying the widget's title.
        </p>
      </div>
    </div>
  );
};

export default HomeDashboardHelp;
