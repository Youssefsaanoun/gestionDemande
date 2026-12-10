import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { MDBContainer, MDBCol, MDBRow, MDBBtn, MDBInput } from "mdb-react-ui-kit";
import api, { errorMessage } from "../api/axios";
import { getUser, saveAuth } from "../auth";
import "../login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (getUser()) {
    return <Navigate to="/" />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await api.post("/login", { email, password });
      saveAuth(response.data.token, response.data.user);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <MDBContainer fluid className="p-3 my-5 h-custom">
      <MDBRow>
        <MDBCol col="10" md="6">
          <img
            src="https://mdbcdn.b-cdn.net/img/Photos/new-templates/bootstrap-login-form/draw2.webp"
            className="img-fluid"
            alt="login"
          />
        </MDBCol>

        <MDBCol col="4" md="6">
          <form onSubmit={handleLogin}>
            <h3 className="mb-4">Connexion</h3>

            {error && <div className="alert alert-danger">{error}</div>}

            <MDBInput
              wrapperClass="mb-4"
              label="Email"
              type="email"
              size="lg"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <MDBInput
              wrapperClass="mb-4"
              label="Mot de passe"
              type="password"
              size="lg"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="d-flex justify-content-end mb-4">
              <Link to="/reset-password">Changer le mot de passe ?</Link>
            </div>

            <div className="text-center text-md-start mt-4 pt-2">
              <MDBBtn className="mb-0 px-5" size="lg" type="submit">
                Login
              </MDBBtn>
              <p className="small fw-bold mt-2 pt-1 mb-2">
                Pas de compte ?{" "}
                <Link to="/register" className="link-danger">
                  Register
                </Link>
              </p>
            </div>
          </form>
        </MDBCol>
      </MDBRow>
    </MDBContainer>
  );
}

export default Login;
