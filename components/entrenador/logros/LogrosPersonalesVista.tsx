import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { logrosService, Logro } from "@/services/logros.service";
import { useTheme } from "@/context/ThemeContext";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import LogrosPersonalesSkeleton from "./skeleton/LogrosPersonalesSkeleton";

export default function LogrosPersonalesView() {
  const { colors } = useTheme();
  const [logros, setLogros] = useState<Logro[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const fetchLogros = async (busqueda: string, silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const response = await logrosService.getPersonales(1, busqueda);
      setLogros(response.data.data);
    } catch (error) {
      console.error("Error cargando logros personales:", error);
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  useEffect(() => {
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    debounceTimeout.current = setTimeout(() => {
      fetchLogros(search);
    }, 400);

    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [search]);

  // Recarga silenciosa para Pull-to-Refresh respetando la búsqueda activa
  const recargarSilencioso = useCallback(async () => {
    await fetchLogros(search, true);
  }, [search]);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      <Text style={[styles.headerTitle, { color: colors.text }]}>
        Mis Logros Personales
      </Text>

      {/* BARRA DE BÚSQUEDA */}
      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: colors.inputBg,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.subtext} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Buscar por título, torneo..."
          placeholderTextColor={colors.subtext}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")} activeOpacity={0.7}>
            <Ionicons name="close-circle" size={18} color={colors.subtext} />
          </TouchableOpacity>
        )}
      </View>

      {/* CONTENIDO / ESTADOS */}
      {loading ? (
        <LogrosPersonalesSkeleton />
      ) : logros.length === 0 ? (
        <View
          style={[
            styles.emptyContainer,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={36}
            color={colors.subtext}
            style={{ marginBottom: 8, opacity: 0.5 }}
          />
          <Text style={[styles.emptyText, { color: colors.subtext }]}>
            {search.trim().length > 0
              ? `No se encontraron resultados para "${search}".`
              : "No tienes logros personales registrados."}
          </Text>
        </View>
      ) : (
        logros.map((logro) => (
          <View
            key={logro.id}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.badge,
                { backgroundColor: logro.nivel.color_hex + "20" },
              ]}
            >
              <Text
                style={{
                  color: logro.nivel.color_hex,
                  fontWeight: "bold",
                  fontSize: 12,
                }}
              >
                {logro.nivel.nombre}
              </Text>
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              {logro.titulo}
            </Text>

            <View style={styles.metaRow}>
              <Text style={[styles.posicionText, { color: colors.primary }]}>
                Posición: {logro.posicion.nombre}
              </Text>
              <Text style={{ color: colors.subtext, fontSize: 12 }}>
                📅 {new Date(logro.fecha_obtencion).toLocaleDateString()}
              </Text>
            </View>

            {logro.actividad && (
              <Text style={[styles.actividadText, { color: colors.subtext }]}>
                Actividad: {logro.actividad.titulo}
              </Text>
            )}

            {logro.disciplina && (
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 12,
                  marginTop: 8,
                  fontWeight: "600",
                }}
              >
                {logro.disciplina.nombre_disciplina}
              </Text>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  scrollContent: { paddingBottom: 35 },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    marginLeft: 2,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
    marginRight: 6,
    paddingVertical: 0,
  },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  title: { fontSize: 16, fontWeight: "bold", marginTop: 8, marginBottom: 4 },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  posicionText: { fontSize: 13, fontWeight: "600" },
  actividadText: { fontSize: 12, marginTop: 4 },
  emptyContainer: {
    padding: 28,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyText: { fontSize: 13, textAlign: "center" },
});
