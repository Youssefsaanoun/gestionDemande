import { useEffect, useState } from "react";
import {
  MDBCard,
  MDBCardBody,
  MDBBtn,
  MDBInput,
  MDBTextArea,
  MDBTable,
  MDBTableHead,
  MDBTableBody,
  MDBModal,
  MDBModalDialog,
  MDBModalContent,
  MDBModalHeader,
  MDBModalTitle,
  MDBModalBody,
  MDBModalFooter,
  MDBBadge,
  MDBIcon,
} from "mdb-react-ui-kit";
import api, { errorMessage } from "../api/axios";
import { getUser } from "../auth";

const emptyForm = { nom: "", description: "", priorite: "normale", status: "nouvelle" };

const statusColors = {
  nouvelle: "info",
  en_cours: "warning",
  acceptee: "success",
  refusee: "danger",
};

const prioriteColors = {
  basse: "secondary",
  normale: "primary",
  haute: "danger",
};

function Demandes() {
  const user = getUser();
  const isAdmin = user?.role === "admin";
  const [demandes, setDemandes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [detail, setDetail] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = () => {
    api.get("/getalleDemandes").then((res) => setDemandes(res.data)).catch((err) => setError(errorMessage(err)));
  };

  useEffect(() => {
    load();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openAdd = () => {
    setForm(emptyForm);
    setEditId(null);
    setError("");
    setShowModal(true);
  };

  const openEdit = (d) => {
    setForm({ nom: d.nom, description: d.description, priorite: d.priorite, status: d.status });
    setEditId(d.id);
    setError("");
    setShowModal(true);
  };

  const openDetail = async (id) => {
    try {
      const res = await api.get(`/getDemandes/${id}`);
      setDetail(res.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editId) {
        await api.put(`/changeDemandes/${editId}`, form);
        setMessage("Demande modifiée");
      } else {
        await api.post("/addDemandes", form);
        setMessage("Demande ajoutée");
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer cette demande ?")) return;
    try {
      await api.delete(`/deleteDemande/${id}`);
      setMessage("Demande supprimée");
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const filtered = demandes.filter((d) => !filter || d.status === filter);

  return (
    <MDBCard className="page-card">
      <MDBCardBody>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="mb-0">{isAdmin ? "Toutes les demandes" : "Mes demandes"}</h3>
          <MDBBtn onClick={openAdd}>
            <MDBIcon fas icon="plus" className="me-2" />
            Nouvelle demande
          </MDBBtn>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && !showModal && <div className="alert alert-danger">{error}</div>}

        <select className="form-select mb-3" style={{ maxWidth: 250 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="nouvelle">Nouvelle</option>
          <option value="en_cours">En cours</option>
          <option value="acceptee">Acceptée</option>
          <option value="refusee">Refusée</option>
        </select>

        <MDBTable hover responsive>
          <MDBTableHead>
            <tr>
              <th>#</th>
              <th>Nom</th>
              <th>Description</th>
              <th>Priorité</th>
              <th>Statut</th>
              {isAdmin && <th>Etudiant</th>}
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </MDBTableHead>
          <MDBTableBody>
            {filtered.map((d) => (
              <tr key={d.id}>
                <td>{d.id}</td>
                <td>{d.nom}</td>
                <td>{d.description.length > 40 ? d.description.slice(0, 40) + "..." : d.description}</td>
                <td>
                  <MDBBadge color={prioriteColors[d.priorite] || "secondary"} pill>
                    {d.priorite}
                  </MDBBadge>
                </td>
                <td>
                  <MDBBadge color={statusColors[d.status] || "secondary"}>{d.status}</MDBBadge>
                </td>
                {isAdmin && (
                  <td>
                    {d.user?.prenom} {d.user?.nom}
                  </td>
                )}
                <td>{new Date(d.created_at).toLocaleDateString()}</td>
                <td>
                  <MDBBtn size="sm" color="info" className="me-2" onClick={() => openDetail(d.id)}>
                    <MDBIcon fas icon="eye" />
                  </MDBBtn>
                  <MDBBtn size="sm" color="warning" className="me-2" onClick={() => openEdit(d)}>
                    <MDBIcon fas icon="edit" />
                  </MDBBtn>
                  <MDBBtn size="sm" color="danger" onClick={() => remove(d.id)}>
                    <MDBIcon fas icon="trash" />
                  </MDBBtn>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center text-muted">
                  Aucune demande
                </td>
              </tr>
            )}
          </MDBTableBody>
        </MDBTable>
      </MDBCardBody>

      <MDBModal open={showModal} onClose={() => setShowModal(false)} tabIndex="-1">
        <MDBModalDialog>
          <MDBModalContent>
            <form onSubmit={submit}>
              <MDBModalHeader>
                <MDBModalTitle>{editId ? "Modifier" : "Nouvelle"} demande</MDBModalTitle>
                <MDBBtn type="button" className="btn-close" color="none" onClick={() => setShowModal(false)} />
              </MDBModalHeader>
              <MDBModalBody>
                {error && <div className="alert alert-danger">{error}</div>}
                <MDBInput wrapperClass="mb-3" label="Nom" name="nom" value={form.nom} onChange={change} required />
                <MDBTextArea wrapperClass="mb-3" label="Description" name="description" rows={4} value={form.description} onChange={change} required />
                <label className="form-label">Priorité</label>
                <select className="form-select mb-3" name="priorite" value={form.priorite} onChange={change}>
                  <option value="basse">Basse</option>
                  <option value="normale">Normale</option>
                  <option value="haute">Haute</option>
                </select>
                {isAdmin && editId && (
                  <>
                    <label className="form-label">Statut</label>
                    <select className="form-select" name="status" value={form.status} onChange={change}>
                      <option value="nouvelle">Nouvelle</option>
                      <option value="en_cours">En cours</option>
                      <option value="acceptee">Acceptée</option>
                      <option value="refusee">Refusée</option>
                    </select>
                  </>
                )}
              </MDBModalBody>
              <MDBModalFooter>
                <MDBBtn type="button" color="secondary" onClick={() => setShowModal(false)}>
                  Annuler
                </MDBBtn>
                <MDBBtn type="submit">Enregistrer</MDBBtn>
              </MDBModalFooter>
            </form>
          </MDBModalContent>
        </MDBModalDialog>
      </MDBModal>

      <MDBModal open={!!detail} onClose={() => setDetail(null)} tabIndex="-1">
        <MDBModalDialog>
          <MDBModalContent>
            <MDBModalHeader>
              <MDBModalTitle>Détail de la demande</MDBModalTitle>
              <MDBBtn type="button" className="btn-close" color="none" onClick={() => setDetail(null)} />
            </MDBModalHeader>
            {detail && (
              <MDBModalBody>
                <p><strong>Nom :</strong> {detail.nom}</p>
                <p><strong>Description :</strong> {detail.description}</p>
                <p><strong>Priorité :</strong> {detail.priorite}</p>
                <p><strong>Statut :</strong> {detail.status}</p>
                <p><strong>Etudiant :</strong> {detail.user?.prenom} {detail.user?.nom} ({detail.user?.email})</p>
                <p><strong>Créée le :</strong> {new Date(detail.created_at).toLocaleString()}</p>
              </MDBModalBody>
            )}
          </MDBModalContent>
        </MDBModalDialog>
      </MDBModal>
    </MDBCard>
  );
}

export default Demandes;
