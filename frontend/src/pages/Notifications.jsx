import { useEffect, useState } from "react";
import {
  MDBCard,
  MDBCardBody,
  MDBBtn,
  MDBIcon,
  MDBListGroup,
  MDBListGroupItem,
  MDBBadge,
  MDBModal,
  MDBModalDialog,
  MDBModalContent,
  MDBModalHeader,
  MDBModalTitle,
  MDBModalBody,
  MDBModalFooter,
} from "mdb-react-ui-kit";
import api, { errorMessage } from "../api/axios";
import { getUser } from "../auth";

const emptyForm = { user_id: "", message: "" };

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [sending, setSending] = useState(false);
  const isAdmin = getUser()?.role === "admin";

  const load = () => {
    api.get("/getalleNotifications").then((res) => setNotifications(res.data)).catch((err) => setError(errorMessage(err)));
  };

  useEffect(() => {
    load();
    if (isAdmin) {
      api
        .get("/getalluser")
        .then((res) => setStudents(res.data.filter((u) => u.role === "etudiant")))
        .catch((err) => setError(errorMessage(err)));
    }
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openAdd = () => {
    setForm(emptyForm);
    setFormError("");
    setSuccess("");
    setShowModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSending(true);
    try {
      await api.post("/addNotification", {
        message: form.message,
        user_id: form.user_id || null,
      });
      setSuccess("Notification envoyée");
      setShowModal(false);
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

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
          <div>
            {isAdmin && (
              <MDBBtn className="me-2" onClick={openAdd}>
                <MDBIcon fas icon="plus" className="me-2" />
                Ajouter
              </MDBBtn>
            )}
            <MDBBtn color="success" onClick={readAll} disabled={!notifications.some((n) => !n.lu)}>
              <MDBIcon fas icon="check-double" className="me-2" />
              Tout marquer comme lu
            </MDBBtn>
          </div>
        </div>

        {success && <div className="alert alert-success">{success}</div>}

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

      {isAdmin && (
        <MDBModal open={showModal} onClose={() => setShowModal(false)} tabIndex="-1">
          <MDBModalDialog>
            <MDBModalContent>
              <form onSubmit={submit}>
                <MDBModalHeader>
                  <MDBModalTitle>Ajouter une notification</MDBModalTitle>
                  <MDBBtn type="button" className="btn-close" color="none" onClick={() => setShowModal(false)} />
                </MDBModalHeader>
                <MDBModalBody>
                  {formError && <div className="alert alert-danger">{formError}</div>}
                  <label className="form-label" htmlFor="notif-user">Destinataire</label>
                  <select id="notif-user" className="form-select mb-3" name="user_id" value={form.user_id} onChange={change}>
                    <option value="">Tous les étudiants</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.prenom} {s.nom} ({s.email})
                      </option>
                    ))}
                  </select>
                  <label className="form-label" htmlFor="notif-message">Message</label>
                  <textarea
                    id="notif-message"
                    className="form-control"
                    name="message"
                    rows="4"
                    maxLength="1000"
                    value={form.message}
                    onChange={change}
                    required
                  />
                </MDBModalBody>
                <MDBModalFooter>
                  <MDBBtn type="button" color="secondary" onClick={() => setShowModal(false)}>
                    Annuler
                  </MDBBtn>
                  <MDBBtn type="submit" disabled={sending}>Envoyer</MDBBtn>
                </MDBModalFooter>
              </form>
            </MDBModalContent>
          </MDBModalDialog>
        </MDBModal>
      )}
    </MDBCard>
  );
}

export default Notifications;
