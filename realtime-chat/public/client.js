const socket = io();

const joinBox = document.getElementById("joinBox");
const nameInput = document.getElementById("nameInput");
const joinBtn = document.getElementById("joinBtn");

const chatBox = document.getElementById("chatBox");
const chatForm = document.getElementById("chatForm");
const msgInput = document.getElementById("msgInput");
const typingEl = document.getElementById("typing");
const onlineList = document.getElementById("onlineList");

const myNameEl = document.getElementById("myName");
const leaveBtn = document.getElementById("leave");

let myName = null;
let typingTimer = null;
let typing = false;

function renderMsg({ name, msg, time }, mine) {
  const el = document.createElement("div");
  el.classList.add("msg");
  if (mine) el.classList.add("me");

  const meta = document.createElement("span");
  meta.className = "meta";
  meta.textContent = name;

  const text = document.createElement("div");
  text.textContent = msg;

  const t = document.createElement("span");
  t.className = "time";
  t.textContent = new Date(time).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  el.append(meta, text, t);
  chatBox.appendChild(el);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function updateOnline(list) {
  onlineList.innerHTML = "";
  list.forEach((u) => {
    const li = document.createElement("li");
    li.textContent = u;
    onlineList.appendChild(li);
  });
}

joinBtn.onclick = () => {
  const name = nameInput.value.trim();
  if (!name) return;
  myName = name.slice(0, 30);
  socket.emit("join", myName, (data) => {
    joinBox.style.display = "none";
    myNameEl.hidden = false;
    myNameEl.textContent = myName;
    leaveBtn.hidden = false;
    updateOnline(data.online || []);
  });
};

nameInput.onkeydown = (e) => {
  if (e.key === "Enter") joinBtn.click();
};

chatForm.onsubmit = (e) => {
  e.preventDefault();
  const text = msgInput.value.trim();
  if (!text) return;
  socket.emit("chatMsg", text);
  renderMsg({ name: myName, msg: text, time: Date.now() }, true);
  msgInput.value = "";
  stopTyping();
};

msgInput.oninput = () => {
  if (!myName) return;
  if (!typing) {
    typing = true;
    socket.emit("typing", true);
  }
  clearTimeout(typingTimer);
  typingTimer = setTimeout(stopTyping, 1000);
};

function stopTyping() {
  if (!typing) return;
  typing = false;
  socket.emit("typing", false);
}

leaveBtn.onclick = () => {
  window.location.reload();
};

socket.on("msg", (data) => {
  if (data.name === myName) return;
  renderMsg(data, false);
});

socket.on("onlineUsers", updateOnline);

socket.on("userJoined", (name) => {
  renderMsg({ name: "System", msg: `${name} joined`, time: Date.now() });
});

socket.on("userLeft", (name) => {
  renderMsg({ name: "System", msg: `${name} left`, time: Date.now() });
});

socket.on("typing", ({ name, flag }) => {
  typingEl.hidden = !flag;
  if (flag) typingEl.textContent = `${name} is typing...`;
});
