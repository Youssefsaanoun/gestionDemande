import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MDBCard, MDBCardBody, MDBBtn, MDBIcon } from "mdb-react-ui-kit";
import api from "../api/axios";
import { getUser } from "../auth";

function Profile() {
  const [user, setUser] = useState(getUser());

  useEffect(() => {
    api.get("/me").then((res) => setUser(res.data)).catch(() => {});
  }, []);

  return (
    <MDBCard className="page-card" style={{ maxWidth: 600 }}>
      <MDBCardBody>
        <h3 className="mb-4">
          <MDBIcon fas icon="user-circle" className="me-2" />
          Mon profil
        </h3>
        <p><strong>Nom :</strong> {user?.nom}</p>
        <p><strong>Prénom :</strong> {user?.prenom}</p>
        <p><strong>Nom d'utilisateur :</strong> {user?.name}</p>
        <p><strong>Email :</strong> {user?.email}</p>
        <p><strong>Âge :</strong> {user?.age}</p>
        <p><strong>Téléphone :</strong> {user?.phone_number}</p>
        <p><strong>Rôle :</strong> {user?.role}</p>
        <Link to="/reset-password">
          <MDBBtn color="warning">Changer le mot de passe</MDBBtn>
        </Link>
      </MDBCardBody>
    </MDBCard>
  );
}

export default Profile;
