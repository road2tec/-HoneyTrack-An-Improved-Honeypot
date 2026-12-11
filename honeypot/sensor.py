"""HoneyTrack Low-Interaction Python Honeypot Sensor (SSH, HTTP, FTP, Telnet)."""

import asyncio
import os
import socket
import threading
import paramiko
from engine import DetectionEngine

INACTIVITY_TIMEOUT = 120
MAX_LINE_BYTES = 4096
MAX_CONCURRENT = 50

engine = DetectionEngine()
SSH_HOST_KEY = paramiko.RSAKey.generate(2048)


class DecoySSHServer(paramiko.ServerInterface):
    def __init__(self, src_ip: str, src_port: int):
        self.src_ip = src_ip
        self.src_port = src_port
        self.credentials: list[dict] = []
        self.event = threading.Event()

    def check_channel_request(self, kind, chanid):
        return paramiko.OPEN_SUCCEEDED if kind == "session" else paramiko.OPEN_FAILED_ADMINISTRATIVELY_PROHIBITED

    def check_auth_password(self, username, password):
        self.credentials.append({"username": username, "password": password})
        return paramiko.AUTH_FAILED


def handle_ssh_client(client_sock: socket.socket, addr: tuple[str, int]) -> None:
    transport = paramiko.Transport(client_sock)
    transport.local_version = "SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.6"
    transport.add_server_key(SSH_HOST_KEY)
    server = DecoySSHServer(addr[0], addr[1])
    try:
        transport.start_server(server=server)
        server.event.wait(10)
    except Exception:
        pass
    finally:
        transport.close()
        engine.process_session({
            "srcIp": addr[0],
            "srcPort": addr[1],
            "dstPort": 22,
            "service": "ssh",
            "credentials": server.credentials,
            "commands": [],
        })


def start_ssh_server(port: int = 2222) -> None:
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    sock.bind(("0.0.0.0", port))
    sock.listen(MAX_CONCURRENT)
    while True:
        client, addr = sock.accept()
        client.settimeout(INACTIVITY_TIMEOUT)
        threading.Thread(target=handle_ssh_client, args=(client, addr), daemon=True).start()


async def handle_http(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    addr = writer.get_extra_info("peername") or ("0.0.0.0", 0)
    try:
        raw = await asyncio.wait_for(reader.read(MAX_LINE_BYTES), timeout=INACTIVITY_TIMEOUT)
        text = raw.decode("utf-8", errors="ignore")
        lines = text.splitlines()
        first = lines[0].split() if lines else ["GET", "/"]
        method = first[0] if len(first) > 0 else "GET"
        path = first[1] if len(first) > 1 else "/"
        body = text.split("\r\n\r\n", 1)[1] if "\r\n\r\n" in text else ""

        html = (
            "<html><head><title>Admin Login</title></head>"
            "<body><h2>System Administration</h2>"
            "<form method='POST' action='/admin/login'>"
            "<input name='username'/><input type='password' name='password'/>"
            "<button type='submit'>Login</button></form></body></html>"
        )
        resp = (
            "HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n"
            f"Content-Length: {len(html)}\r\nConnection: close\r\n\r\n{html}"
        )
        writer.write(resp.encode())
        await writer.drain()

        engine.process_session({
            "srcIp": addr[0],
            "srcPort": addr[1],
            "dstPort": 80,
            "service": "http",
            "http": {"method": method, "path": path, "headers": {}, "body": body[:512]},
        })
    except Exception:
        pass
    finally:
        writer.close()


async def handle_ftp(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    addr = writer.get_extra_info("peername") or ("0.0.0.0", 0)
    creds, cmds = [], []
    try:
        writer.write(b"220 ProFTPD 1.3.6 Server (Lab FTP)\r\n")
        await writer.drain()
        user = ""
        for _ in range(10):
            line = await asyncio.wait_for(reader.readline(), timeout=INACTIVITY_TIMEOUT)
            if not line:
                break
            cmd = line[:MAX_LINE_BYTES].decode("utf-8", errors="ignore").strip()
            cmds.append(cmd)
            upper = cmd.upper()
            if upper.startswith("USER "):
                user = cmd[5:].strip()
                writer.write(b"331 Password required\r\n")
            elif upper.startswith("PASS "):
                creds.append({"username": user, "password": cmd[5:].strip()})
                writer.write(b"230 Login successful\r\n")
            elif upper.startswith("LIST"):
                writer.write(b"150 Opening ASCII mode data connection\r\n-rw-r--r-- 1 root root 1024 backup.tar.gz\r\n226 Transfer complete\r\n")
            elif upper.startswith("QUIT"):
                writer.write(b"221 Goodbye.\r\n")
                await writer.drain()
                break
            else:
                writer.write(b"500 Unknown command\r\n")
            await writer.drain()
    except Exception:
        pass
    finally:
        writer.close()
        engine.process_session({
            "srcIp": addr[0],
            "srcPort": addr[1],
            "dstPort": 21,
            "service": "ftp",
            "credentials": creds,
            "commands": cmds,
        })


async def handle_telnet(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    addr = writer.get_extra_info("peername") or ("0.0.0.0", 0)
    creds, cmds = [], []
    try:
        writer.write(b"Ubuntu 22.04 LTS\r\nlogin: ")
        await writer.drain()
        u = (await asyncio.wait_for(reader.readline(), timeout=INACTIVITY_TIMEOUT))[:MAX_LINE_BYTES].decode("utf-8", errors="ignore").strip()
        writer.write(b"Password: ")
        await writer.drain()
        p = (await asyncio.wait_for(reader.readline(), timeout=INACTIVITY_TIMEOUT))[:MAX_LINE_BYTES].decode("utf-8", errors="ignore").strip()
        creds.append({"username": u, "password": p})
        writer.write(b"$ ")
        await writer.drain()
        for _ in range(10):
            line = await asyncio.wait_for(reader.readline(), timeout=INACTIVITY_TIMEOUT)
            if not line:
                break
            cmd = line[:MAX_LINE_BYTES].decode("utf-8", errors="ignore").strip()
            if not cmd or cmd in ("exit", "quit"):
                break
            cmds.append(cmd)
            writer.write(b"sh: command not found\r\n$ ")
            await writer.drain()
    except Exception:
        pass
    finally:
        writer.close()
        engine.process_session({
            "srcIp": addr[0],
            "srcPort": addr[1],
            "dstPort": 23,
            "service": "telnet",
            "credentials": creds,
            "commands": cmds,
        })


async def run_async_servers() -> None:
    http_srv = await asyncio.start_server(handle_http, "0.0.0.0", int(os.getenv("HTTP_PORT", "8080")))
    ftp_srv = await asyncio.start_server(handle_ftp, "0.0.0.0", int(os.getenv("FTP_PORT", "2121")))
    telnet_srv = await asyncio.start_server(handle_telnet, "0.0.0.0", int(os.getenv("TELNET_PORT", "2323")))
    async with http_srv, ftp_srv, telnet_srv:
        await asyncio.gather(http_srv.serve_forever(), ftp_srv.serve_forever(), telnet_srv.serve_forever())


if __name__ == "__main__":
    ssh_port = int(os.getenv("SSH_PORT", "2222"))
    threading.Thread(target=start_ssh_server, args=(ssh_port,), daemon=True).start()
    print(f"HoneyTrack sensor listening (SSH:{ssh_port}, HTTP/FTP/Telnet active)")
    asyncio.run(run_async_servers())
