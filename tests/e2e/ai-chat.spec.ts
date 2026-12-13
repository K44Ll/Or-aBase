import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "senha-forte-123";

async function register(page: Page, email: string) {
  await page.goto("/cadastro");
  await page.getByLabel("Seu nome").fill("Usuário IA E2E");
  await page.getByLabel("E-mail").fill(email);
  await page.locator("#password").fill(PASSWORD);
  await page.locator("#confirm").fill(PASSWORD);
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test("a rota real persiste o histórico no banco", async ({ page }) => {
  await register(page, `e2e-ia-real+${Date.now()}@orcabase.test`);

  const send = await page.request.post("/api/ai/chat", {
    data: { message: "Como criar um orçamento?" },
  });
  expect(send.status()).toBe(200);
  const body = await send.text();
  expect(body).toContain('"type":"delta"');
  expect(body).toContain('"type":"done"');

  const historyResponse = await page.request.get("/api/ai/conversation");
  expect(historyResponse.status()).toBe(200);
  const history = (await historyResponse.json()) as {
    messages: { role: string; content: string }[];
  };
  expect(
    history.messages.some(
      (message) => message.role === "USER" && message.content === "Como criar um orçamento?"
    )
  ).toBe(true);
  expect(
    history.messages.some(
      (message) => message.role === "ASSISTANT" && message.content.includes("stub de teste")
    )
  ).toBe(true);

  await page.reload();
  await page.getByRole("button", { name: "Abrir assistente de IA" }).click();
  await expect(page.getByText("Resposta do stub de teste do OrçaBase.").first()).toBeVisible();
});

test("assistente responde, carrega histórico após reload e limpa a conversa", async ({ page }) => {
  const history: { id: string; role: string; content: string; createdAt: string }[] = [];

  await page.route("**/api/ai/conversation", async (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({
        json: {
          conversation: history.length
            ? { id: "conv-1", title: "Conversa", updatedAt: new Date().toISOString() }
            : null,
          messages: history,
        },
      });
    }
    history.length = 0;
    return route.fulfill({ json: { ok: true } });
  });

  await page.route("**/api/ai/chat", async (route) => {
    const { message } = route.request().postDataJSON() as { message: string };
    history.push({
      id: `u-${history.length}`,
      role: "USER",
      content: message,
      createdAt: new Date().toISOString(),
    });
    const reply = "<b>Vá em Orçamentos</b> e clique em Novo.";
    history.push({
      id: `a-${history.length}`,
      role: "ASSISTANT",
      content: reply,
      createdAt: new Date().toISOString(),
    });
    return route.fulfill({
      headers: { "Content-Type": "text/event-stream", "X-User-Message-Id": "u-1" },
      body:
        `data: ${JSON.stringify({ type: "delta", text: reply })}\n\n` +
        'data: {"type":"done"}\n\n',
    });
  });

  await register(page, `e2e-ia+${Date.now()}@orcabase.test`);

  await page.getByRole("button", { name: "Abrir assistente de IA" }).click();
  await expect(page.getByText("Como criar um orçamento?")).toBeVisible();
  await page.getByLabel("Sua mensagem").fill("Como criar um orçamento?");
  await page.getByLabel("Enviar mensagem").click();
  await expect(page.getByText("<b>Vá em Orçamentos</b> e clique em Novo.")).toBeVisible();
  // HTML do modelo aparece como texto, não é interpretado.
  await expect(page.getByRole("dialog", { name: "Assistente de IA" }).locator("b")).toHaveCount(0);

  await page.reload();
  await page.getByRole("button", { name: "Abrir assistente de IA" }).click();
  await expect(page.getByText("<b>Vá em Orçamentos</b> e clique em Novo.")).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Nova conversa" }).click();
  await expect(page.getByText("<b>Vá em Orçamentos</b> e clique em Novo.")).toHaveCount(0);
  await expect(page.getByText("Como posso ajudar você a usar o OrçaBase?")).toBeVisible();
});
