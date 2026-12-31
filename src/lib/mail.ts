import "server-only";
import nodemailer from "nodemailer";
import { kontakt } from "@/lib/site";

/**
 * Wysyła wiadomość na skrzynkę właściciela. Zwraca false, gdy się nie udało;
 * formularz podaje wtedy telefon i e-mail, zamiast udawać, że wszystko poszło.
 */
export async function wyslijDoMnie(mail: {
  temat: string;
  tresc: string;
  odpowiedzDo: string;
}): Promise<boolean> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, KONTAKT_EMAIL } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    if (process.env.NODE_ENV === "production") {
      console.error("Formularz: brak konfiguracji SMTP, wiadomość nie została wysłana.");
      return false;
    }
    console.info(`[mail, tryb lokalny] ${mail.temat}\n${mail.tresc}`);
    return true;
  }

  const port = Number(SMTP_PORT || 465);
  try {
    await nodemailer
      .createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
      .sendMail({
        from: { name: "Strona lukaszdobija.pl", address: SMTP_USER },
        to: KONTAKT_EMAIL || kontakt.email,
        replyTo: mail.odpowiedzDo,
        subject: mail.temat,
        text: mail.tresc,
      });
    return true;
  } catch (e) {
    console.error("Formularz: wysyłka nie powiodła się.", e);
    return false;
  }
}
