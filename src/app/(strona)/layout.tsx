import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { KoszykProvider } from "@/components/Koszyk";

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
