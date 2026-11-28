import { useEffect, useState } from "react";
import {
  MDBCard,
  MDBCardBody,
  MDBBtn,
  MDBIcon,
  MDBListGroup,
  MDBListGroupItem,
  MDBBadge,
} from "mdb-react-ui-kit";
import api, { errorMessage } from "../api/axios";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  const load = () => {
    api.get("/getalleNotifications").then((res) => setNotifications(res.data)).catch((err) => setError(errorMessage(err)));
  };

  useEffect(() => {
    load();
  }, []);

  const read = async (id) => {
    try {
      await api.post(`/readNotif/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const readAll = async () => {
    try {
      await api.post("/readAllNotif");
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer cette notification ?")) return;
    try {
      await api.delete(`/deleteNotification/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <MDBCard className="page-card">
      <MDBCardBody>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="mb-0">Notifications</h3>
          <MDBBtn color="success" onClick={readAll} disabled={!notifications.some((n) => !n.lu)}>
            <MDBIcon fas icon="check-double" className="me-2" />
            Tout marquer comme lu
          </MDBBtn>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <MDBListGroup>
          {notifications.map((n) => (
            <MDBListGroupItem
              key={n.id}
              className={"d-flex justify-content-between align-items-center" + (n.lu ? "" : " bg-light fw-bold")}
            >
              <div>
                <MDBIcon fas icon="bell" className={"me-2 " + (n.lu ? "text-muted" : "text-warning")} />
                {n.message}
                <div className="small text-muted fw-normal">{new Date(n.created_at).toLocaleString()}</div>
              </div>
              <div>
                {n.lu ? (
                  <MDBBadge color="secondary" className="me-2">Lu</MDBBadge>
                ) : (
                  <MDBBtn size="sm" color="primary" className="me-2" onClick={() => read(n.id)}>
                    Marquer lu
                  </MDBBtn>
                )}
                <MDBBtn size="sm" color="danger" onClick={() => remove(n.id)}>
                  <MDBIcon fas icon="trash" />
                </MDBBtn>
              </div>
            </MDBListGroupItem>
          ))}
          {notifications.length === 0 && (
            <MDBListGroupItem className="text-center text-muted">Aucune notification</MDBListGroupItem>
          )}
        </MDBListGroup>
      </MDBCardBody>
    </MDBCard>
  );
}

export default Notifications;
