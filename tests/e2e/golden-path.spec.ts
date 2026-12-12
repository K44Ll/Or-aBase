import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "senha-forte-123";

async function register(page: Page, name: string, email: string) {
  await page.goto("/cadastro");
  await page.getByLabel("Seu nome").fill(name);
  await page.getByLabel("E-mail").fill(email);
  await page.locator("#password").fill(PASSWORD);
  await page.locator("#confirm").fill(PASSWORD);
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test("fluxo completo: conta, cliente, orçamento, link público, aprovação, PDF, tema e isolamento", async ({
  page,
  browser,
}) => {
  const stamp = Date.now();
  const email = `e2e+${stamp}@orcabase.test`;

  // 1. Conta
  await register(page, "Usuário E2E", email);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Usuário");

  // 2. Cliente
  await page.goto("/clientes/novo");
  await page.getByLabel("Nome", { exact: true }).fill("Empresa Cliente E2E");
  await page.getByLabel("Empresa").fill("Cliente E2E LTDA");
  await page.getByLabel("E-mail").fill("cliente-e2e@example.com");
  await page.getByLabel("Telefone").fill("11999990000");
  await page.getByRole("button", { name: "Criar cliente" }).click();
  await expect(page).toHaveURL(/\/clientes\/c[a-z0-9]+/);
  const customerPath = new URL(page.url()).pathname;

  // 3. Orçamento
  await page.goto("/orcamentos/novo");
  await page.getByLabel("Cliente").selectOption({ label: "Empresa Cliente E2E · Cliente E2E LTDA" });
  await page.getByLabel("Título").fill("Projeto E2E");
  await page.getByLabel("Nome do item 1").fill("Desenvolvimento de site");
  await page.getByLabel("Quantidade do item 1").fill("2");
  await page.getByLabel("Valor unitário do item 1").fill("1.500,00");
  await expect(page.getByText("R$ 3.000,00").first()).toBeVisible();
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(page).toHaveURL(/\/orcamentos\/c[a-z0-9]+/);
  const quotationPath = new URL(page.url()).pathname;
  await expect(page.getByText("Projeto E2E").first()).toBeVisible();
  await expect(page.getByText("Rascunho", { exact: true }).first()).toBeVisible();

  // 4. Compartilhar (gera link e marca como enviado)
  await page.getByRole("button", { name: "Compartilhar" }).click();
  await page.getByRole("button", { name: /Gerar link/ }).click();
  const linkInput = page.getByLabel("Link público do orçamento");
  await expect(linkInput).toHaveValue(/\/p\/[A-Za-z0-9_-]+/);
  const publicUrl = await linkInput.inputValue();
  const token = publicUrl.split("/p/")[1];
  await page.keyboard.press("Escape");

  // 5. Página pública aberta por um visitante sem conta
  const visitorContext = await browser.newContext();
  const visitor = await visitorContext.newPage();
  await visitor.goto(`/p/${token}`);
  await expect(visitor.getByRole("heading", { name: "Projeto E2E" })).toBeVisible();
  await expect(visitor.getByText("R$ 3.000,00").first()).toBeVisible();

  // PDF público
  const publicPdf = await visitor.request.get(`/api/p/${token}/pdf`);
  expect(publicPdf.headers()["content-type"]).toContain("application/pdf");
  expect((await publicPdf.body()).subarray(0, 5).toString()).toBe("%PDF-");

  // 6. Aprovação
  await visitor.getByRole("button", { name: "Aprovar" }).click();
  await visitor.getByRole("button", { name: "Sim, aprovar" }).click();
  await expect(visitor.getByText(/Orçamento aprovado/).first()).toBeVisible();
  await visitorContext.close();

  // 7. O dono enxerga o novo status
  await page.goto(quotationPath);
  await expect(page.getByText("Aprovado", { exact: true }).first()).toBeVisible();

  // PDF autenticado
  const pdf = await page.request.get(`/api/quotations/${quotationPath.split("/").pop()}/pdf`);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");

  // 8. Histórico de atividades
  await page.goto("/atividades");
  await expect(page.getByText("Orçamento aprovado").first()).toBeVisible();

  // 9. Tema: 10 opções, troca imediata, persistência após reload
  await page.goto("/configuracoes/aparencia");
  const themeButtons = page.locator("button[aria-pressed]");
  await expect(themeButtons).toHaveCount(10);
  await page.getByRole("button", { name: /Tokyo Night/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "tokyo-night");
  // Wait for the server action to persist the cookie before reloading.
  await expect
    .poll(async () => (await page.context().cookies()).find((c) => c.name === "ob_theme")?.value)
    .toBe("tokyo-night");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "tokyo-night");
  // Retry the click: it may land before React hydrates after the reload.
  await expect(async () => {
    await page.getByRole("button", { name: /^Dark/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark", { timeout: 2_000 });
  }).toPass();
  // 10. Isolamento entre contas
  const otherContext = await browser.newContext();
  const other = await otherContext.newPage();
  await register(other, "Outro Usuário", `e2e-outro+${stamp}@orcabase.test`);

  await other.goto(quotationPath);
  await expect(other.getByText("Página não encontrada").first()).toBeVisible();

  await other.goto(customerPath);
  await expect(other.getByText("Página não encontrada").first()).toBeVisible();

  const forbiddenPdf = await other.request.get(
    `/api/quotations/${quotationPath.split("/").pop()}/pdf`
  );
  expect(forbiddenPdf.status()).toBe(404);
  await otherContext.close();
});

test("link público inválido não expõe dados", async ({ page }) => {
  await page.goto("/p/token-que-nao-existe-1234567890");
  await expect(page.getByText("Este link não está disponível")).toBeVisible();
});
