/**
 * Visual QA helper: drives the running app and saves screenshots.
 * Usage: node scripts/visual-check.mjs [outputDir]
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const outDir = process.argv[2] ?? join(process.env.TEMP ?? ".", "orcabase-shots");
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "pt-BR",
  timezoneId: "America/Sao_Paulo",
});
const page = await context.newPage();

async function shot(name) {
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(outDir, `${name}.png`), fullPage: false });
  console.log(`saved ${name}.png`);
}

// Public pages
await page.goto(base);
await page.waitForLoadState("networkidle");
await shot("01-landing");

await page.goto(`${base}/login`);
await shot("02-login");

// Account
const stamp = Date.now();
await page.goto(`${base}/cadastro`);
await page.getByLabel("Seu nome").fill("Ana Ribeiro");
await page.getByLabel("E-mail").fill(`visual+${stamp}@orcabase.test`);
await page.locator("#password").fill("senha-forte-123");
await page.locator("#confirm").fill("senha-forte-123");
await page.getByRole("button", { name: "Criar conta" }).click();
await page.waitForURL("**/dashboard");
await shot("03-dashboard-empty");

// Customer
await page.goto(`${base}/clientes/novo`);
await page.getByLabel("Nome", { exact: true }).fill("Studio Aurora");
await page.getByLabel("Empresa").fill("Aurora Design LTDA");
await page.getByLabel("E-mail").fill("contato@aurora.example");
await page.getByLabel("Telefone").fill("11987654321");
await page.getByLabel("CPF / CNPJ").fill("12345678000199");
await page.getByLabel("Endereço").fill("Rua das Flores, 123 - São Paulo/SP");
await page.getByRole("button", { name: "Criar cliente" }).click();
await page.waitForURL(/\/clientes\/c/);
await shot("04-customer-detail");

// Quotation
await page.goto(`${base}/orcamentos/novo`);
await page.getByLabel("Cliente").selectOption({ index: 1 });
await page.getByLabel("Título").fill("Identidade visual completa");
await page.getByLabel("Descrição", { exact: true }).fill("Criação de logo, paleta, tipografia e manual de marca.");
await page.getByLabel("Nome do item 1").fill("Logotipo principal");
await page.getByLabel("Quantidade do item 1").fill("1");
await page.getByLabel("Valor unitário do item 1").fill("2.500,00");
await page.getByRole("button", { name: "Adicionar item" }).click();
await page.getByLabel("Nome do item 2").fill("Manual de marca");
await page.getByLabel("Quantidade do item 2").fill("1");
await page.getByLabel("Valor unitário do item 2").fill("1.200,00");
await page.getByLabel("Desconto (R$)").fill("200,00");
await shot("05-builder");
await page.getByRole("button", { name: "Salvar rascunho" }).click();
await page.waitForURL(/\/orcamentos\/c/);
await shot("06-quotation-detail");

// Share
await page.getByRole("button", { name: "Compartilhar" }).click();
await page.getByRole("button", { name: /Gerar link/ }).click();
const link = page.getByLabel("Link público do orçamento");
await link.waitFor();
const publicUrl = await link.inputValue();
await shot("07-share-dialog");
await page.keyboard.press("Escape");

// Public page
const visitor = await context.newPage();
await visitor.goto(publicUrl);
await visitor.waitForLoadState("networkidle");
await visitor.screenshot({ path: join(outDir, "08-public-page.png") });
console.log("saved 08-public-page.png");
await visitor.close();

// Lists + settings
await page.goto(`${base}/orcamentos`);
await shot("09-quotations-list");
await page.goto(`${base}/clientes`);
await shot("10-customers-list");
await page.goto(`${base}/dashboard`);
await shot("11-dashboard-filled");
await page.goto(`${base}/configuracoes/aparencia`);
await shot("12-settings-themes");
await page.goto(`${base}/configuracoes/empresa`);
await shot("13-settings-company");
await page.goto(`${base}/atividades`);
await shot("14-activity");

// Theme variations
for (const theme of ["light", "tokyo-night", "hawaii-ii", "bw"]) {
  await page.goto(`${base}/dashboard`);
  await page.evaluate((value) => {
    document.documentElement.setAttribute("data-theme", value);
    localStorage.setItem("orcabase:theme", value);
  }, theme);
  await shot(`15-dashboard-${theme}`);
}

// Mobile
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  locale: "pt-BR",
  storageState: await context.storageState(),
});
const mobilePage = await mobile.newPage();
await mobilePage.goto(`${base}/dashboard`);
await mobilePage.waitForLoadState("networkidle");
await mobilePage.screenshot({ path: join(outDir, "16-mobile-dashboard.png") });
await mobilePage.goto(`${base}/orcamentos/novo`);
await mobilePage.waitForLoadState("networkidle");
await mobilePage.screenshot({ path: join(outDir, "17-mobile-builder.png") });
console.log("saved mobile shots");

await browser.close();
console.log(`\nAll screenshots in: ${outDir}`);
