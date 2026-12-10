import { useEffect, useState } from "react";
import { MDBCard, MDBCardBody, MDBRow, MDBCol, MDBIcon } from "mdb-react-ui-kit";
import api from "../api/axios";
import { getUser } from "../auth";

function StatCard({ title, value, icon, color }) {
  return (
    <MDBCol md="3" className="mb-4">
      <MDBCard className="page-card">
        <MDBCardBody className="d-flex justify-content-between align-items-center">
          <div>
            <p className="text-muted mb-1">{title}</p>
            <h3 className="mb-0">{value}</h3>
          </div>
          <MDBIcon fas icon={icon} size="2x" className={`text-${color}`} />
        </MDBCardBody>
      </MDBCard>
    </MDBCol>
  );
}

function Dashboard() {
  const user = getUser();
  const [demandes, setDemandes] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api.get("/getalleDemandes").then((res) => setDemandes(res.data)).catch(() => {});
    api.get("/getalleNotifications").then((res) => setNotifications(res.data)).catch(() => {});
    if (user?.role === "admin") {
      api.get("/getalluser").then((res) => setUsers(res.data)).catch(() => {});
    }
  }, []);

  const count = (status) => demandes.filter((d) => d.status === status).length;

  return (
    <>
      <h2 className="mb-4">Bonjour {user?.prenom} 👋</h2>
      <MDBRow>
        <StatCard title="Demandes" value={demandes.length} icon="file-alt" color="primary" />
        <StatCard title="Nouvelles" value={count("nouvelle")} icon="clock" color="info" />
        <StatCard title="Acceptées" value={count("acceptee")} icon="check-circle" color="success" />
        <StatCard title="Refusées" value={count("refusee")} icon="times-circle" color="danger" />
        {user?.role === "admin" && (
          <StatCard title="Utilisateurs" value={users.length} icon="users" color="secondary" />
        )}
        <StatCard
          title="Notifications non lues"
          value={notifications.filter((n) => !n.lu).length}
          icon="bell"
          color="warning"
        />
      </MDBRow>
    </>
  );
}

export default Dashboard;
