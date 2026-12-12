import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { ThemeScript } from "@/components/theme/theme-script";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "OrçaBase · Seus orçamentos, organizados",
    template: "%s · OrçaBase",
  },
  description:
    "Crie, compartilhe e acompanhe orçamentos e propostas comerciais. Clientes, aprovação por link e PDFs profissionais em um só lugar.",
  applicationName: "OrçaBase",
};

export const viewport: Viewport = {
  themeColor: "#090B0A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${sora.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
