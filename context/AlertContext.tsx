import React, {
  createContext,
  useContext,
  useState,
  useRef,
  ReactNode,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastConfig {
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ConfirmConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
}

interface AlertContextData {
  showToast: (config: ToastConfig) => void;
  showConfirm: (config: ConfirmConfig) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const AlertContext = createContext<AlertContextData>({} as AlertContextData);

export function AlertProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  // Estados del Toast flotante
  const [toast, setToast] = useState<ToastConfig | null>(null);
  const toastY = useRef(new Animated.Value(-120)).current;
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Estados del Modal Confirm
  const [confirmModal, setConfirmModal] = useState<ConfirmConfig | null>(null);

  // Métodos Toast
  const showToast = ({
    type,
    title,
    message,
    duration = 3200,
  }: ToastConfig) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setToast({ type, title, message, duration });

    Animated.parallel([
      Animated.spring(toastY, {
        toValue: 0,
        friction: 8,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    timeoutRef.current = setTimeout(() => {
      ocultarToast();
    }, duration);
  };

  const ocultarToast = () => {
    Animated.parallel([
      Animated.timing(toastY, {
        toValue: -120,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setToast(null);
    });
  };

  // Helpers rápidos
  const success = (title: string, message?: string) =>
    showToast({ type: "success", title, message });
  const error = (title: string, message?: string) =>
    showToast({ type: "error", title, message });
  const warning = (title: string, message?: string) =>
    showToast({ type: "warning", title, message });
  const info = (title: string, message?: string) =>
    showToast({ type: "info", title, message });

  // Métodos Modal Confirm
  const showConfirm = (config: ConfirmConfig) => {
    setConfirmModal(config);
  };

  const cerrarConfirm = () => {
    setConfirmModal(null);
  };

  const getToastTheme = (type: ToastType) => {
    switch (type) {
      case "success":
        return {
          icon: "checkmark-circle" as const,
          color: isDark ? "#4ade80" : "#16a34a",
          bg: isDark ? "#052e16" : "#f0fdf4",
          border: isDark ? "#166534" : "#bbf7d0",
        };
      case "error":
        return {
          icon: "alert-circle" as const,
          color: isDark ? "#f87171" : "#dc2626",
          bg: isDark ? "#450a0a" : "#fef2f2",
          border: isDark ? "#991b1b" : "#fecaca",
        };
      case "warning":
        return {
          icon: "warning" as const,
          color: isDark ? "#fbbf24" : "#d97706",
          bg: isDark ? "#451a03" : "#fffbeb",
          border: isDark ? "#92400e" : "#fef3c7",
        };
      case "info":
        return {
          icon: "information-circle" as const,
          color: colors.primary,
          bg: isDark ? colors.card : colors.primarySoft,
          border: isDark ? colors.primary : colors.border,
        };
    }
  };

  const toastStyle = toast ? getToastTheme(toast.type) : null;

  return (
    <AlertContext.Provider
      value={{ showToast, showConfirm, success, error, warning, info }}
    >
      {children}

      {/* TOAST FLOTANTE SUPERIOR */}
      {toast && toastStyle && (
        <Animated.View
          style={[
            styles.toastContainer,
            {
              top: Math.max(insets.top, 14),
              transform: [{ translateY: toastY }],
              opacity: toastOpacity,
              backgroundColor: toastStyle.bg,
              borderColor: toastStyle.border,
            },
          ]}
        >
          <View style={styles.toastContentRow}>
            <View
              style={[
                styles.toastIconBg,
                { backgroundColor: toastStyle.border },
              ]}
            >
              <Ionicons
                name={toastStyle.icon}
                size={22}
                color={toastStyle.color}
              />
            </View>

            <View style={styles.toastTextWrapper}>
              <Text style={[styles.toastTitle, { color: toastStyle.color }]}>
                {toast.title}
              </Text>
              {toast.message ? (
                <Text style={[styles.toastMessage, { color: colors.text }]}>
                  {toast.message}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              onPress={ocultarToast}
              style={styles.toastCloseBtn}
            >
              <Ionicons name="close" size={18} color={colors.subtext} />
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {/* MODAL DE CONFIRMACIÓN */}
      <Modal
        visible={Boolean(confirmModal)}
        transparent={true}
        animationType="fade"
        onRequestClose={cerrarConfirm}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.confirmCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.confirmIconCircle,
                confirmModal?.isDestructive
                  ? {
                      backgroundColor: isDark ? "#450a0a" : "#fef2f2",
                    }
                  : { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name={
                  confirmModal?.isDestructive
                    ? "trash-outline"
                    : "help-circle-outline"
                }
                size={30}
                color={
                  confirmModal?.isDestructive ? colors.danger : colors.primary
                }
              />
            </View>

            <Text style={[styles.confirmTitle, { color: colors.text }]}>
              {confirmModal?.title}
            </Text>
            <Text style={[styles.confirmMessage, { color: colors.subtext }]}>
              {confirmModal?.message}
            </Text>

            <View style={styles.confirmActionsRow}>
              <TouchableOpacity
                style={[
                  styles.cancelButton,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => {
                  if (confirmModal?.onCancel) confirmModal.onCancel();
                  cerrarConfirm();
                }}
              >
                <Text style={[styles.cancelButtonText, { color: colors.text }]}>
                  {confirmModal?.cancelText || "Cancelar"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  {
                    backgroundColor: confirmModal?.isDestructive
                      ? colors.danger
                      : colors.primary,
                    shadowColor: confirmModal?.isDestructive
                      ? colors.danger
                      : colors.primary,
                  },
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  confirmModal?.onConfirm();
                  cerrarConfirm();
                }}
              >
                <Text style={styles.confirmButtonText}>
                  {confirmModal?.confirmText || "Aceptar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </AlertContext.Provider>
  );
}

export const useAlert = () => useContext(AlertContext);

const styles = StyleSheet.create({
  toastContainer: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 9999,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  toastContentRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  toastIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  toastTextWrapper: {
    flex: 1,
  },
  toastTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  toastMessage: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
    opacity: 0.9,
  },
  toastCloseBtn: {
    padding: 4,
    marginLeft: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  confirmCard: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  confirmIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  confirmMessage: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 18,
  },
  confirmActionsRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ffffff",
  },
});
