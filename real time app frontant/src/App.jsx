import { use } from "react";
import { useRef, useEffect, useState } from "react";
import { io } from "socket.io-client";
import "./app.css";

let Usename = "";
const socket = io("http://localhost:3000", {
  autoConnect: false,
  auth: { Usename },
});

function App() {
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);
  const [username, setUsername] = useState("");
  const sender_ref = useRef(null);
  const usernameRef = useRef(null);

  const getUserInfo = () => {
    const user = usernameRef.current.value;
    if (!user) return;
    setUsername(user);
    socket.auth = { Username: user };
    // socket.connect();
    // setConnected(true);
  };

  useEffect(() => {
    socket.on("history", (msg) => {
      setMessages(msg);
    });
    socket.on("connect", () => {
      setConnected(true);
      console.log("Connected:", socket.id);
    });

    socket.on("disconnect", () => {
      setConnected(false);
      console.log("Disconnected");
    });

    socket.on("chat-message", (msg_include_bio) => {
      setMessages((prev) => [...prev, msg_include_bio]);
      console.log(msg_include_bio);
    });

    return () => {
      socket.off("chat-message");
      socket.off("connect");
      socket.off("disconnect");
    };
  }, []);

  const sendMsg = () => {
    const msg = sender_ref.current.value;
    if (!msg) return;

    if (!socket.connected) {
      alert("Not connected");
      return;
    }

    socket.emit("chat-message", msg);
    sender_ref.current.value = "";
  };
  console.log(messages);
  return (
    <>
      {!username ? (
        <div className="Username">
          <h2>Welcome to Chat</h2>
          <p style={{ color: "rgba(255,255,255,0.6)", marginBottom: "20px" }}>
            Enter your name to start chatting
          </p>
          <input type="text" ref={usernameRef} placeholder="Your name..." />
          <button onClick={getUserInfo}>Join Chat</button>
        </div>
      ) : (
        <div className="main_sendbox">
          {/* Connection Status Bar */}
          <div className="connection-status">
            <div className="connection-status-left">
              <div
                className={`connection-indicator ${
                  connected ? "" : "disconnected"
                }`}
              ></div>
              <div>
                <div className="username-display">{username}</div>
                <div className="status-text">
                  {connected ? "Online • Connected" : "Offline • Disconnected"}
                </div>
              </div>
            </div>
            <div className="status-text">{messages.length} messages</div>
          </div>

          {/* Messages List */}
          <ul>
            {messages.map((m, i) => (
              <li
                key={i}
                className={
                  username === m.client_name ? "right_side" : "left_side"
                }
              >
                <div className="message-content">{m.client_msg}</div>
                <div className="message-info">
                  <span className="sender-name">
                    {username === m.client_name ? "You" : m.client_name}
                  </span>
                  {
                    <span className="message-time">
                      {new Date(m.createdAt || Date.now()).toLocaleDateString(
                        "en-US",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                      <br />
                      {new Date(m.createdAt || Date.now()).toLocaleTimeString(
                        "en-US",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        }
                      )}
                    </span>
                  }
                </div>
              </li>
            ))}
          </ul>

          {/* Input Area */}
          <div className="input-container">
            <input
              ref={sender_ref}
              placeholder="Type a message..."
              className="message-input"
            />
            <button onClick={sendMsg} className="action-btn send-btn">
              Send
            </button>
            {connected ? (
              <button
                onClick={() => socket.disconnect()}
                className="action-btn disconnect-btn"
              >
                Disconnect
              </button>
            ) : (
              <button
                onClick={() => socket.connect()}
                className="action-btn connect-btn"
              >
                Connect
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default App;
