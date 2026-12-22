const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const allowedFiles = new Map([
    ["index.html", "text/html; charset=utf-8"],
    ["style.css", "text/css; charset=utf-8"],
    ["app.js", "text/javascript; charset=utf-8"],
    ["profile.webp", "image/webp"],
    ["profile-neon.png", "image/png"],
    ["kali-dragon.svg", "image/svg+xml"],
    ["certificate-youth-it.png", "image/png"],
    ["certificate-ccna-networks.pdf", "application/pdf"],
    ["certificate-arcx-cti.pdf", "application/pdf"],
    ["certificate-hackviser-core.pdf", "application/pdf"],
    ["certificate-tryhackme-jr-pentester.pdf", "application/pdf"],
    ["favicon.svg", "image/svg+xml"],
    ["robots.txt", "text/plain; charset=utf-8"]
]);
const port = Number(process.env.PORT) || 4173;

const server = http.createServer((request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" });
        response.end("Method not allowed");
        return;
    }

    const pathname = new URL(request.url, "http://127.0.0.1").pathname;
    const fileName = pathname === "/" ? "index.html" : pathname.slice(1);
    const contentType = allowedFiles.get(fileName);
    if (!contentType) {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Not found");
        return;
    }

    fs.readFile(path.join(root, fileName), (error, content) => {
        if (error) {
            console.error(`Unable to read ${fileName}: ${error.message}`);
            response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
            response.end("Unable to read requested file");
            return;
        }
        response.writeHead(200, {
            "Content-Type": contentType,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "no-store"
        });
        if (request.method === "HEAD") {
            response.end();
            return;
        }
        response.end(content);
    });
});

server.listen(port, "127.0.0.1", () => {
    console.log(`Portfolio preview running at http://127.0.0.1:${port}`);
});
