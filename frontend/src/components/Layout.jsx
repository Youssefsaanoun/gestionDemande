import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  MDBNavbar,
  MDBContainer,
  MDBNavbarBrand,
  MDBNavbarToggler,
  MDBNavbarNav,
  MDBNavbarItem,
  MDBCollapse,
  MDBIcon,
  MDBBtn,
  MDBBadge,
} from "mdb-react-ui-kit";
import api from "../api/axios";
import { clearAuth, getUser } from "../auth";
import ChatWidget from "./ChatWidget";

function Layout() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [chatUnread, setChatUnread] = useState(0);
  const user = getUser();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api
      .get("/getalleNotifications")
      .then((res) => setUnread(res.data.filter((n) => !n.lu).length))
      .catch(() => {});
    if (user?.role === "admin") {
      api
        .get("/chat/unread")
        .then((res) => setChatUnread(res.data.count))
        .catch(() => {});
    }
  }, [location.pathname]);

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (e) {
      console.error(e);
    }
    clearAuth();
    navigate("/login");
  };

  const linkClass = ({ isActive }) => "nav-link" + (isActive ? " active fw-bold" : "");

  return (
    <>
      <MDBNavbar expand="lg" dark bgColor="primary">
        <MDBContainer fluid>
          <MDBNavbarBrand tag={Link} to="/">
            <MDBIcon fas icon="clipboard-list" className="me-2" />
            Gestion Demandes
          </MDBNavbarBrand>
          <MDBNavbarToggler onClick={() => setOpen(!open)}>
            <MDBIcon icon="bars" fas />
          </MDBNavbarToggler>
          <MDBCollapse navbar open={open}>
            <MDBNavbarNav className="me-auto mb-2 mb-lg-0">
              <MDBNavbarItem>
                <NavLink to="/" end className={linkClass}>
                  Dashboard
                </NavLink>
              </MDBNavbarItem>
              <MDBNavbarItem>
                <NavLink to="/demandes" className={linkClass}>
                  Demandes
                </NavLink>
              </MDBNavbarItem>
              {user?.role === "admin" && (
                <MDBNavbarItem>
                  <NavLink to="/users" className={linkClass}>
                    Utilisateurs
                  </NavLink>
                </MDBNavbarItem>
              )}
              {user?.role === "admin" && (
                <MDBNavbarItem>
                  <NavLink to="/chat" className={linkClass}>
                    Chat
                    {chatUnread > 0 && (
                      <MDBBadge color="danger" pill className="ms-1">
                        {chatUnread}
                      </MDBBadge>
                    )}
                  </NavLink>
                </MDBNavbarItem>
              )}
              <MDBNavbarItem>
                <NavLink to="/notifications" className={linkClass}>
                  Notifications
                  {unread > 0 && (
                    <MDBBadge color="danger" pill className="ms-1">
                      {unread}
                    </MDBBadge>
                  )}
                </NavLink>
              </MDBNavbarItem>
              <MDBNavbarItem>
                <NavLink to="/profile" className={linkClass}>
                  Profil
                </NavLink>
              </MDBNavbarItem>
            </MDBNavbarNav>
            <div className="d-flex align-items-center text-white">
              <span className="me-3">
                {user?.prenom} {user?.nom} ({user?.role})
              </span>
              <MDBBtn color="light" size="sm" onClick={logout}>
                Déconnexion
              </MDBBtn>
            </div>
          </MDBCollapse>
        </MDBContainer>
      </MDBNavbar>
      <MDBContainer className="py-4">
        <Outlet />
      </MDBContainer>
      {user?.role === "etudiant" && <ChatWidget />}
    </>
  );
}

export default Layout;
