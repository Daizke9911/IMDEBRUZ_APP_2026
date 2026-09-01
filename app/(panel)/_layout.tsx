import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Animated,
  ActivityIndicator,
  Modal,
  ScrollView,
  Dimensions,
  Image,
} from "react-native";
import { Tabs, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { useAlert } from "@/context/AlertContext";
import { PerfilService } from "@/services/perfil.service";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface CustomHeaderProps {
  title: string;
  onOpenSettings: () => void;
}

function CustomHeader({ title, onOpenSettings }: CustomHeaderProps) {
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === "ios" ? 44 : 20);

  return (
    <View style={styles.headerWrapper}>
      {/* CUERPO PRINCIPAL DEL ENCABEZADO */}
      <View style={[styles.headerBody, { paddingTop: topInset + 4 }]}>
        <View style={styles.headerContentRow}>
          {/* LADO IZQUIERDO (PARTE ANCHA): LOGO + TÍTULO */}
          <View style={styles.headerLeftGroup}>
            <View style={styles.headerLogoContainer}>
              <Image
                source={require("@/assets/images/olympus_logo_borde_blanco.png")}
                style={styles.headerLogo}
                resizeMode="contain"
              />
            </View>
            <View style={styles.headerTitleWrapper}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {title}
              </Text>
              <Text style={styles.headerSubtitle}>IMDEBRUZ</Text>
            </View>
          </View>

          {/* LADO DERECHO (PARTE ANGOSTA): BOTÓN ENGRANAJE */}
          <TouchableOpacity
            style={styles.headerGearBtn}
            onPress={onOpenSettings}
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={21} color="#0284c7" />
          </TouchableOpacity>
        </View>
      </View>

      {/* BORDE/LÍNEA INFERIOR DE LA CUÑA DIAGONAL */}
      <View
        style={[styles.headerSlopeBorder, { borderRightWidth: SCREEN_WIDTH }]}
      />

      {/* CUÑA DIAGONAL (FORMA TRIANGULAR QUE SE ENCOGE HACIA LA DERECHA) */}
      <View
        style={[styles.headerSlopeWedge, { borderRightWidth: SCREEN_WIDTH }]}
      />
    </View>
  );
}

interface AnimatedTabItemProps {
  isFocused: boolean;
  onPress: () => void;
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  avatarUrl?: string | null;
}

function AnimatedTabItem({
  isFocused,
  onPress,
  iconName,
  label,
  avatarUrl,
}: AnimatedTabItemProps) {
  const insets = useSafeAreaInsets();
  const animValue = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(animValue, {
      toValue: isFocused ? 1 : 0,
      friction: 10,
      tension: 65,
      useNativeDriver: true,
    }).start();
  }, [isFocused]);

  const hillTranslateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [90, 0],
  });

  const hillOpacity = animValue.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.7, 1],
  });

  const inactiveOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const bottomOffset = Math.max(insets.bottom, 8);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={styles.tabItem}
    >
      <Animated.View
        style={[
          styles.bellContainer,
          {
            bottom: -bottomOffset,
            opacity: hillOpacity,
            transform: [{ translateY: hillTranslateY }],
          },
        ]}
        pointerEvents="none"
      >
        <View style={styles.leftSkirtBase}>
          <View style={styles.leftSkirtMask} />
        </View>

        <View style={styles.centralDome}>
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              style={styles.tabAvatarFocused}
            />
          ) : (
            <Ionicons name={iconName} size={22} color="#ffffff" />
          )}
          <Text style={styles.activeLabel}>{label}</Text>
        </View>

        <View style={styles.rightSkirtBase}>
          <View style={styles.rightSkirtMask} />
        </View>
      </Animated.View>

      <Animated.View
        style={[styles.inactiveWrapper, { opacity: inactiveOpacity }]}
        pointerEvents="none"
      >
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.tabAvatarInactive} />
        ) : (
          <Ionicons name={iconName} size={22} color="#64748b" />
        )}
        <Text style={styles.inactiveLabel}>{label}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

interface CustomTabBarExtendedProps extends BottomTabBarProps {
  onOpenSubmenu: (
    tipo: "gestion" | "progreso_entrenador" | "progreso_atleta",
  ) => void;
  rolActivo: string;
  avatarUrl?: string | null;
}

function CustomTabBar({
  state,
  descriptors,
  navigation,
  onOpenSubmenu,
  rolActivo,
  avatarUrl,
}: CustomTabBarExtendedProps) {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);
  const esEntrenador = rolActivo === "entrenador";

  const getIconName = (
    routeName: string,
    isFocused: boolean,
  ): keyof typeof Ionicons.glyphMap => {
    switch (routeName) {
      case "dashboard":
        return isFocused ? "home" : "home-outline";
      case "gestion":
        return isFocused ? "grid" : "grid-outline";
      case "progreso":
        return isFocused ? "stats-chart" : "stats-chart-outline";
      case "chatbot":
        return isFocused
          ? "chatbubble-ellipses"
          : "chatbubble-ellipses-outline";
      case "perfil":
        return isFocused ? "person" : "person-outline";
      default:
        return "ellipse-outline";
    }
  };

  const getLabel = (routeName: string) => {
    switch (routeName) {
      case "dashboard":
        return "Inicio";
      case "gestion":
        return "Gestión";
      case "progreso":
        return "Progreso";
      case "chatbot":
        return "ChatBot";
      case "perfil":
        return "Perfil";
      default:
        return routeName;
    }
  };

  const allowedRoutes = esEntrenador
    ? ["dashboard", "gestion", "progreso", "perfil"]
    : ["dashboard", "progreso", "chatbot", "perfil"];

  const visibleRoutes = state.routes.filter((route) =>
    allowedRoutes.includes(route.name),
  );

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: bottomInset,
          height: (Platform.OS === "ios" ? 60 : 54) + bottomInset,
        },
      ]}
    >
      {visibleRoutes.map((route) => {
        const { options } = descriptors[route.key];
        const isFocused = state.routes[state.index]?.key === route.key;
        const iconName = getIconName(route.name, isFocused);
        const label =
          options.tabBarLabel !== undefined
            ? String(options.tabBarLabel)
            : getLabel(route.name);

        const onPress = () => {
          if (route.name === "gestion") {
            navigation.navigate(route.name);
            onOpenSubmenu("gestion");
            return;
          }

          if (route.name === "progreso") {
            navigation.navigate(route.name);
            onOpenSubmenu(
              esEntrenador ? "progreso_entrenador" : "progreso_atleta",
            );
            return;
          }

          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <AnimatedTabItem
            key={route.key}
            isFocused={isFocused}
            onPress={onPress}
            iconName={iconName}
            label={label}
            avatarUrl={route.name === "perfil" ? avatarUrl : null}
          />
        );
      })}
    </View>
  );
}

export default function PanelLayout() {
  const notify = useAlert();
  const router = useRouter();
  const [rolActivo, setRolActivo] = useState<string | null>(null);
  const [rolesDisponibles, setRolesDisponibles] = useState<string[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Estados de modales
  const [menuLateralVisible, setMenuLateralVisible] = useState(false);
  const [modalSubmenuVisible, setModalSubmenuVisible] = useState(false);
  const [modalLogoutVisible, setModalLogoutVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [tipoSubmenu, setTipoSubmenu] = useState<
    "gestion" | "progreso_entrenador" | "progreso_atleta" | null
  >(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const rol = await AsyncStorage.getItem("rol_activo");
        setRolActivo(rol ? rol.toLowerCase().trim() : "atleta");

        const fotoGuardada = await AsyncStorage.getItem("foto_perfil_url");
        if (fotoGuardada) {
          setAvatarUrl(fotoGuardada);
        }

        const rolesStorage =
          (await AsyncStorage.getItem("roles")) ||
          (await AsyncStorage.getItem("user_roles"));

        if (rolesStorage) {
          try {
            const parsed = JSON.parse(rolesStorage);
            if (Array.isArray(parsed)) {
              setRolesDisponibles(
                parsed.map((r: string) => r.toLowerCase().trim()),
              );
            }
          } catch {
            setRolesDisponibles(
              rolesStorage
                .split(",")
                .map((r: string) => r.toLowerCase().trim()),
            );
          }
        }

        // Carga en segundo plano de la foto desde el perfil
        PerfilService.getPerfil()
          .then(async (res) => {
            if (res?.data?.foto_perfil_url) {
              setAvatarUrl(res.data.foto_perfil_url);
              await AsyncStorage.setItem(
                "foto_perfil_url",
                res.data.foto_perfil_url,
              );
            }
          })
          .catch(() => {});
      } catch {
        setRolActivo("atleta");
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, []);

  const abrirSubmenu = (
    tipo: "gestion" | "progreso_entrenador" | "progreso_atleta",
  ) => {
    setTipoSubmenu(tipo);
    setModalSubmenuVisible(true);
  };

  const handleOpenLogout = () => {
    setMenuLateralVisible(false);
    setTimeout(() => {
      setModalLogoutVisible(true);
    }, 250);
  };

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true);
      await SecureStore.deleteItemAsync("userToken");
      await AsyncStorage.removeItem("userToken");
      await AsyncStorage.removeItem("rol_activo");
      await AsyncStorage.removeItem("foto_perfil_url");
      setModalLogoutVisible(false);
      router.replace("/(auth)/login");
    } catch {
      notify.error("Error", "No se pudo cerrar la sesión correctamente.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleCambiarRol = async () => {
    const nuevoRol = esEntrenador ? "atleta" : "entrenador";
    await AsyncStorage.setItem("rol_activo", nuevoRol);
    setRolActivo(nuevoRol);
    setMenuLateralVisible(false);

    notify.success(
      "Modo Actualizado",
      `Has cambiado al panel de ${nuevoRol === "entrenador" ? "Entrenador" : "Atleta"}.`,
    );

    router.replace("/(panel)/dashboard");
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  const esEntrenador = rolActivo === "entrenador";
  const tieneDobleRol =
    rolesDisponibles.includes("entrenador") &&
    rolesDisponibles.includes("atleta");

  return (
    <>
      <Tabs
        tabBar={(props) => (
          <CustomTabBar
            {...props}
            onOpenSubmenu={abrirSubmenu}
            rolActivo={rolActivo || "atleta"}
            avatarUrl={avatarUrl}
          />
        )}
        screenOptions={{
          header: ({ options, route }) => {
            const title =
              options.title !== undefined
                ? options.title
                : String(options.tabBarLabel || route.name);

            return (
              <CustomHeader
                title={title}
                onOpenSettings={() => setMenuLateralVisible(true)}
              />
            );
          },
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Inicio",
            tabBarLabel: "Inicio",
          }}
        />

        <Tabs.Screen
          name="gestion"
          options={{
            title: "Gestión Deportiva",
            tabBarLabel: "Gestión",
            href: esEntrenador ? "/(panel)/gestion" : null,
          }}
        />

        <Tabs.Screen
          name="progreso"
          options={{
            title: esEntrenador ? "Progreso y Estadísticas" : "Mi Progreso",
            tabBarLabel: "Progreso",
          }}
        />

        <Tabs.Screen
          name="chatbot"
          options={{
            title: "Asistente Deportivo",
            tabBarLabel: "ChatBot",
            href: !esEntrenador ? "/(panel)/chatbot" : null,
          }}
        />

        <Tabs.Screen
          name="perfil"
          options={{
            title: "Mi Perfil",
            tabBarLabel: "Perfil",
          }}
        />

        <Tabs.Screen
          name="ajustes"
          options={{
            title: "Ajustes",
            href: null,
          }}
        />

        <Tabs.Screen name="motivacion" options={{ href: null }} />
        <Tabs.Screen name="estadisticas" options={{ href: null }} />
        <Tabs.Screen name="evaluaciones" options={{ href: null }} />
        <Tabs.Screen name="atletas" options={{ href: null }} />
      </Tabs>

      {/* MODAL INFERIOR: SUBMENÚS FLOTANTES */}
      <Modal
        visible={modalSubmenuVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalSubmenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setModalSubmenuVisible(false)}
        >
          <View
            style={styles.bottomSheetContainer}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.sheetHandle} />

            {tipoSubmenu === "gestion" && (
              <>
                <Text style={styles.sheetTitle}>Módulo de Gestión</Text>
                <Text style={styles.sheetSubtitle}>
                  Selecciona la sección técnica a administrar:
                </Text>

                <View style={styles.submenuList}>
                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/gestion",
                        params: { seccion: "nutricion" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#f0fdf4" },
                      ]}
                    >
                      <Ionicons
                        name="restaurant-outline"
                        size={20}
                        color="#16a34a"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>
                      Planes Nutricionales
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/gestion",
                        params: { seccion: "fisicos" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#eff6ff" },
                      ]}
                    >
                      <Ionicons
                        name="barbell-outline"
                        size={20}
                        color="#0284c7"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Planes Físicos</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/gestion",
                        params: { seccion: "agenda" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#fef9c3" },
                      ]}
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={20}
                        color="#ca8a04"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Agenda</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/gestion",
                        params: { seccion: "atletas" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#faf5ff" },
                      ]}
                    >
                      <Ionicons
                        name="people-outline"
                        size={20}
                        color="#9333ea"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Lista de Atletas</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/gestion",
                        params: { seccion: "club" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#fef2f2" },
                      ]}
                    >
                      <Ionicons
                        name="shield-outline"
                        size={20}
                        color="#ef4444"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Club</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}

            {tipoSubmenu === "progreso_entrenador" && (
              <>
                <Text style={styles.sheetTitle}>Progreso y Rendimiento</Text>
                <Text style={styles.sheetSubtitle}>
                  Seguimiento de marcas institucionales y métricas:
                </Text>

                <View style={styles.submenuList}>
                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "personales" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#eff6ff" },
                      ]}
                    >
                      <Ionicons
                        name="medal-outline"
                        size={20}
                        color="#0284c7"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>
                      Logros Personales
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "atletas" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#fef9c3" },
                      ]}
                    >
                      <Ionicons
                        name="trophy-outline"
                        size={20}
                        color="#ca8a04"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>
                      Logros de Atletas
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "estadisticas" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#f0fdf4" },
                      ]}
                    >
                      <Ionicons
                        name="stats-chart-outline"
                        size={20}
                        color="#16a34a"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Estadísticas</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}

            {tipoSubmenu === "progreso_atleta" && (
              <>
                <Text style={styles.sheetTitle}>Mi Progreso Deportivo</Text>
                <Text style={styles.sheetSubtitle}>
                  Selecciona la categoría a visualizar:
                </Text>

                <View style={styles.submenuList}>
                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "fisico" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#eff6ff" },
                      ]}
                    >
                      <Ionicons
                        name="barbell-outline"
                        size={20}
                        color="#0284c7"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Plan Físico</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "nutricional" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#f0fdf4" },
                      ]}
                    >
                      <Ionicons
                        name="restaurant-outline"
                        size={20}
                        color="#16a34a"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Plan Nutricional</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "motivacion" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#faf5ff" },
                      ]}
                    >
                      <Ionicons
                        name="sparkles-outline"
                        size={20}
                        color="#9333ea"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Motivación</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.submenuItem}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "logros" },
                      });
                    }}
                  >
                    <View
                      style={[
                        styles.submenuIconCircle,
                        { backgroundColor: "#fef9c3" },
                      ]}
                    >
                      <Ionicons
                        name="trophy-outline"
                        size={20}
                        color="#ca8a04"
                      />
                    </View>
                    <Text style={styles.submenuItemText}>Logros</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* MENÚ LATERAL DERECHO (CONFIGURACIÓN) */}
      <Modal
        visible={menuLateralVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuLateralVisible(false)}
      >
        <View style={styles.drawerOverlay}>
          <TouchableOpacity
            style={styles.drawerBackdrop}
            activeOpacity={1}
            onPress={() => setMenuLateralVisible(false)}
          />

          <View style={styles.drawerContainer}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Menú</Text>
              <TouchableOpacity
                onPress={() => setMenuLateralVisible(false)}
                style={styles.drawerCloseBtn}
              >
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.drawerContent}>
              {tieneDobleRol && (
                <TouchableOpacity
                  style={[styles.drawerItem, styles.drawerItemSwitchRole]}
                  onPress={handleCambiarRol}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.drawerIconCircle,
                      {
                        backgroundColor: esEntrenador ? "#eff6ff" : "#f0fdf4",
                      },
                    ]}
                  >
                    <Ionicons
                      name="swap-horizontal-outline"
                      size={20}
                      color={esEntrenador ? "#0284c7" : "#16a34a"}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.drawerItemText}>
                      {esEntrenador ? "Modo Atleta" : "Modo Entrenador"}
                    </Text>
                    <Text style={styles.drawerItemSubtext}>
                      {esEntrenador
                        ? "Cambiar a interfaz de atleta"
                        : "Cambiar a interfaz técnica"}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}

              {/* BOTÓN AJUSTES (REDIRECCIÓN A AJUSTES) */}
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => {
                  setMenuLateralVisible(false);
                  router.push("/(panel)/ajustes");
                }}
              >
                <View
                  style={[
                    styles.drawerIconCircle,
                    { backgroundColor: "#e0f2fe" },
                  ]}
                >
                  <Ionicons
                    name="construct-outline"
                    size={20}
                    color="#0284c7"
                  />
                </View>
                <Text style={styles.drawerItemText}>Ajustes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => {
                  setMenuLateralVisible(false);
                  notify.info(
                    "IMDEBRUZ - Olympus 2026",
                    "Instituto Municipal de Deporte de Bruzual. Plataforma de alto rendimiento deportivo (v1.0.0).",
                  );
                }}
              >
                <View
                  style={[
                    styles.drawerIconCircle,
                    { backgroundColor: "#eff6ff" },
                  ]}
                >
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color="#0284c7"
                  />
                </View>
                <Text style={styles.drawerItemText}>Información</Text>
              </TouchableOpacity>

              <View style={styles.drawerDivider} />

              <TouchableOpacity
                style={[styles.drawerItem, styles.drawerItemLogout]}
                onPress={handleOpenLogout}
              >
                <View
                  style={[
                    styles.drawerIconCircle,
                    { backgroundColor: "#fef2f2" },
                  ]}
                >
                  <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                </View>
                <Text style={[styles.drawerItemText, { color: "#ef4444" }]}>
                  Cerrar Sesión
                </Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.drawerFooter}>
              <Text style={styles.drawerFooterText}>Olympus 2026</Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL PERSONALIZADO: CONFIRMACIÓN DE CERRAR SESIÓN */}
      <Modal
        visible={modalLogoutVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          if (!isLoggingOut) setModalLogoutVisible(false);
        }}
      >
        <View style={styles.logoutModalOverlay}>
          <TouchableOpacity
            style={styles.logoutModalBackdrop}
            activeOpacity={1}
            onPress={() => {
              if (!isLoggingOut) setModalLogoutVisible(false);
            }}
          />

          <View style={styles.logoutCard}>
            <View style={styles.logoutIconBadge}>
              <Ionicons name="log-out-outline" size={30} color="#ef4444" />
            </View>

            <Text style={styles.logoutTitle}>¿Cerrar Sesión?</Text>
            <Text style={styles.logoutMessage}>
              Estás a punto de salir de tu cuenta. Tendrás que ingresar tus
              credenciales nuevamente para volver al sistema.
            </Text>

            <View style={styles.logoutActionButtons}>
              <TouchableOpacity
                style={[
                  styles.logoutBtn,
                  styles.logoutCancelBtn,
                  isLoggingOut && { opacity: 0.6 },
                ]}
                activeOpacity={0.7}
                disabled={isLoggingOut}
                onPress={() => setModalLogoutVisible(false)}
              >
                <Text style={styles.logoutCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.logoutBtn,
                  styles.logoutConfirmBtn,
                  isLoggingOut && { opacity: 0.7 },
                ]}
                activeOpacity={0.8}
                disabled={isLoggingOut}
                onPress={handleConfirmLogout}
              >
                {isLoggingOut ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.logoutConfirmText}>Cerrar Sesión</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    backgroundColor: "transparent",
    zIndex: 10,
    position: "relative",
    shadowColor: "#0284c7",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  headerBody: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
  },
  headerContentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeftGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    paddingBottom: 4,
  },
  headerLogoContainer: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#f0f9ff",
    borderWidth: 1,
    borderColor: "#bae6fd",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 1,
  },
  headerLogo: {
    width: "100%",
    height: "100%",
  },
  headerTitleWrapper: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0f172a",
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    fontSize: 9.5,
    fontWeight: "700",
    color: "#0284c7",
    letterSpacing: 0.8,
  },
  headerGearBtn: {
    padding: 7,
    borderRadius: 8,
    backgroundColor: "#f0f9ff",
    borderWidth: 1,
    borderColor: "#bae6fd",
    marginLeft: 10,
    marginBottom: 6,
  },
  headerSlopeBorder: {
    position: "absolute",
    bottom: -1.5,
    left: 0,
    width: 0,
    height: 0,
    borderTopWidth: 28.5,
    borderTopColor: "#e2e8f0",
    borderRightColor: "transparent",
    zIndex: -1,
  },
  headerSlopeWedge: {
    width: 0,
    height: 0,
    borderTopWidth: 27,
    borderTopColor: "#ffffff",
    borderRightColor: "transparent",
  },
  tabBarContainer: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderBottomWidth: 0,
    shadowColor: "#0284c7",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 16,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    overflow: "visible",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    position: "relative",
  },
  bellContainer: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    width: 110,
    height: Platform.OS === "ios" ? 82 : 72,
  },
  leftSkirtBase: {
    width: 26,
    height: 26,
    backgroundColor: "#0284c7",
  },
  leftSkirtMask: {
    width: 26,
    height: 26,
    backgroundColor: "#ffffff",
    borderBottomRightRadius: 24,
  },
  centralDome: {
    width: 58,
    height: Platform.OS === "ios" ? 78 : 68,
    backgroundColor: "#0284c7",
    borderTopLeftRadius: 29,
    borderTopRightRadius: 29,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 8,
    shadowColor: "#0284c7",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  rightSkirtBase: {
    width: 26,
    height: 26,
    backgroundColor: "#0284c7",
  },
  rightSkirtMask: {
    width: 26,
    height: 26,
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 24,
  },
  inactiveWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  inactiveLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748b",
    marginTop: 3,
  },
  activeLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#ffffff",
    marginTop: 2,
  },
  tabAvatarFocused: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: "#ffffff",
  },
  tabAvatarInactive: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  bottomSheetContainer: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#cbd5e1",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0f172a",
  },
  sheetSubtitle: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 16,
    marginTop: 2,
  },
  submenuList: {
    gap: 8,
  },
  submenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  submenuIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  submenuItemText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
  },
  drawerOverlay: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  drawerBackdrop: {
    flex: 1,
  },
  drawerContainer: {
    width: SCREEN_WIDTH * 0.75,
    maxWidth: 300,
    backgroundColor: "#ffffff",
    height: "100%",
    paddingTop: Platform.OS === "ios" ? 50 : 30,
    paddingHorizontal: 18,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 16,
  },
  drawerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f172a",
  },
  drawerCloseBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
  },
  drawerContent: {
    flex: 1,
    paddingTop: 14,
  },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginBottom: 6,
  },
  drawerItemSwitchRole: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 10,
  },
  drawerItemLogout: {
    marginTop: 4,
  },
  drawerIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  drawerItemText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },
  drawerItemSubtext: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 1,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 10,
  },
  drawerFooter: {
    paddingVertical: 18,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    alignItems: "center",
  },
  drawerFooterText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94a3b8",
    letterSpacing: 1,
  },
  logoutModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  logoutModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  logoutCard: {
    width: "100%",
    maxWidth: 330,
    backgroundColor: "#ffffff",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 12,
  },
  logoutIconBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fee2e2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  logoutTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
    textAlign: "center",
  },
  logoutMessage: {
    fontSize: 13,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 20,
  },
  logoutActionButtons: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  logoutBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutCancelBtn: {
    backgroundColor: "#f1f5f9",
  },
  logoutCancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },
  logoutConfirmBtn: {
    backgroundColor: "#ef4444",
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  logoutConfirmText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
});
