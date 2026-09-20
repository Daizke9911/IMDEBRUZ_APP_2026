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
import LogrosClubSkeleton from "./skeleton/LogrosClubSkeleton";

export default function LogrosClubView() {
  const { colors } = useTheme();
  const [logros, setLogros] = useState<Logro[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const fetchLogros = async (busqueda: string, silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const response = await logrosService.getClub(1, busqueda);
      setLogros(response.data.data);
    } catch (error) {
      console.error("Error al cargar los logros del club:", error);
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

  // Recarga silenciosa para Pull-to-Refresh respetando la búsqueda actual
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
        Logros del Club e Institución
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
          placeholder="Buscar logro institucional, torneo o club..."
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
        <LogrosClubSkeleton />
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
              ? `No se encontraron logros que coincidan con "${search}".`
              : "No se encontraron logros colectivos o institucionales registrados para tu club."}
          </Text>
        </View>
      ) : (
        logros.map((logro) => {
          const tieneAtletas = logro.atletas && logro.atletas.length > 0;

          return (
            <View
              key={logro.id}
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.headerRow}>
                <View style={styles.clubInfo}>
                  {logro.escuelaClub?.logo_url && (
                    <Image
                      source={{ uri: logro.escuelaClub.logo_url }}
                      style={styles.clubLogo}
                    />
                  )}
                  <Text
                    style={[styles.clubName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {logro.escuelaClub?.nombre_escuela || "Club Deportivo"}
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

              <Text style={[styles.title, { color: colors.text }]}>
                {logro.titulo}
              </Text>

              <View style={styles.metaRow}>
                <Text style={[styles.posicionText, { color: colors.primary }]}>
                  🏆 {logro.posicion.nombre}
                </Text>
                <Text style={[styles.dateText, { color: colors.subtext }]}>
                  📅 {new Date(logro.fecha_obtencion).toLocaleDateString()}
                </Text>
              </View>

              {logro.actividad && (
                <Text style={[styles.actividadText, { color: colors.subtext }]}>
                  Actividad: {logro.actividad.titulo}
                  {logro.actividad.agendaAnual?.anio &&
                    ` (${logro.actividad.agendaAnual.anio})`}
                </Text>
              )}

              <View
                style={[styles.footerRow, { borderTopColor: colors.border }]}
              >
                {tieneAtletas ? (
                  <View
                    style={[
                      styles.tag,
                      { backgroundColor: colors.border + "40" },
                    ]}
                  >
                    <Text style={[styles.tagText, { color: colors.text }]}>
                      👥 {logro.atletas!.length}{" "}
                      {logro.atletas!.length === 1
                        ? "atleta partícipe"
                        : "atletas partícipes"}
                    </Text>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.tag,
                      { backgroundColor: colors.primary + "15" },
                    ]}
                  >
                    <Text style={[styles.tagText, { color: colors.primary }]}>
                      🏛️ Mérito Institucional
                    </Text>
                  </View>
                )}

                {logro.disciplina && (
                  <Text
                    style={[styles.disciplinaText, { color: colors.subtext }]}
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
  clubInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  clubLogo: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginRight: 6,
  },
  clubName: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginVertical: 4,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  posicionText: {
    fontSize: 13,
    fontWeight: "600",
  },
  dateText: {
    fontSize: 12,
  },
  actividadText: {
    fontSize: 12,
    marginTop: 6,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
  },
  disciplinaText: {
    fontSize: 12,
    fontStyle: "italic",
  },
  emptyContainer: {
    padding: 28,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
});
