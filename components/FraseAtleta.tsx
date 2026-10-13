import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotivacionService } from "@/services/motivacion.service";
import { Skeleton } from "@/components/ui/Skeleton";

// Frases de respaldo por si el servidor de Laravel no está disponible
const frasesRespaldo = [
  {
    texto:
      "No puedes poner un límite a nada. Cuanto más sueñas, más lejos llegas.",
    autor: "Michael Phelps",
  },
  {
    texto:
      "La persistencia puede cambiar el fracaso en un logro extraordinario.",
    autor: "Matt Biondi",
  },
  {
    texto: "Odié cada minuto de entrenamiento, pero dije: 'No renuncies'.",
    autor: "Muhammad Ali",
  },
  {
    texto: "Si no tienes confianza, siempre encontrarás una forma de no ganar.",
    autor: "Carl Lewis",
  },
];

export default function FraseAtleta() {
  const [listaFrases, setListaFrases] = useState(frasesRespaldo);
  const [indice, setIndice] = useState(0);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarFrasesDesdeBackend = async () => {
      try {
        const data = await MotivacionService.fraseAleatoria();

        // El backend puede enviar una lista completa de frases activas en data.data o directamente en data
        const items = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : null;

        if (items && items.length > 0) {
          const frasesFormateadas = items.map((item: any) => ({
            texto: item.frase || item.texto,
            autor: item.autor || "Anónimo",
          }));
          setListaFrases(frasesFormateadas);
        } else if (data && (data.frase || data.texto)) {
          setListaFrases([
            {
              texto: data.frase || data.texto,
              autor: data.autor || "Anónimo",
            },
          ]);
        }
      } catch (error) {
        console.log("Usando frases locales de respaldo.");
      } finally {
        setCargando(false);
      }
    };

    cargarFrasesDesdeBackend();
  }, []);

  // Rotación cada 8 segundos si hay múltiples frases
  useEffect(() => {
    if (listaFrases.length <= 1) return;

    const intervalo = setInterval(() => {
      setIndice((prev) => (prev + 1) % listaFrases.length);
    }, 8000);
    return () => clearInterval(intervalo);
  }, [listaFrases]);

  if (cargando) {
    return (
      <View style={styles.container}>
        <Skeleton
          width="85%"
          height={16}
          borderRadius={6}
          style={{ marginBottom: 8 }}
        />
        <Skeleton
          width="60%"
          height={14}
          borderRadius={6}
          style={{ marginBottom: 10 }}
        />
        <Skeleton width="30%" height={12} borderRadius={4} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.comilla}>"</Text>
      <Text style={styles.texto}>{listaFrases[indice]?.texto}</Text>
      <Text style={styles.autor}>— {listaFrases[indice]?.autor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    width: "100%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    minHeight: 100,
  },
  comilla: {
    color: "#FFF",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: -5,
  },
  texto: {
    color: "#FFF",
    fontSize: 15,
    fontStyle: "italic",
    textAlign: "center",
    lineHeight: 22,
  },
  autor: {
    color: "#ADD8E6",
    fontSize: 11,
    marginTop: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
});
