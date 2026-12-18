import { Link, useSearchParams } from "react-router-dom";
import usePageExit from "../usePageExit";
import useRestaurant from "../useRestaurant";

function Landing() {
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table");
  const { leaving, go } = usePageExit();
  const { restaurant, error } = useRestaurant(1);
  const menuPath = table ? `/menu?table=${table}` : "/menu";

  if (error) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-6 text-center text-muted">
        We couldn't load this restaurant. Please ask a member of staff.
      </main>
    );
  }

  if (!restaurant) {
    return <main className="min-h-dvh" />;
  }

  return (
    <main
      className={`mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-8 pt-6 ${
        leaving ? "motion-safe:animate-fade-out" : ""
      }`}
    >
      <p className="text-sm font-medium tracking-wide text-muted">Menufy</p>

      <section className="mt-12">
        {table && (
          <p className="font-display text-3xl italic text-muted motion-safe:animate-fade-up">
            Table {table}
          </p>
        )}
        <h1 className="mt-1 font-display text-6xl leading-[0.95] motion-safe:animate-fade-up [animation-delay:120ms]">
          {restaurant.name}
        </h1>
        <p className="mt-5 text-sm text-muted motion-safe:animate-fade-up [animation-delay:240ms]">
          {restaurant.address}
        </p>
      </section>

      <div className="relative mt-8 min-h-48 flex-1 overflow-hidden rounded-[2rem] bg-line motion-safe:animate-fade-up [animation-delay:360ms]">
        {restaurant.coverImageUrl && (
          <img
            src={restaurant.coverImageUrl}
            alt={restaurant.name}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </div>

      <div className="mt-8 motion-safe:animate-fade-up [animation-delay:480ms]">
        <Link
          to={menuPath}
          onClick={(e) => {
            e.preventDefault();
            go(menuPath);
          }}
          className="block w-full rounded-full bg-chilli py-4 text-center text-lg font-medium text-cream transition duration-150 hover:brightness-95 active:scale-[0.97] active:brightness-90"
        >
          Order now
        </Link>
      </div>
    </main>
  );
}

export default Landing;