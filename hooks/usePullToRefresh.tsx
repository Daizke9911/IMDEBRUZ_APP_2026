import React, { useState, useCallback, ReactElement } from "react";
import { RefreshControl, RefreshControlProps } from "react-native";
import { useTheme } from "@/context/ThemeContext";

interface UsePullToRefreshReturn {
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  refreshControl: ReactElement;
  refreshControlProps: RefreshControlProps;
}

export function usePullToRefresh(
  onRefreshAction: () => Promise<any> | void
): UsePullToRefreshReturn {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await onRefreshAction();
    } catch (error) {
      console.error("Error al refrescar la vista:", error);
    } finally {
      setRefreshing(false);
    }
  }, [onRefreshAction]);

  const refreshControlProps: RefreshControlProps = {
    refreshing,
    onRefresh,
    colors: [colors.primary], // Android: color del spinner
    tintColor: colors.primary, // iOS: color del spinner
  };

  const refreshControl: ReactElement = (
    <RefreshControl {...refreshControlProps} />
  );

  return {
    refreshing,
    onRefresh,
    refreshControl,
    refreshControlProps,
  };
}