import React from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  const styles = {
    container: {
      textAlign: "center",
      padding: "50px 20px",
      background: "linear-gradient(to bottom, #f4edff, #ffffff)",
      minHeight: "100vh",
    },
    title: {
      fontSize: "36px",
      fontWeight: "700",
      color: "#9b2ddf",
      marginBottom: "10px",
      textShadow: "0 2px 4px rgba(0,0,0,0.1)",
    },
    subtitle: {
      fontSize: "18px",
      color: "#555",
      marginBottom: "40px",
    },
    cardsContainer: {
      display: "flex",
      justifyContent: "center",
      gap: "25px",
      flexWrap: "wrap",
    },
    card: {
      width: "260px",
      height: "150px",
      borderRadius: "15px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      color: "white",
      fontSize: "20px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "0.3s ease",
      boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
    },
    cardHover: {
      transform: "translateY(-5px)",
      boxShadow: "0 12px 26px rgba(0,0,0,0.2)",
    },
  };

  // Colores para cada botón
  const colors = {
    citas: "#a249e3",
    clientes: "#2d86ef",
    mascotas: "#c67ce8",
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Bienvenido al Sistema de Gestión Veterinaria</h1>
      <p style={styles.subtitle}>
        Gestiona citas, clientes, mascotas y servicios de forma eficiente y amigable
      </p>

      <div style={styles.cardsContainer}>

        {/* Nueva Cita */}
        <div
          style={{ ...styles.card, backgroundColor: colors.citas }}
          onClick={() => navigate("/cita/nuevo")}
          onMouseEnter={(e) => Object.assign(e.target.style, styles.cardHover)}
          onMouseLeave={(e) => Object.assign(e.target.style, styles.card)}
        >
          📅
          <span style={{ marginTop: "10px" }}>Nueva Cita</span>
        </div>

        {/* Registrar Cliente */}
        <div
          style={{ ...styles.card, backgroundColor: colors.clientes }}
          onClick={() => navigate("/clientes/agregar")}
          onMouseEnter={(e) => Object.assign(e.target.style, styles.cardHover)}
          onMouseLeave={(e) => Object.assign(e.target.style, styles.card)}
        >
          👤
          <span style={{ marginTop: "10px" }}>Registrar Cliente</span>
        </div>

        {/* Agregar Mascota */}
        <div
          style={{ ...styles.card, backgroundColor: colors.mascotas }}
          onClick={() => navigate("/mascotas/crear")}
          onMouseEnter={(e) => Object.assign(e.target.style, styles.cardHover)}
          onMouseLeave={(e) => Object.assign(e.target.style, styles.card)}
        >
          🐾
          <span style={{ marginTop: "10px" }}>Agregar Mascota</span>
        </div>
      </div>
    </div>
  );
}

export default Home;
