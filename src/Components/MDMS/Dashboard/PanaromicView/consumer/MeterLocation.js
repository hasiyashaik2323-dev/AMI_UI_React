import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const tokenUrl = "/api/server2/MDMS-0.0.1/oauth/token";
const locationUrl = "/api/server4/MDMS-0.0.1/WS/getParanomicMapLocation";

// Fix for default marker icon not showing in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

// 🔑 Token fetcher
const fetchToken = async () => {
  const tokenRes = await fetch(tokenUrl, {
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
  const tokenData = await tokenRes.json();
  return tokenData.access_token;
};

const MeterLocation = ({ meterId }) => {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchLocation = async () => {
    try {
      setLoading(true);
      const token = await fetchToken();

      const res = await fetch(`${locationUrl}?MeterNumber=${meterId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data?.data?.length > 0) {
        const first = data.data[0];
        setLocation({ lat: parseFloat(first.Lattitude), lng: parseFloat(first.Longitude) });
      } else {
        setLocation(null);
      }
    } catch (error) {
      console.error("Error fetching location:", error);
      setLocation(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (meterId) {
      fetchLocation();
    }
  }, [meterId]);

  if (loading) return <p>Loading map...</p>;
  if (!location) return <div className="paranomic-table"><p className="text-danger">No location data found for {meterId}</p></div>;

  return (
    <div style={{ width: "100%" }} className="paranomic-table">
      <MapContainer
        center={[location.lat, location.lng]}
        zoom={14}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/"></a>'
        />
        <Marker position={[location.lat, location.lng]}>
          <Popup>
            <b>Meter ID:</b> {meterId}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default MeterLocation;
