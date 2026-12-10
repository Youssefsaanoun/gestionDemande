import { useEffect, useRef, useState } from "react";
import {
  MDBCard,
  MDBCardBody,
  MDBRow,
  MDBCol,
  MDBListGroup,
  MDBListGroupItem,
  MDBBadge,
  MDBBtn,
  MDBIcon,
} from "mdb-react-ui-kit";
import api from "../api/axios";

function Chat() {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    const load = () => {
      api.get("/chat/conversations").then((res) => setConversations(res.data)).catch(() => {});
    };
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const load = () => {
      api.get(`/chat/conversation/${selected.id}`).then((res) => setMessages(res.data)).catch(() => {});
    };
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [selected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = async (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message || !selected) return;
    setText("");
    try {
      const res = await api.post(`/chat/reply/${selected.id}`, { message });
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const authorName = (sender) => {
    if (sender === "user") return `${selected.prenom} ${selected.nom}`;
    if (sender === "bot") return "Assistant";
    return "Vous";
  };

  return (
    <MDBCard className="page-card">
      <MDBCardBody>
        <h3 className="mb-3">
          <MDBIcon fas icon="comments" className="me-2" />
          Chat avec les étudiants
        </h3>
        <MDBRow>
          <MDBCol md="4" className="mb-3">
            <MDBListGroup className="chat-list">
              {conversations.map((c) => (
                <MDBListGroupItem
                  key={c.id}
                  action
                  active={selected?.id === c.id}
                  onClick={() => setSelected(c)}
                  className="d-flex justify-content-between align-items-center"
                  style={{ cursor: "pointer" }}
                >
                  <div className="text-truncate me-2">
                    <div className="fw-bold">
                      {c.prenom} {c.nom}
                    </div>
                    <small className={selected?.id === c.id ? "" : "text-muted"}>{c.last_message}</small>
                  </div>
                  {c.unread > 0 && selected?.id !== c.id && (
                    <MDBBadge color="danger" pill>
                      {c.unread}
                    </MDBBadge>
                  )}
                </MDBListGroupItem>
              ))}
              {conversations.length === 0 && (
                <MDBListGroupItem className="text-muted text-center">Aucune conversation</MDBListGroupItem>
              )}
            </MDBListGroup>
          </MDBCol>

          <MDBCol md="8">
            {!selected ? (
              <div className="text-muted text-center p-5 border rounded">Choisissez une conversation</div>
            ) : (
              <div className="border rounded">
                <div className="chat-body admin-chat-body">
                  {messages.map((m) => (
                    <div key={m.id} className={`chat-msg ${m.sender === "admin" ? "user" : m.sender === "bot" ? "bot" : "admin"}`}>
                      <div className="chat-author">{authorName(m.sender)}</div>
                      {m.message}
                      <div className="chat-time">{new Date(m.created_at).toLocaleTimeString()}</div>
                    </div>
                  ))}
                  <div ref={bottomRef} />
                </div>
                <form className="chat-footer" onSubmit={submit}>
                  <input
                    className="form-control"
                    placeholder="Répondre..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                  <MDBBtn type="submit" className="ms-2">
                    <MDBIcon fas icon="paper-plane" />
                  </MDBBtn>
                </form>
              </div>
            )}
          </MDBCol>
        </MDBRow>
      </MDBCardBody>
    </MDBCard>
  );
}

export default Chat;
