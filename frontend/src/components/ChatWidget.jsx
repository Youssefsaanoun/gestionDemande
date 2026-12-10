import { useEffect, useRef, useState } from "react";
import { MDBBtn, MDBIcon, MDBBadge } from "mdb-react-ui-kit";
import api from "../api/axios";
import { getUser } from "../auth";

const suggestions = ["aide", "statut", "creer", "mot de passe", "admin"];

function ChatWidget() {
  const user = getUser();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef(null);

  useEffect(() => {
    const loadUnread = () => {
      api.get("/chat/unread").then((res) => setUnread(res.data.count)).catch(() => {});
    };
    loadUnread();
    const timer = setInterval(loadUnread, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const load = () => {
      api.get("/chat/messages").then((res) => {
        setMessages(res.data);
        setUnread(0);
      }).catch(() => {});
    };
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (value) => {
    const message = value.trim();
    if (!message) return;
    setText("");
    try {
      const res = await api.post("/chat/send", { message });
      setMessages(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    send(text);
  };

  return (
    <>
      {open && (
        <div className="chat-box shadow-4">
          <div className="chat-header">
            <div>
              <MDBIcon fas icon="robot" className="me-2" />
              Assistant
            </div>
            <MDBIcon fas icon="times" className="chat-close" onClick={() => setOpen(false)} />
          </div>

          <div className="chat-body">
            {messages.length === 0 && (
              <div className="chat-msg bot">
                Bonjour {user?.prenom} ! Je suis votre assistant. Choisissez une option ou écrivez votre question.
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`chat-msg ${m.sender}`}>
                {m.sender === "admin" && <div className="chat-author">Admin</div>}
                {m.message}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="chat-suggestions">
            {suggestions.map((s) => (
              <span key={s} className="chat-chip" onClick={() => send(s)}>
                {s}
              </span>
            ))}
          </div>

          <form className="chat-footer" onSubmit={submit}>
            <input
              className="form-control"
              placeholder="Écrire un message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <MDBBtn type="submit" size="sm" className="ms-2">
              <MDBIcon fas icon="paper-plane" />
            </MDBBtn>
          </form>
        </div>
      )}

      <MDBBtn floating size="lg" className="chat-toggle" onClick={() => setOpen(!open)}>
        <MDBIcon fas icon={open ? "times" : "comments"} />
        {!open && unread > 0 && (
          <MDBBadge color="danger" pill className="chat-badge">
            {unread}
          </MDBBadge>
        )}
      </MDBBtn>
    </>
  );
}

export default ChatWidget;
