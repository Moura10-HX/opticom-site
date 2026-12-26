export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#020617",
        color: "#ffffff",
        textAlign: "center",
        padding: "2rem",
      }}
    >
      <h1
        style={{
          fontSize: "3rem",
          marginBottom: "1rem",
        }}
      >
        404
      </h1>

      <p
        style={{
          fontSize: "1.2rem",
          opacity: 0.8,
        }}
      >
        Página não encontrada.
      </p>
    </main>
  );
}