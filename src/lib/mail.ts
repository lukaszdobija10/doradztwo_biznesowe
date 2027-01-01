import "server-only";
import nodemailer from "nodemailer";
import { kontakt } from "@/lib/site";

type Mail = {
  temat: string;
  tresc: string;
  /** Wersja graficzna; `tresc` zostaje dla prostych programów pocztowych. */
  html?: string;
  zalaczniki?: { nazwa: string; tresc: Buffer }[];
};

/** Zwraca false, gdy się nie udało; wywołujący decyduje, co pokazać klientowi. */
async function wyslij(mail: Mail & { do: string; odpowiedzDo?: string }): Promise<boolean> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    if (process.env.NODE_ENV === "production") {
      console.error("Poczta: brak konfiguracji SMTP, wiadomość nie została wysłana.");
      return false;
    }
    console.info(`[mail, tryb lokalny] do ${mail.do}: ${mail.temat}\n${mail.tresc}`);
    for (const z of mail.zalaczniki ?? []) console.info(`[załącznik] ${z.nazwa}, ${z.tresc.length} B`);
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
        to: mail.do,
        replyTo: mail.odpowiedzDo,
        subject: mail.temat,
        text: mail.tresc,
        html: mail.html,
        attachments: mail.zalaczniki?.map((z) => ({
          filename: z.nazwa,
          content: z.tresc,
          contentType: "application/pdf",
        })),
      });
    return true;
  } catch (e) {
    console.error("Poczta: wysyłka nie powiodła się.", e);
    return false;
  }
}

/** Wiadomość na skrzynkę właściciela. */
export const wyslijDoMnie = (mail: Mail & { odpowiedzDo: string }) =>
  wyslij({ ...mail, do: process.env.KONTAKT_EMAIL || kontakt.email });

/** Wiadomość do klienta, który złożył zamówienie. */
export const wyslijDoKlienta = (mail: Mail & { do: string }) =>
  wyslij({ ...mail, odpowiedzDo: process.env.KONTAKT_EMAIL || kontakt.email });
