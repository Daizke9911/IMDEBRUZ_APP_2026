import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';

export default function PanelLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        screenOptions={{
          headerStyle: { backgroundColor: '#2563eb' }, // Color azul oscuro de tu app para la barra superior
          headerTintColor: '#fff', // Color del botón de las 3 rayitas (hamburguesa)
          drawerActiveTintColor: '#0284c7', // Color azul cuando seleccionas una opción
          drawerInactiveTintColor: '#334155', // Color gris para las opciones no seleccionadas
        }}
      >
        {/* Pantalla 1: Tu Dashboard */}
        <Drawer.Screen
          name="dashboard" // Nombre del archivo exacto (sin el .tsx)
          options={{
            drawerLabel: 'Menu Principal', // Lo que dice en el menú lateral
            title: 'Inicio', // Lo que dice en la barra superior
          }}
        />

        <Drawer.Screen
          name="motivacion" // Nombre del archivo exacto (sin el .tsx)
          options={{
            drawerLabel: 'Motivación', // Lo que dice en el menú lateral
            title: 'Motivacion', // Lo que dice en la barra superior
          }}
        />
        
        {/* Pantalla 2: Puedes crear un archivo perfil.tsx después */}
        <Drawer.Screen
          name="perfil"
          options={{
            drawerLabel: 'Mi Perfil',
            title: 'Configuración de Perfil',
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}