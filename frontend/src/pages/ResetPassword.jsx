import { useState } from "react";
import { Link } from "react-router-dom";
import { MDBContainer, MDBCard, MDBCardBody, MDBBtn, MDBInput } from "mdb-react-ui-kit";
import api, { errorMessage } from "../api/axios";

function ResetPassword() {
  const [form, setForm] = useState({ email: "", lastpassword: "", newpassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const res = await api.post("/resetpassword", form);
      setMessage(res.data.message);
      setForm({ email: "", lastpassword: "", newpassword: "" });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <MDBContainer className="my-5" style={{ maxWidth: 500 }}>
      <MDBCard className="page-card">
        <MDBCardBody className="p-4">
          <h3 className="mb-4">Changer le mot de passe</h3>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={submit}>
            <MDBInput wrapperClass="mb-3" label="Email" type="email" name="email" value={form.email} onChange={change} required />
            <MDBInput wrapperClass="mb-3" label="Ancien mot de passe" type="password" name="lastpassword" value={form.lastpassword} onChange={change} required />
            <MDBInput wrapperClass="mb-3" label="Nouveau mot de passe" type="password" name="newpassword" value={form.newpassword} onChange={change} required />
            <MDBBtn type="submit" block>
              Valider
            </MDBBtn>
            <p className="text-center mt-3">
              <Link to="/login">Retour au login</Link>
            </p>
          </form>
        </MDBCardBody>
      </MDBCard>
    </MDBContainer>
  );
}

export default ResetPassword;
