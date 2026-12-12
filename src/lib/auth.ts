import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mail";

export const auth = betterAuth({
  appName: "OrçaBase",
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    sendResetPassword: async ({ user, url }) => {
      await sendMail({
        to: user.email,
        subject: "Redefinição de senha · OrçaBase",
        text: `Olá, ${user.name}.\n\nRecebemos um pedido para redefinir a senha da sua conta OrçaBase.\nAcesse o link abaixo para criar uma nova senha (válido por tempo limitado):\n\n${url}\n\nSe você não fez esse pedido, ignore este e-mail.`,
      });
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  trustedOrigins: process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : [],
});
