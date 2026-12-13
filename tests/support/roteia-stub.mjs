// Minimal OpenAI-compatible stub used by the e2e suite, so tests never call
// the real Roteia API. Start with: node tests/support/roteia-stub.mjs
import { createServer } from "node:http";

const port = Number(process.env.ROTEIA_STUB_PORT ?? 4010);
const REPLY = "Resposta do stub de teste do OrçaBase.";

const server = createServer((request, response) => {
  const url = request.url ?? "";

  if (request.method === "GET" && url.endsWith("/models")) {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ object: "list", data: [{ id: "stub-model", object: "model" }] }));
    return;
  }

  if (request.method === "POST" && url.endsWith("/chat/completions")) {
    request.resume();
    request.on("end", () => {
      response.writeHead(200, { "Content-Type": "text/event-stream" });
      for (const word of REPLY.split(" ")) {
        response.write(
          `data: ${JSON.stringify({ choices: [{ delta: { content: `${word} ` } }] })}\n\n`
        );
      }
      response.end("data: [DONE]\n\n");
    });
    return;
  }

  response.writeHead(404).end();
});

server.listen(port, "127.0.0.1");
