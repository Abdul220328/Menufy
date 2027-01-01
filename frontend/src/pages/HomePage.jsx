function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center motion-safe:animate-fade-up">
      <p className="font-display text-2xl italic text-muted">Welcome to</p>
      <h1 className="mt-1 font-display text-6xl leading-none">Menufy</h1>
      <div className="mx-auto mt-6 h-px w-12 bg-chilli" />
      <p className="mt-6 text-muted">
        Scan the QR code on your table to see the menu and order.
      </p>
    </main>
  );
}

export default HomePage;