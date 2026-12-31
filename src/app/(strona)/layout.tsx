import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { KoszykProvider } from "@/components/Koszyk";

// Razem z `expireTime` w next.config.ts: CDN Hostingera odświeża strony po
// minucie, więc nowe wdrożenie nie miesza się ze starymi kopiami.
export const revalidate = 60;

export default function StronaLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <KoszykProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </KoszykProvider>
  );
}
