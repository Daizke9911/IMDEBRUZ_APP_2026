import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { API_ENDPOINTS } from '../constants/api'; // Asegúrate de que la ruta apunte bien a tus constantes

// Frases de respaldo por si el servidor de Laravel está apagado
const frasesRespaldo = [
    { texto: "No puedes poner un límite a nada. Cuanto más sueñas, más lejos llegas.", autor: "Michael Phelps" },
    { texto: "La persistencia puede cambiar el fracaso en un logro extraordinario.", autor: "Matt Biondi" },
    { texto: "Odié cada minuto de entrenamiento, pero dije: 'No renuncies'.", autor: "Muhammad Ali" },
    { texto: "Si no tienes confianza, siempre encontrarás una forma de no ganar.", autor: "Carl Lewis" }
];

const FraseAtleta = () => {
    const [listaFrases, setListaFrases] = useState(frasesRespaldo);
    const [indice, setIndice] = useState(0);
    const [cargando, setCargando] = useState(true);

    // 1. PASO NUEVO: Buscar frases reales desde Laravel al cargar el componente
    useEffect(() => {
        const cargarFrasesDesdeBackend = async () => {
            try {
                // Modifica en Laravel tu endpoint si prefieres traer una lista, 
                // pero por ahora consultamos la frase aleatoria para verificar conexión
                const response = await fetch(API_ENDPOINTS.FRASE_ALEATORIA);
                if (response.ok) {
                    const data = await response.json();
                    // Si el backend responde bien, metemos esa frase como principal en un arreglo
                    setListaFrases([{ texto: data.frase, autor: data.autor }]);
                }
            } catch (error) {
                console.log("Usando frases locales de respaldo.");
            } finally {
                setCargando(false);
            }
        };

        cargarFrasesDesdeBackend();
    }, []);

    // 2. Tu efecto original de rotación cada 8 segundos (solo se activa si hay más de una frase)
    useEffect(() => {
        if (listaFrases.length <= 1) return;

        const intervalo = setInterval(() => {
            setIndice((prev) => (prev + 1) % listaFrases.length);
        }, 8000);
        return () => clearInterval(intervalo);
    }, [listaFrases]);

    if (cargando) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="small" color="#FFF" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.comilla}>"</Text>
            <Text style={styles.texto}>{listaFrases[indice]?.texto}</Text>
            <Text style={styles.autor}>— {listaFrases[indice]?.autor}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)', 
        padding: 15,
        borderRadius: 15,
        marginBottom: 15, 
        width: '100%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        minHeight: 100, // Le da una altura mínima estable mientras carga
    },
    comilla: { color: '#FFF', fontSize: 30, fontWeight: 'bold', marginBottom: -5 },
    texto: { color: '#FFF', fontSize: 15, fontStyle: 'italic', textAlign: 'center', lineHeight: 22 },
    autor: { color: '#ADD8E6', fontSize: 11, marginTop: 8, fontWeight: 'bold', textTransform: 'uppercase' }
});

export default FraseAtleta;