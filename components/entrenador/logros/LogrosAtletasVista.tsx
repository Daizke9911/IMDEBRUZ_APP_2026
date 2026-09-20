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
import LogrosAtletasSkeleton from "./skeleton/LogrosAtletasSkeleton";

export default function LogrosAtletasView() {
  const { colors } = useTheme();
  const [logros, setLogros] = useState<Logro[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const fetchLogros = async (busqueda: string, silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const response = await logrosService.getAtletas(1, busqueda);
      setLogros(response.data.data);
    } catch (error) {
      console.error("Error al cargar los logros de los atletas:", error);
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

  // Recarga silenciosa para Pull-to-Refresh conservando el filtro de búsqueda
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
        Logros de tus Atletas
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
          placeholder="Buscar por nombre, cédula o título..."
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
        <LogrosAtletasSkeleton />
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
              ? `No se encontraron atletas o logros coincidentes con "${search}".`
              : "Tus atletas a cargo aún no tienen logros individuales registrados en el sistema."}
          </Text>
        </View>
      ) : (
        logros.map((logro) => {
          const atleta = logro.atletas?.[0]?.persona;

          return (
            <View
              key={logro.id}
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.atletaRow}>
                <View
                  style={[
                    styles.avatarPlaceholder,
                    { backgroundColor: colors.primary + "20" },
                  ]}
                >
                  {atleta?.foto_perfil ? (
                    <Image
                      source={{ uri: atleta.foto_perfil }}
                      style={styles.avatar}
                    />
                  ) : (
                    <Text
                      style={[styles.avatarInitials, { color: colors.primary }]}
                    >
                      {atleta
                        ? `${atleta.nombre[0]}${atleta.apellido[0]}`
                        : "AT"}
                    </Text>
                  )}
                </View>

                <View style={styles.atletaMeta}>
                  <Text style={[styles.atletaNombre, { color: colors.text }]}>
                    {atleta
                      ? `${atleta.nombre} ${atleta.apellido}`
                      : "Atleta no asignado"}
                  </Text>
                  {atleta?.cedula && (
                    <Text
                      style={[styles.atletaCedula, { color: colors.subtext }]}
                    >
                      C.I. {atleta.cedula}
                    </Text>
                  )}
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

              <View style={styles.body}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {logro.titulo}
                </Text>

                <View style={styles.metaRow}>
                  <Text
                    style={[styles.posicionText, { color: colors.primary }]}
                  >
                    🏅 {logro.posicion.nombre}
                  </Text>
                  <Text style={[styles.dateText, { color: colors.subtext }]}>
                    📅 {new Date(logro.fecha_obtencion).toLocaleDateString()}
                  </Text>
                </View>

                {logro.descripcion && (
                  <Text
                    style={[styles.descripcion, { color: colors.subtext }]}
                    numberOfLines={2}
                  >
                    {logro.descripcion}
                  </Text>
                )}
              </View>

              <View
                style={[styles.footerRow, { borderTopColor: colors.border }]}
              >
                <Text style={[styles.footerText, { color: colors.subtext }]}>
                  {logro.actividad?.titulo
                    ? `📍 ${logro.actividad.titulo}`
                    : "Evento General"}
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
  atletaRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    overflow: "hidden",
  },
  avatar: { width: "100%", height: "100%" },
  avatarInitials: { fontSize: 13, fontWeight: "bold" },
  atletaMeta: { flex: 1 },
  atletaNombre: { fontSize: 14, fontWeight: "bold" },
  atletaCedula: { fontSize: 11 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  body: { marginVertical: 4 },
  title: { fontSize: 15, fontWeight: "600", marginBottom: 4 },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  posicionText: { fontSize: 13, fontWeight: "600" },
  dateText: { fontSize: 12 },
  descripcion: { fontSize: 12, lineHeight: 16, marginTop: 4 },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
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
