import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function DashboardScreen() {
  const router = useRouter();
  
  // Atrapamos los datos que nos envía el Login
  const { nombre, rol } = useLocalSearchParams();

  const cerrarSesion = () => {
    // Aquí luego borraremos el token, por ahora solo lo devolvemos al Login
    // Usamos replace en lugar de push para que el usuario no pueda volver al dashboard dándole "Atrás"
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Cabecera del Dashboard */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola, {nombre || 'Atleta'}</Text>
          <Text style={styles.roleBadge}>{rol ? rol.toUpperCase() : 'ATLETA'}</Text>
        </View>
        
        {/* Botón temporal de cerrar sesión */}
        <TouchableOpacity onPress={cerrarSesion} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Contenido Principal (Tarjetas de ejemplo) */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Tu Resumen</Text>
        
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Próximo Entrenamiento</Text>
          <Text style={styles.cardText}>No hay entrenamientos programados.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mi Perfil</Text>
          <Text style={styles.cardText}>Revisa tus estadísticas y datos médicos.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9', // Un gris muy claro (slate-100)
  },
  header: {
    backgroundColor: '#0f172a', // Azul oscuro del login
    padding: 24,
    paddingTop: 40, // Espacio extra para la barra de estado del celular
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  roleBadge: {
    color: '#38bdf8', // sky-400
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
    letterSpacing: 1,
  },
  logoutButton: {
    backgroundColor: '#ef4444', // rojo suave para salir
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  content: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 16,
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: '#64748b',
  }
});