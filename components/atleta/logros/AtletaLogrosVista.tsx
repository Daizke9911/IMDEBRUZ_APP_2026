import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { logrosService, Logro } from "@/services/logros.service";
import { useTheme } from "@/context/ThemeContext";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import AtletaLogrosSkeleton from "./skeleton/AtletaLogrosSkeleton";

export default function AtletaLogrosVista() {
  const { colors } = useTheme();
  const [logros, setLogros] = useState<Logro[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const fetchLogros = async (busqueda: string, silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const response = await logrosService.getMisLogros(1, busqueda);
      setLogros(response.data.data);
    } catch (error) {
      console.error("Error al cargar los logros del atleta:", error);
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
        Mi Medallero y Reconocimientos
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
          placeholder="Buscar por título, competencia o club..."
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

      {/* ESTADOS / LISTA */}
      {loading ? (
        <AtletaLogrosSkeleton />
      ) : logros.length === 0 ? (
        <View
          style={[
            styles.emptyContainer,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="trophy-outline"
            size={40}
            color={colors.subtext}
            style={{ marginBottom: 8, opacity: 0.5 }}
          />
          <Text style={[styles.emptyText, { color: colors.subtext }]}>
            {search.trim().length > 0
              ? `No se encontraron logros coincidentes con "${search}".`
              : "Aún no tienes logros individuales o de tu club registrados en el sistema."}
          </Text>
        </View>
      ) : (
        logros.map((logro) => {
          const esLogroClub = logro.tipo_logro === "club";

          return (
            <View
              key={logro.id}
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {/* CABECERA: TIPO DE LOGRO + NIVEL */}
              <View style={styles.headerRow}>
                <View
                  style={[
                    styles.typeBadge,
                    {
                      backgroundColor: esLogroClub
                        ? "#eff6ff"
                        : colors.primarySoft,
                    },
                  ]}
                >
                  <Ionicons
                    name={esLogroClub ? "shield-outline" : "person-outline"}
                    size={13}
                    color={esLogroClub ? "#2563eb" : colors.primary}
                  />
                  <Text
                    style={[
                      styles.typeBadgeText,
                      { color: esLogroClub ? "#2563eb" : colors.primary },
                    ]}
                  >
                    {esLogroClub
                      ? "Logro Colectivo / Club"
                      : "Logro Individual"}
                  </Text>
                </View>

                <View
                  style={[
                    styles.badge,
                    { backgroundColor: logro.nivel.color_hex + "20" },
                  ]}
                >
                  <Text
                    style={[styles.badgeText, { color: logro.nivel.color_hex }]}
                  >
                    {logro.nivel.nombre}
                  </Text>
                </View>
              </View>

              {/* TÍTULO */}
              <Text style={[styles.title, { color: colors.text }]}>
                {logro.titulo}
              </Text>

              {/* POSICIÓN Y FECHA */}
              <View style={styles.metaRow}>
                <Text style={[styles.posicionText, { color: colors.primary }]}>
                  🏆 {logro.posicion.nombre}
                </Text>
                <Text style={[styles.dateText, { color: colors.subtext }]}>
                  📅 {new Date(logro.fecha_obtencion).toLocaleDateString()}
                </Text>
              </View>

              {/* DESCRIPCIÓN */}
              {logro.descripcion && (
                <Text
                  style={[styles.descripcion, { color: colors.subtext }]}
                  numberOfLines={2}
                >
                  {logro.descripcion}
                </Text>
              )}

              {/* DETALLES DE CLUB Y ACTIVIDAD */}
              {logro.escuelaClub && (
                <View style={styles.clubMeta}>
                  {logro.escuelaClub.logo_url && (
                    <Image
                      source={{ uri: logro.escuelaClub.logo_url }}
                      style={styles.clubLogo}
                    />
                  )}
                  <Text style={[styles.clubName, { color: colors.subtext }]}>
                    {logro.escuelaClub.nombre_escuela}
                  </Text>
                </View>
              )}

              {/* FOOTER */}
              <View
                style={[styles.footerRow, { borderTopColor: colors.border }]}
              >
                <Text style={[styles.footerText, { color: colors.subtext }]}>
                  {logro.actividad?.titulo
                    ? `📍 ${logro.actividad.titulo}`
                    : "Evento Deportivo"}
                </Text>
                {logro.disciplina && (
                  <Text
                    style={[styles.disciplinaTag, { color: colors.primary }]}
                  >
                    {logro.disciplina.nombre_disciplina}
                  </Text>
                )}
              </View>
            </View>
          );
        })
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
  card: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    elevation: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeBadgeText: { fontSize: 11, fontWeight: "700" },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  title: { fontSize: 16, fontWeight: "bold", marginVertical: 4 },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 4,
  },
  posicionText: { fontSize: 13, fontWeight: "600" },
  dateText: { fontSize: 12 },
  descripcion: { fontSize: 12, lineHeight: 16, marginTop: 4 },
  clubMeta: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  clubLogo: { width: 18, height: 18, borderRadius: 9, marginRight: 6 },
  clubName: { fontSize: 12, fontWeight: "500" },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerText: { fontSize: 11 },
  disciplinaTag: { fontSize: 11, fontWeight: "600" },
  emptyContainer: {
    padding: 28,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyText: { fontSize: 13, textAlign: "center", lineHeight: 18 },
});
