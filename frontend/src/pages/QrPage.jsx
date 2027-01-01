import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import useRestaurant from "../useRestaurant";
import { authFetch } from "../auth";

function QrPage() {
  const { restaurant } = useRestaurant(1);
  const [tables, setTables] = useState([]);
  const [error, setError] = useState("");
  const base = window.location.origin;

  useEffect(() => {
    authFetch("/api/admin/tables?restaurantId=1")
      .then(async (response) => {
        if (response.status === 403) {
          throw new Error("Only an admin can print table codes.");
        }
        if (!response.ok) throw new Error("Couldn't load the tables.");
        setTables(await response.json());
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-6 pb-16">
      <header className="sticky top-0 z-20 -mx-6 flex items-end justify-between bg-cream/90 px-6 py-5 backdrop-blur-md print:hidden">
        <div>
          <p className="font-display text-xl italic text-muted">Admin</p>
          <h1 className="font-display text-4xl leading-none">Table codes</h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/kitchen" className="text-muted underline-offset-4 hover:underline">
            Kitchen
          </Link>
          <button
            onClick={() => window.print()}
            className="rounded-full bg-chilli px-5 py-2 font-medium text-cream transition active:scale-95"
          >
            Print
          </button>
        </div>
      </header>

      {base.includes("localhost") && (
        <p className="mt-4 rounded-2xl border border-line bg-white/50 p-4 text-sm text-muted print:hidden">
          These codes point to <strong>{base}</strong>, which a phone can't open.
          While testing, open this page from your laptop's network address (the
          one Vite prints), and the codes will work on your phone.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-6 text-sm text-nonveg">
          {error}
        </p>
      )}

      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 print:grid-cols-3">
        {restaurant && tables.map((table) => (
          <li
            key={table.id}
            className="break-inside-avoid rounded-2xl border border-line bg-white p-5 text-center"
          >
            <p className="font-display text-2xl leading-none">
              {restaurant?.name}
            </p>
            <div className="mt-4 flex justify-center">
              <QRCodeSVG
                value={`${base}/r/${restaurant.slug}?table=${table.tableNumber}`}
                size={144}
                level="M"
                marginSize={1}
                fgColor="#1C1917"
                bgColor="#FFFFFF"
                title={`Table ${table.tableNumber}`}
              />
            </div>
            <p className="mt-4 font-display text-4xl leading-none">
              Table {table.tableNumber}
            </p>
            <p className="mt-2 text-sm text-muted">Scan to see the menu and order</p>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default QrPage;