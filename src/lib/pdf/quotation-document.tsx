import {
  Circle,
  Document,
  Page,
  Path,
  Rect,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import { formatBRL, formatDate, formatQuantity } from "@/lib/utils";
import type { QuotationPdfData } from "./types";

const INK = "#16211B";
const MUTED = "#5D6B61";
const SOFT = "#8A968D";
const LINE = "#DDE5DE";
const SURFACE = "#F3F6F4";
const BRAND = "#159B61";

const styles = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingBottom: 54,
    paddingHorizontal: 40,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: INK,
    backgroundColor: "#FFFFFF",
    lineHeight: 1.4,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 2,
    borderBottomColor: BRAND,
    paddingBottom: 12,
  },
  brandRow: { flexDirection: "row", alignItems: "center" },
  brandText: { marginLeft: 8 },
  brandName: { fontSize: 15, fontFamily: "Helvetica-Bold", letterSpacing: -0.3 },
  legalName: { fontSize: 8, color: MUTED, marginTop: 1 },
  contactLine: { fontSize: 8, color: MUTED, marginTop: 1 },
  docBlock: { alignItems: "flex-end" },
  docLabel: {
    fontSize: 7.5,
    letterSpacing: 1.4,
    color: SOFT,
    textTransform: "uppercase",
    fontFamily: "Helvetica-Bold",
  },
  docNumber: { fontSize: 20, fontFamily: "Helvetica-Bold", marginTop: 2, letterSpacing: -0.5 },
  docMeta: { fontSize: 8, color: MUTED, marginTop: 2 },
  section: { marginTop: 14 },
  sectionLabel: {
    fontSize: 7.5,
    letterSpacing: 1.2,
    color: SOFT,
    textTransform: "uppercase",
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
  },
  clientBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: SURFACE,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: LINE,
    padding: 10,
    marginTop: 14,
  },
  clientName: { fontSize: 10, fontFamily: "Helvetica-Bold" },
  small: { fontSize: 8, color: MUTED, marginTop: 1 },
  title: { fontSize: 13, fontFamily: "Helvetica-Bold", marginTop: 16, letterSpacing: -0.2 },
  description: { fontSize: 8.5, color: MUTED, marginTop: 3 },
  table: { marginTop: 10, borderWidth: 1, borderColor: LINE, borderRadius: 6, overflow: "hidden" },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: SURFACE,
    borderBottomWidth: 1,
    borderBottomColor: LINE,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  tableHeaderCell: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.8,
    color: SOFT,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: LINE,
    alignItems: "flex-start",
  },
  tableRowLast: { borderBottomWidth: 0 },
  itemName: { fontSize: 8.5, fontFamily: "Helvetica-Bold" },
  itemDescription: { fontSize: 7.5, color: MUTED, marginTop: 1 },
  colItem: { width: "48%", paddingRight: 8 },
  colQty: { width: "12%", textAlign: "right" },
  colUnit: { width: "12%", textAlign: "right" },
  colPrice: { width: "13%", textAlign: "right" },
  colTotal: { width: "15%", textAlign: "right", fontFamily: "Helvetica-Bold" },
  cell: { fontSize: 8.5 },
  cellMuted: { fontSize: 8.5, color: MUTED },
  totalsWrap: { flexDirection: "row", justifyContent: "flex-end", marginTop: 10 },
  totalsBox: { width: 220 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2.5,
  },
  totalLabel: { fontSize: 8.5, color: MUTED },
  totalValue: { fontSize: 8.5 },
  grandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1.5,
    borderTopColor: INK,
    marginTop: 4,
    paddingTop: 5,
  },
  grandLabel: { fontSize: 10, fontFamily: "Helvetica-Bold" },
  grandValue: { fontSize: 13, fontFamily: "Helvetica-Bold", color: BRAND },
  notesGrid: { flexDirection: "row", marginTop: 18, borderTopWidth: 1, borderTopColor: LINE, paddingTop: 10 },
  notesCol: { flex: 1, paddingRight: 14 },
  notesTitle: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1,
    color: SOFT,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  notesText: { fontSize: 8, color: MUTED },
  footer: {
    position: "absolute",
    left: 40,
    right: 40,
    bottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: LINE,
    paddingTop: 6,
  },
  footerText: { fontSize: 7, color: SOFT },
});

function LogoMark() {
  return (
    <Svg width={24} height={24} viewBox="0 0 32 32">
      <Rect x={0.75} y={0.75} width={30.5} height={30.5} rx={9} stroke={BRAND} strokeWidth={1.5} fill="none" />
      <Circle cx={12.5} cy={16} r={5.5} stroke={BRAND} strokeWidth={2.5} fill="none" />
      <Path d="M16.5 10.5h3a2.75 2.75 0 0 1 0 5.5h-3" stroke={BRAND} strokeWidth={2.5} fill="none" />
      <Path d="M16.5 16h3.75a3 3 0 0 1 0 6h-3.75" stroke={BRAND} strokeWidth={2.5} fill="none" />
    </Svg>
  );
}

export function QuotationDocument({ data }: { data: QuotationPdfData }) {
  const business = data.business;
  const hasNotes = Boolean(data.notes || data.terms);

  return (
    <Document
      title={`Orçamento #${data.number} - ${data.title}`}
      author={business.tradeName ?? business.legalName ?? "OrçaBase"}
      creator="OrçaBase"
      language="pt-BR"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View>
            <View style={styles.brandRow}>
              <LogoMark />
              <View style={styles.brandText}>
                <Text style={styles.brandName}>{business.tradeName ?? business.legalName ?? "Minha empresa"}</Text>
                {business.legalName && business.legalName !== business.tradeName ? (
                  <Text style={styles.legalName}>{business.legalName}</Text>
                ) : null}
              </View>
            </View>
            <View style={{ marginTop: 6 }}>
              {business.document ? <Text style={styles.contactLine}>{business.document}</Text> : null}
              {business.address ? <Text style={styles.contactLine}>{business.address}</Text> : null}
              {business.email || business.phone ? (
                <Text style={styles.contactLine}>
                  {[business.email, business.phone].filter(Boolean).join("  ·  ")}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.docBlock}>
            <Text style={styles.docLabel}>Orçamento</Text>
            <Text style={styles.docNumber}>#{data.number}</Text>
            <Text style={styles.docMeta}>Emissão: {formatDate(data.issueDate)}</Text>
            <Text style={styles.docMeta}>
              Validade: {data.validUntil ? formatDate(data.validUntil) : "sem prazo"}
            </Text>
          </View>
        </View>

        {data.customer ? (
          <View style={styles.clientBox}>
            <View>
              <Text style={styles.sectionLabel}>Preparado para</Text>
              <Text style={styles.clientName}>{data.customer.name}</Text>
              {data.customer.company ? <Text style={styles.small}>{data.customer.company}</Text> : null}
              {data.customer.document ? <Text style={styles.small}>{data.customer.document}</Text> : null}
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.sectionLabel}>Contato</Text>
              {data.customer.email ? <Text style={styles.small}>{data.customer.email}</Text> : null}
              {data.customer.phone ? <Text style={styles.small}>{data.customer.phone}</Text> : null}
              {data.customer.address ? (
                <Text style={[styles.small, { maxWidth: 180, textAlign: "right" }]}>{data.customer.address}</Text>
              ) : null}
            </View>
          </View>
        ) : null}

        <Text style={styles.title}>{data.title}</Text>
        {data.description ? <Text style={styles.description}>{data.description}</Text> : null}

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.colItem]}>Item</Text>
            <Text style={[styles.tableHeaderCell, styles.colQty]}>Qtd.</Text>
            <Text style={[styles.tableHeaderCell, styles.colUnit]}>Unid.</Text>
            <Text style={[styles.tableHeaderCell, styles.colPrice]}>Valor un.</Text>
            <Text style={[styles.tableHeaderCell, styles.colTotal]}>Total</Text>
          </View>
          {data.items.map((item, index) => (
            <View
              key={index}
              style={[styles.tableRow, index === data.items.length - 1 ? styles.tableRowLast : {}]}
              wrap={false}
            >
              <View style={styles.colItem}>
                <Text style={styles.itemName}>{item.name}</Text>
                {item.description ? (
                  <Text style={styles.itemDescription}>{item.description}</Text>
                ) : null}
              </View>
              <Text style={[styles.cell, styles.colQty]}>{formatQuantity(item.quantity)}</Text>
              <Text style={[styles.cellMuted, styles.colUnit]}>{item.unit ?? "—"}</Text>
              <Text style={[styles.cell, styles.colPrice]}>{formatBRL(item.unitPriceCents)}</Text>
              <Text style={[styles.cell, styles.colTotal]}>{formatBRL(item.totalCents)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.totalsWrap}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>{formatBRL(data.subtotalCents)}</Text>
            </View>
            {data.discountCents > 0 ? (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Desconto</Text>
                <Text style={styles.totalValue}>− {formatBRL(data.discountCents)}</Text>
              </View>
            ) : null}
            {data.additionCents > 0 ? (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Acréscimo</Text>
                <Text style={styles.totalValue}>+ {formatBRL(data.additionCents)}</Text>
              </View>
            ) : null}
            <View style={styles.grandRow}>
              <Text style={styles.grandLabel}>Total</Text>
              <Text style={styles.grandValue}>{formatBRL(data.totalCents)}</Text>
            </View>
          </View>
        </View>

        {hasNotes ? (
          <View style={styles.notesGrid} wrap={false}>
            {data.notes ? (
              <View style={styles.notesCol}>
                <Text style={styles.notesTitle}>Observações</Text>
                <Text style={styles.notesText}>{data.notes}</Text>
              </View>
            ) : null}
            {data.terms ? (
              <View style={styles.notesCol}>
                <Text style={styles.notesTitle}>Condições comerciais</Text>
                <Text style={styles.notesText}>{data.terms}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <View fixed style={styles.footer}>
          <Text style={styles.footerText}>
            {(business.tradeName ?? business.legalName ?? "OrçaBase")} · Orçamento #{data.number}
          </Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
