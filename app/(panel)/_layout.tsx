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
  Keyboard,
  useWindowDimensions,
} from "react-native";
import { Tabs, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { useAlert } from "@/context/AlertContext";
import { useTheme } from "@/context/ThemeContext";
import { PerfilService } from "@/services/perfil.service";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface CustomHeaderProps {
  title: string;
  onOpenSettings: () => void;
}

function CustomHeader({ title, onOpenSettings }: CustomHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const topInset = Math.max(insets.top, Platform.OS === "ios" ? 44 : 20);

  return (
    <View style={[styles.headerWrapper, { shadowColor: colors.primary }]}>
      <View
        style={[
          styles.headerBody,
          {
            paddingTop: topInset + 4,
            backgroundColor: colors.card,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          <View style={styles.headerLeftGroup}>
            <View
              style={[
                styles.headerLogoContainer,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                },
              ]}
            >
              <Image
                source={require("@/assets/images/olympus_logo_borde_blanco.png")}
                style={styles.headerLogo}
                resizeMode="contain"
              />
            </View>
            <View style={styles.headerTitleWrapper}>
              <Text
                style={[styles.headerTitle, { color: colors.text }]}
                numberOfLines={1}
              >
                {title}
              </Text>
              <Text style={[styles.headerSubtitle, { color: colors.primary }]}>
                IMDEBRUZ
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.headerGearBtn,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.border,
              },
            ]}
            onPress={onOpenSettings}
            activeOpacity={0.7}
          >
            <Ionicons
              name="settings-outline"
              size={21}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={[
          styles.headerSlopeBorder,
          {
            borderRightWidth: windowWidth,
            borderTopColor: colors.border,
          },
        ]}
      />

      <View
        style={[
          styles.headerSlopeWedge,
          {
            borderRightWidth: windowWidth,
            borderTopColor: colors.card,
          },
        ]}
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
  const { colors } = useTheme();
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
        <View
          style={[styles.leftSkirtBase, { backgroundColor: colors.primary }]}
        >
          <View
            style={[styles.leftSkirtMask, { backgroundColor: colors.card }]}
          />
        </View>

        <View
          style={[
            styles.centralDome,
            {
              backgroundColor: colors.primary,
              shadowColor: colors.primary,
            },
          ]}
        >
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

        <View
          style={[styles.rightSkirtBase, { backgroundColor: colors.primary }]}
        >
          <View
            style={[styles.rightSkirtMask, { backgroundColor: colors.card }]}
          />
        </View>
      </Animated.View>

      <Animated.View
        style={[styles.inactiveWrapper, { opacity: inactiveOpacity }]}
        pointerEvents="none"
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            style={[styles.tabAvatarInactive, { borderColor: colors.border }]}
          />
        ) : (
          <Ionicons name={iconName} size={22} color={colors.subtext} />
        )}
        <Text style={[styles.inactiveLabel, { color: colors.subtext }]}>
          {label}
        </Text>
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
  const { colors } = useTheme();
  const bottomInset = Math.max(insets.bottom, 8);
  const esEntrenador = rolActivo === "entrenador";

  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, () =>
      setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener(hideEvent, () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (keyboardVisible) {
    return null;
  }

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
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.primary,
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
            onOpenSubmenu("gestion");
            return;
          }

          if (route.name === "progreso") {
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
  const { colors } = useTheme();

  const [rolActivo, setRolActivo] = useState<string | null>(null);
  const [rolesDisponibles, setRolesDisponibles] = useState<string[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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

      if (Platform.OS !== "web") {
        await SecureStore.deleteItemAsync("userToken");
      } else {
        localStorage.removeItem("userToken");
      }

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
      `Has cambiado al panel de ${
        nuevoRol === "entrenador" ? "Entrenador" : "Atleta"
      }.`,
    );

    router.replace({
      pathname: "/(panel)/dashboard",
      params: { modo: nuevoRol, ts: Date.now() },
    });
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <StatusBar style="light" translucent backgroundColor="transparent" />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const esEntrenador = rolActivo === "entrenador";
  const tieneDobleRol =
    rolesDisponibles.includes("entrenador") &&
    rolesDisponibles.includes("atleta");

  return (
    <>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      <Tabs
        key={rolActivo ?? "default"}
        tabBar={(props) => (
          <CustomTabBar
            {...props}
            onOpenSubmenu={abrirSubmenu}
            rolActivo={rolActivo || "atleta"}
            avatarUrl={avatarUrl}
          />
        )}
        screenOptions={{
          sceneStyle: { backgroundColor: colors.background },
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

        {/* Pantallas sin pestaña inferior directa */}
        <Tabs.Screen
          name="apariencia"
          options={{
            title: "Apariencia",
            href: null,
          }}
        />

        <Tabs.Screen
          name="seguridad"
          options={{
            title: "Seguridad",
            href: null,
          }}
        />

        <Tabs.Screen name="estadisticas" options={{ href: null }} />

        <Tabs.Screen
          name="informacion"
          options={{
            title: "Información del Sistema",
            href: null,
          }}
        />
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
            style={[
              styles.bottomSheetContainer,
              { backgroundColor: colors.card },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View
              style={[styles.sheetHandle, { backgroundColor: colors.border }]}
            />

            {tipoSubmenu === "gestion" && (
              <>
                <Text style={[styles.sheetTitle, { color: colors.text }]}>
                  Módulo de Gestión
                </Text>
                <Text style={[styles.sheetSubtitle, { color: colors.subtext }]}>
                  Selecciona la sección técnica a administrar:
                </Text>

                <View style={styles.submenuList}>
                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Lista de Atletas
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Agenda
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Club
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Planes Nutricionales
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="barbell-outline"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Planes Físicos
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}

            {tipoSubmenu === "progreso_entrenador" && (
              <>
                <Text style={[styles.sheetTitle, { color: colors.text }]}>
                  Progreso y Rendimiento
                </Text>
                <Text style={[styles.sheetSubtitle, { color: colors.subtext }]}>
                  Seguimiento de marcas institucionales y métricas:
                </Text>

                <View style={styles.submenuList}>
                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="medal-outline"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Logros Personales
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Logros de Atletas
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "club" },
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
                        name="shield-outline"
                        size={20}
                        color="#2563eb"
                      />
                    </View>
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Logros del Club
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                        { backgroundColor: "#eff6ff" },
                      ]}
                    >
                      <Ionicons
                        name="podium-outline"
                        size={20}
                        color="#2563eb"
                      />
                    </View>
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Ranking Interno
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}

            {tipoSubmenu === "progreso_atleta" && (
              <>
                <Text style={[styles.sheetTitle, { color: colors.text }]}>
                  Mi Progreso Deportivo
                </Text>
                <Text style={[styles.sheetSubtitle, { color: colors.subtext }]}>
                  Selecciona la categoría a visualizar:
                </Text>

                <View style={styles.submenuList}>
                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="barbell-outline"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Plan Físico
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Plan Nutricional
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Motivación
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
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
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Logros
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submenuItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => {
                      setModalSubmenuVisible(false);
                      router.push({
                        pathname: "/(panel)/progreso",
                        params: { seccion: "ranking" },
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
                        name="podium-outline"
                        size={20}
                        color="#2563eb"
                      />
                    </View>
                    <Text
                      style={[styles.submenuItemText, { color: colors.text }]}
                    >
                      Ranking Deportivo
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* MENÚ LATERAL DERECHO */}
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

          <View
            style={[styles.drawerContainer, { backgroundColor: colors.card }]}
          >
            <View
              style={[
                styles.drawerHeader,
                { borderBottomColor: colors.border },
              ]}
            >
              <Text style={[styles.drawerTitle, { color: colors.text }]}>
                Menú
              </Text>
              <TouchableOpacity
                onPress={() => setMenuLateralVisible(false)}
                style={[
                  styles.drawerCloseBtn,
                  { backgroundColor: colors.inputBg },
                ]}
              >
                <Ionicons name="close" size={22} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.drawerContent}>
              {tieneDobleRol && (
                <TouchableOpacity
                  style={[
                    styles.drawerItem,
                    styles.drawerItemSwitchRole,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={handleCambiarRol}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.drawerIconCircle,
                      {
                        backgroundColor: esEntrenador
                          ? colors.primarySoft
                          : "#f0fdf4",
                      },
                    ]}
                  >
                    <Ionicons
                      name="swap-horizontal-outline"
                      size={20}
                      color={esEntrenador ? colors.primary : "#16a34a"}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.drawerItemText, { color: colors.text }]}
                    >
                      {esEntrenador ? "Modo Atleta" : "Modo Entrenador"}
                    </Text>
                    <Text
                      style={[
                        styles.drawerItemSubtext,
                        { color: colors.subtext },
                      ]}
                    >
                      {esEntrenador
                        ? "Cambiar a interfaz de atleta"
                        : "Cambiar a interfaz técnica"}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}

              {/* BOTÓN APARIENCIA */}
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => {
                  setMenuLateralVisible(false);
                  router.push("/(panel)/apariencia");
                }}
              >
                <View
                  style={[
                    styles.drawerIconCircle,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="color-palette-outline"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <Text style={[styles.drawerItemText, { color: colors.text }]}>
                  Apariencia
                </Text>
              </TouchableOpacity>

              {/* BOTÓN SEGURIDAD */}
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => {
                  setMenuLateralVisible(false);
                  router.push("/(panel)/seguridad");
                }}
              >
                <View
                  style={[
                    styles.drawerIconCircle,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <Text style={[styles.drawerItemText, { color: colors.text }]}>
                  Seguridad
                </Text>
              </TouchableOpacity>

              {/* BOTÓN INFORMACIÓN */}
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => {
                  setMenuLateralVisible(false);
                  router.push("/(panel)/informacion");
                }}
              >
                <View
                  style={[
                    styles.drawerIconCircle,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <Text style={[styles.drawerItemText, { color: colors.text }]}>
                  Información
                </Text>
              </TouchableOpacity>

              <View
                style={[
                  styles.drawerDivider,
                  { backgroundColor: colors.border },
                ]}
              />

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

            <View
              style={[styles.drawerFooter, { borderTopColor: colors.border }]}
            >
              <Text
                style={[styles.drawerFooterText, { color: colors.subtext }]}
              >
                Olympus 2026
              </Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL CONFIRMACIÓN CERRAR SESIÓN */}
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

          <View style={[styles.logoutCard, { backgroundColor: colors.card }]}>
            <View style={styles.logoutIconBadge}>
              <Ionicons name="log-out-outline" size={30} color="#ef4444" />
            </View>

            <Text style={[styles.logoutTitle, { color: colors.text }]}>
              ¿Cerrar Sesión?
            </Text>
            <Text style={[styles.logoutMessage, { color: colors.subtext }]}>
              Estás a punto de salir de tu cuenta. Tendrás que ingresar tus
              credenciales nuevamente para volver al sistema.
            </Text>

            <View style={styles.logoutActionButtons}>
              <TouchableOpacity
                style={[
                  styles.logoutBtn,
                  styles.logoutCancelBtn,
                  { backgroundColor: colors.inputBg },
                  isLoggingOut && { opacity: 0.6 },
                ]}
                activeOpacity={0.7}
                disabled={isLoggingOut}
                onPress={() => setModalLogoutVisible(false)}
              >
                <Text style={[styles.logoutCancelText, { color: colors.text }]}>
                  Cancelar
                </Text>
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
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  headerBody: {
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
    borderWidth: 1,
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
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    fontSize: 9.5,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  headerGearBtn: {
    padding: 7,
    borderRadius: 8,
    borderWidth: 1,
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
    borderRightColor: "transparent",
    zIndex: -1,
  },
  headerSlopeWedge: {
    width: 0,
    height: 0,
    borderTopWidth: 27,
    borderRightColor: "transparent",
  },
  tabBarContainer: {
    flexDirection: "row",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 4,
    borderWidth: 1,
    borderBottomWidth: 0,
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
  },
  leftSkirtMask: {
    width: 26,
    height: 26,
    borderBottomRightRadius: 24,
  },
  centralDome: {
    width: 58,
    height: Platform.OS === "ios" ? 78 : 68,
    borderTopLeftRadius: 29,
    borderTopRightRadius: 29,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 8,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  rightSkirtBase: {
    width: 26,
    height: 26,
  },
  rightSkirtMask: {
    width: 26,
    height: 26,
    borderBottomLeftRadius: 24,
  },
  inactiveWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  inactiveLabel: {
    fontSize: 10,
    fontWeight: "600",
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
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  bottomSheetContainer: {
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
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: "bold",
  },
  sheetSubtitle: {
    fontSize: 12,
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
    borderRadius: 12,
    borderWidth: 1,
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
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  drawerCloseBtn: {
    padding: 6,
    borderRadius: 8,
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
    borderWidth: 1,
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
  },
  drawerItemSubtext: {
    fontSize: 11,
    marginTop: 1,
  },
  drawerDivider: {
    height: 1,
    marginVertical: 10,
  },
  drawerFooter: {
    paddingVertical: 18,
    borderTopWidth: 1,
    alignItems: "center",
  },
  drawerFooterText: {
    fontSize: 11,
    fontWeight: "700",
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
    marginBottom: 8,
    textAlign: "center",
  },
  logoutMessage: {
    fontSize: 13,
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
  logoutCancelBtn: {},
  logoutCancelText: {
    fontSize: 14,
    fontWeight: "600",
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
