import { redirect } from "next/navigation";

// Panel ma na razie jedną zakładkę. Kolejne powstaną od nowa.
export default function Panel() {
  redirect("/panel/zamowienia");
}
