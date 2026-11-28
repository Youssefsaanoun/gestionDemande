import { useEffect, useState } from "react";
import {
  MDBCard,
  MDBCardBody,
  MDBBtn,
  MDBInput,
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
  MDBRow,
  MDBCol,
} from "mdb-react-ui-kit";
import api, { errorMessage } from "../api/axios";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "etudiant",
  nom: "",
  prenom: "",
  age: "",
  phone_number: "",
};

function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = () => {
    api.get("/getalluser").then((res) => setUsers(res.data)).catch((err) => setError(errorMessage(err)));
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

  const openEdit = (user) => {
    setForm({ ...user, password: "" });
    setEditId(user.id);
    setError("");
    setShowModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editId) {
        await api.put(`/changeuser/${editId}`, form);
        setMessage("Utilisateur modifié");
      } else {
        await api.post("/adduser", form);
        setMessage("Utilisateur ajouté");
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await api.delete(`/deletuser/${id}`);
      setMessage("Utilisateur supprimé");
      load();
    } catch (err) {
      setMessage("");
      setError(errorMessage(err));
    }
  };

  const filtered = users.filter((u) =>
    `${u.nom} ${u.prenom} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MDBCard className="page-card">
      <MDBCardBody>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="mb-0">Utilisateurs</h3>
          <MDBBtn onClick={openAdd}>
            <MDBIcon fas icon="plus" className="me-2" />
            Ajouter
          </MDBBtn>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && !showModal && <div className="alert alert-danger">{error}</div>}

        <MDBInput label="Rechercher" className="mb-3" value={search} onChange={(e) => setSearch(e.target.value)} />

        <MDBTable hover responsive className="mt-3">
          <MDBTableHead>
            <tr>
              <th>#</th>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Âge</th>
              <th>Téléphone</th>
              <th>Rôle</th>
              <th>Actions</th>
            </tr>
          </MDBTableHead>
          <MDBTableBody>
            {filtered.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nom}</td>
                <td>{u.prenom}</td>
                <td>{u.email}</td>
                <td>{u.age}</td>
                <td>{u.phone_number}</td>
                <td>
                  <MDBBadge color={u.role === "admin" ? "danger" : "info"} pill>
                    {u.role}
                  </MDBBadge>
                </td>
                <td>
                  <MDBBtn size="sm" color="warning" className="me-2" onClick={() => openEdit(u)}>
                    <MDBIcon fas icon="edit" />
                  </MDBBtn>
                  <MDBBtn size="sm" color="danger" onClick={() => remove(u.id)}>
                    <MDBIcon fas icon="trash" />
                  </MDBBtn>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center text-muted">
                  Aucun utilisateur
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
                <MDBModalTitle>{editId ? "Modifier" : "Ajouter"} un utilisateur</MDBModalTitle>
                <MDBBtn type="button" className="btn-close" color="none" onClick={() => setShowModal(false)} />
              </MDBModalHeader>
              <MDBModalBody>
                {error && <div className="alert alert-danger">{error}</div>}
                <MDBRow>
                  <MDBCol md="6">
                    <MDBInput wrapperClass="mb-3" label="Nom" name="nom" value={form.nom} onChange={change} required />
                  </MDBCol>
                  <MDBCol md="6">
                    <MDBInput wrapperClass="mb-3" label="Prénom" name="prenom" value={form.prenom} onChange={change} required />
                  </MDBCol>
                </MDBRow>
                <MDBInput wrapperClass="mb-3" label="Nom d'utilisateur" name="name" value={form.name} onChange={change} required />
                <MDBInput wrapperClass="mb-3" label="Email" type="email" name="email" value={form.email} onChange={change} required />
                <MDBInput
                  wrapperClass="mb-3"
                  label={editId ? "Nouveau mot de passe (optionnel)" : "Mot de passe"}
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={change}
                  required={!editId}
                />
                <MDBRow>
                  <MDBCol md="6">
                    <MDBInput wrapperClass="mb-3" label="Âge" type="number" name="age" value={form.age} onChange={change} required />
                  </MDBCol>
                  <MDBCol md="6">
                    <MDBInput wrapperClass="mb-3" label="Téléphone" name="phone_number" value={form.phone_number} onChange={change} required />
                  </MDBCol>
                </MDBRow>
                <label className="form-label">Rôle</label>
                <select className="form-select" name="role" value={form.role} onChange={change}>
                  <option value="etudiant">Etudiant</option>
                  <option value="admin">Admin</option>
                </select>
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
    </MDBCard>
  );
}

export default Users;
