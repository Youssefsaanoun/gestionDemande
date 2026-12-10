import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MDBContainer, MDBCard, MDBCardBody, MDBBtn, MDBInput, MDBRow, MDBCol } from "mdb-react-ui-kit";
import api, { errorMessage } from "../api/axios";
import { saveAuth } from "../auth";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    nom: "",
    prenom: "",
    age: "",
    phone_number: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/register", form);
      saveAuth(res.data.token, res.data.user);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <MDBContainer className="my-5" style={{ maxWidth: 600 }}>
      <MDBCard className="page-card">
        <MDBCardBody className="p-4">
          <h3 className="mb-4">Créer un compte</h3>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={submit}>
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
            <MDBInput wrapperClass="mb-3" label="Mot de passe" type="password" name="password" value={form.password} onChange={change} required />
            <MDBRow>
              <MDBCol md="6">
                <MDBInput wrapperClass="mb-3" label="Âge" type="number" name="age" value={form.age} onChange={change} required />
              </MDBCol>
              <MDBCol md="6">
                <MDBInput wrapperClass="mb-3" label="Téléphone" name="phone_number" value={form.phone_number} onChange={change} required />
              </MDBCol>
            </MDBRow>
            <MDBBtn type="submit" block>
              S'inscrire
            </MDBBtn>
            <p className="text-center mt-3">
              Déjà un compte ? <Link to="/login">Login</Link>
            </p>
          </form>
        </MDBCardBody>
      </MDBCard>
    </MDBContainer>
  );
}

export default Register;
