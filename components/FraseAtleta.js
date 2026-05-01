import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const frases = [
    { texto: "No puedes poner un límite a nada. Cuanto más sueñas, más lejos llegas.", autor: "Michael Phelps" },
    { texto: "La persistencia puede cambiar el fracaso en un logro extraordinario.", autor: "Matt Biondi" },
    { texto: "Odié cada minuto de entrenamiento, pero dije: 'No renuncies'.", autor: "Muhammad Ali" },
    { texto: "Si no tienes confianza, siempre encontrarás una forma de no ganar.", autor: "Carl Lewis" }
];

const FraseAtleta = () => {
    const [indice, setIndice] = useState(0);

    // Este efecto hace que la frase cambie cada 8 segundos
    useEffect(() => {
        const intervalo = setInterval(() => {
            setIndice((prev) => (prev + 1) % frases.length);
        }, 8000);
        return () => clearInterval(intervalo);
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.comilla}>"</Text>
            <Text style={styles.texto}>{frases[indice].texto}</Text>
            <Text style={styles.autor}>— {frases[indice].autor}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)', // Un blanco transparente para que combine con el fondo azul
        padding: 15,
        borderRadius: 15,
        marginBottom: 15, // Espacio antes de la tarjeta blanca
        width: '100%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    comilla: { color: '#FFF', fontSize: 30, fontWeight: 'bold', marginBottom: -5 },
    texto: { color: '#FFF', fontSize: 15, fontStyle: 'italic', textAlign: 'center', lineHeight: 22 },
    autor: { color: '#ADD8E6', fontSize: 11, marginTop: 8, fontWeight: 'bold', textTransform: 'uppercase' }
});

// ¡ESTA LÍNEA ES LA MÁS IMPORTANTE!
export default FraseAtleta;