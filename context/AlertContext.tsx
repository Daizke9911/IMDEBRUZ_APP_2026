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
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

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
          color: "#16a34a",
          bg: "#f0fdf4",
          border: "#bbf7d0",
        };
      case "error":
        return {
          icon: "alert-circle" as const,
          color: "#dc2626",
          bg: "#fef2f2",
          border: "#fecaca",
        };
      case "warning":
        return {
          icon: "warning" as const,
          color: "#d97706",
          bg: "#fffbeb",
          border: "#fef3c7",
        };
      case "info":
        return {
          icon: "information-circle" as const,
          color: "#0284c7",
          bg: "#f0f9ff",
          border: "#bae6fd",
        };
    }
  };

  return (
    <AlertContext.Provider
      value={{ showToast, showConfirm, success, error, warning, info }}
    >
      {children}

      {/* TOAST FLOTANTE SUPERIOR */}
      {toast && (
        <Animated.View
          style={[
            styles.toastContainer,
            {
              top: Math.max(insets.top, 14),
              transform: [{ translateY: toastY }],
              opacity: toastOpacity,
              backgroundColor: getToastTheme(toast.type).bg,
              borderColor: getToastTheme(toast.type).border,
            },
          ]}
        >
          <View style={styles.toastContentRow}>
            <View
              style={[
                styles.toastIconBg,
                { backgroundColor: getToastTheme(toast.type).border },
              ]}
            >
              <Ionicons
                name={getToastTheme(toast.type).icon}
                size={22}
                color={getToastTheme(toast.type).color}
              />
            </View>

            <View style={styles.toastTextWrapper}>
              <Text
                style={[
                  styles.toastTitle,
                  { color: getToastTheme(toast.type).color },
                ]}
              >
                {toast.title}
              </Text>
              {toast.message ? (
                <Text style={styles.toastMessage}>{toast.message}</Text>
              ) : null}
            </View>

            <TouchableOpacity
              onPress={ocultarToast}
              style={styles.toastCloseBtn}
            >
              <Ionicons name="close" size={18} color="#94a3b8" />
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
          <View style={styles.confirmCard}>
            <View
              style={[
                styles.confirmIconCircle,
                confirmModal?.isDestructive
                  ? { backgroundColor: "#fef2f2" }
                  : { backgroundColor: "#f0f9ff" },
              ]}
            >
              <Ionicons
                name={
                  confirmModal?.isDestructive
                    ? "trash-outline"
                    : "help-circle-outline"
                }
                size={30}
                color={confirmModal?.isDestructive ? "#dc2626" : "#0284c7"}
              />
            </View>

            <Text style={styles.confirmTitle}>{confirmModal?.title}</Text>
            <Text style={styles.confirmMessage}>{confirmModal?.message}</Text>

            <View style={styles.confirmActionsRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                activeOpacity={0.7}
                onPress={() => {
                  if (confirmModal?.onCancel) confirmModal.onCancel();
                  cerrarConfirm();
                }}
              >
                <Text style={styles.cancelButtonText}>
                  {confirmModal?.cancelText || "Cancelar"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  confirmModal?.isDestructive && { backgroundColor: "#dc2626" },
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
    shadowOpacity: 0.1,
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
    color: "#475569",
    marginTop: 2,
    lineHeight: 16,
  },
  toastCloseBtn: {
    padding: 4,
    marginLeft: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  confirmCard: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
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
    color: "#0f172a",
    textAlign: "center",
  },
  confirmMessage: {
    fontSize: 13,
    color: "#64748b",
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
    backgroundColor: "#f1f5f9",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#0284c7",
    alignItems: "center",
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ffffff",
  },
});
