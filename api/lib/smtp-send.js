const tls = require("tls");

function encodeSubject(s) {
  if (/^[\x00-\x7F]*$/.test(s)) return s;
  const b64 = Buffer.from(s, "utf8").toString("base64");
  return "=?UTF-8?B?" + b64 + "?=";
}

function buildMessage({ from, to, subject, text, html }) {
  const boundary = "----QSfoodmach_" + Date.now();
  const headers = [
    "From: " + from,
    "To: " + to,
    "Subject: " + encodeSubject(subject),
    "MIME-Version: 1.0",
    html
      ? 'Content-Type: multipart/alternative; boundary="' + boundary + '"'
      : "Content-Type: text/plain; charset=UTF-8",
  ];
  if (!html) {
    return headers.join("\r\n") + "\r\n\r\n" + text;
  }
  return (
    headers.join("\r\n") +
    "\r\n\r\n" +
    "--" +
    boundary +
    "\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n" +
    text +
    "\r\n--" +
    boundary +
    "\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n" +
    html +
    "\r\n--" +
    boundary +
    "--"
  );
}

function sendCmd(socket, cmd) {
  return new Promise(function (resolve, reject) {
    function onData(buf) {
      const msg = buf.toString();
      socket.removeListener("data", onData);
      socket.removeListener("error", onErr);
      const code = parseInt(msg.slice(0, 3), 10);
      if (code >= 400) reject(new Error("SMTP " + msg.trim()));
      else resolve(msg);
    }
    function onErr(err) {
      reject(err);
    }
    socket.once("data", onData);
    socket.once("error", onErr);
    if (cmd) socket.write(cmd + "\r\n");
  });
}

async function sendMail(opts) {
  const host = opts.host;
  const port = opts.port || 465;
  const user = opts.user;
  const pass = opts.pass;
  const from = opts.from || user;
  const to = opts.to;
  const subject = opts.subject || "(no subject)";
  const text = opts.text || "";
  const html = opts.html;

  const socket = tls.connect({ host, port, servername: host, rejectUnauthorized: true });

  await new Promise(function (resolve, reject) {
    socket.once("secureConnect", resolve);
    socket.once("error", reject);
  });

  try {
    await sendCmd(socket, null);
    await sendCmd(socket, "EHLO qsfoodmach.local");
    await sendCmd(socket, "AUTH LOGIN");
    await sendCmd(socket, Buffer.from(user).toString("base64"));
    await sendCmd(socket, Buffer.from(pass).toString("base64"));
    await sendCmd(socket, "MAIL FROM:<" + user + ">");
    await sendCmd(socket, "RCPT TO:<" + to + ">");
    await sendCmd(socket, "DATA");
    const body = buildMessage({ from, to, subject, text, html });
    await sendCmd(socket, body + "\r\n.");
    await sendCmd(socket, "QUIT");
  } finally {
    socket.end();
  }
}

module.exports = { sendMail };
