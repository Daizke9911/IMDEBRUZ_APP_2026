import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import {
  AtletaApiService,
  AtletaItem,
  AtletaPayload,
  FamiliarFormItem,
  CatalogosAtletaData,
} from "@/services/atleta.service";

interface Props {
  visible: boolean;
  atletaAEditar: AtletaItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

const PARENTESCOS = [
  "Madre",
  "Padre",
  "Representante Legal",
  "Abuela",
  "Abuelo",
  "Tía",
  "Tío",
  "Hermano/a",
  "Tutor",
];

export default function AtletaFormModal({
  visible,
  atletaAEditar,
  onClose,
  onSuccess,
}: Props) {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [step, setStep] = useState<number>(1);
  const [guardando, setGuardando] = useState(false);
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [catalogos, setCatalogos] = useState<CatalogosAtletaData | null>(null);

  // Pickers modales
  const [modalComunidadVisible, setModalComunidadVisible] = useState(false);
  const [filtroComunidad, setFiltroComunidad] = useState("");

  // PASO 1: DATOS PERSONALES
  const [nacionalidadId, setNacionalidadId] = useState<number>(1);
  const [cedula, setCedula] = useState("");
  const [sinCedula, setSinCedula] = useState(false);
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [generoId, setGeneroId] = useState<number>(1);
  const [prefijoId, setPrefijoId] = useState<number>(1);
  const [telefonoNumero, setTelefonoNumero] = useState("");
  const [correo, setCorreo] = useState("");
  const [comunidadId, setComunidadId] = useState<number | null>(null);
  const [direccion, setDireccion] = useState("");

  // PASO 2: DEPORTIVOS
  const [disciplinasSeleccionadas, setDisciplinasSeleccionadas] = useState<
    number[]
  >([]);
  const [disciplinaPickerVisible, setDisciplinaPickerVisible] = useState(false);
  const [observaciones, setObservaciones] = useState("");

  // PASO 3: MORFOLOGÍA Y SALUD
  const [tipoSangre, setTipoSangre] = useState("O+");
  const [lateralidad, setLateralidad] = useState("Diestro");
  const [tallaZapato, setTallaZapato] = useState("");
  const [tallaFranela, setTallaFranela] = useState("");
  const [tallaShort, setTallaShort] = useState("");
  const [tallaMono, setTallaMono] = useState("");
  const [tallaChaqueta, setTallaChaqueta] = useState("");
  const [alergico, setAlergico] = useState(false);
  const [alergiaTexto, setAlergiaTexto] = useState("");

  // PASO 4: FAMILIARES
  const [familiares, setFamiliares] = useState<FamiliarFormItem[]>([]);

  useEffect(() => {
    if (visible) {
      cargarCatalogosYDatos();
    } else {
      setCargandoCatalogos(true);
      setStep(1);
    }
  }, [visible, atletaAEditar]);

  const cargarCatalogosYDatos = async () => {
    try {
      setCargandoCatalogos(true);
      const cat = await AtletaApiService.obtenerCatalogos();
      setCatalogos(cat);

      if (atletaAEditar) {
        setNacionalidadId(
          atletaAEditar.nacionalidad?.id ??
            atletaAEditar.nacionalidad_id ??
            cat?.nacionalidades?.[0]?.id ??
            1,
        );
        setCedula(atletaAEditar.cedula ? String(atletaAEditar.cedula) : "");
        setSinCedula(!atletaAEditar.cedula);
        setNombre(atletaAEditar.nombre || "");
        setApellido(atletaAEditar.apellido || "");

        const rawFecha = String(atletaAEditar.fecha_nacimiento || "");
        setFechaNacimiento(rawFecha ? rawFecha.split("T")[0] : "");

        setGeneroId(
          atletaAEditar.genero?.id ??
            atletaAEditar.genero_id ??
            cat?.generos?.[0]?.id ??
            1,
        );
        setComunidadId(
          atletaAEditar.comunidad?.id ??
            atletaAEditar.comunidad_id ??
            cat?.comunidades?.[0]?.id ??
            null,
        );
        setCorreo(atletaAEditar.correo || "");
        setDireccion(atletaAEditar.direccion || "");

        // Prefijo y teléfono
        const telRaw = String(atletaAEditar.telefono_movil || "");
        const telDigitos = telRaw.replace(/[^0-9]/g, "");
        if (telDigitos.length >= 10 && cat?.prefijos) {
          const cod = telDigitos.slice(0, 4);
          const num = telDigitos.slice(4);
          const pref = cat.prefijos.find((p) => p.codigo_operadora === cod);
          setPrefijoId(pref ? pref.id : cat?.prefijos?.[0]?.id || 1);
          setTelefonoNumero(num);
        } else {
          setPrefijoId(cat?.prefijos?.[0]?.id || 1);
          setTelefonoNumero(telDigitos);
        }

        // Disciplinas seguras
        const discIds = (atletaAEditar.atleta?.disciplinas || []).map(
          (d) => d.id,
        );
        setDisciplinasSeleccionadas(
          discIds.length > 0
            ? discIds
            : cat?.disciplinas?.[0]
              ? [cat.disciplinas[0].id]
              : [],
        );
        setObservaciones(atletaAEditar.atleta?.observaciones || "");

        // Morfología
        const morfo = atletaAEditar.atleta?.morfologico;
        if (morfo) {
          setTipoSangre(morfo.tipo_sangre || "O+");
          setLateralidad(morfo.lateralidad || "Diestro");
          setTallaZapato(morfo.talla_zapato || "");
          setTallaFranela(morfo.talla_franela || "");
          setTallaShort(morfo.talla_short || "");
          setTallaMono(morfo.talla_mono || "");
          setTallaChaqueta(morfo.talla_chaqueta || "");
          setAlergico(Boolean(morfo.alergico_medicamentos));
          setAlergiaTexto(morfo.especificacion_alergia || "");
        }

        // Familiares seguros con sus teléfonos correspondientes
        const reps = atletaAEditar.atleta?.representantes || [];
        if (reps.length > 0) {
          setFamiliares(
            reps.map((r) => {
              const telRep = r.persona?.telefono;
              const primerTel = Array.isArray(telRep) ? telRep[0] : telRep;
              return {
                nacionalidad_id:
                  r.persona?.nacionalidad_id ??
                  cat?.nacionalidades?.[0]?.id ??
                  1,
                cedula: r.persona?.cedula ? String(r.persona.cedula) : "",
                nombre: r.persona?.nombre || "",
                apellido: r.persona?.apellido || "",
                parentesco: r.pivot?.parentesco || "Madre",
                prefijo_id:
                  primerTel?.prefijo_id ?? cat?.prefijos?.[0]?.id ?? 1,
                telefono: primerTel?.numero ? String(primerTel.numero) : "",
                profesion_oficio: r.profesion_oficio || "",
                es_representante_legal: Boolean(
                  r.pivot?.es_representante_legal,
                ),
              };
            }),
          );
        } else {
          setFamiliares([crearFamiliarVacio(cat)]);
        }
      } else {
        // Nuevo Atleta
        setNacionalidadId(cat?.nacionalidades?.[0]?.id || 1);
        setCedula("");
        setSinCedula(false);
        setNombre("");
        setApellido("");
        setFechaNacimiento("");
        setGeneroId(cat?.generos?.[0]?.id || 1);
        setPrefijoId(cat?.prefijos?.[0]?.id || 1);
        setTelefonoNumero("");
        setCorreo("");
        setComunidadId(cat?.comunidades?.[0]?.id || null);
        setDireccion("");
        setDisciplinasSeleccionadas(
          cat?.disciplinas?.[0] ? [cat.disciplinas[0].id] : [],
        );
        setObservaciones("");
        setTipoSangre("O+");
        setLateralidad("Diestro");
        setTallaZapato("");
        setTallaFranela("");
        setTallaShort("");
        setTallaMono("");
        setTallaChaqueta("");
        setAlergico(false);
        setAlergiaTexto("");
        setFamiliares([crearFamiliarVacio(cat)]);
      }
    } catch (e: any) {
      console.error("Error al cargar catalogos:", e);
      notify.error(
        "Error",
        "No se pudieron obtener los catálogos del sistema.",
      );
    } finally {
      setCargandoCatalogos(false);
    }
  };

  const crearFamiliarVacio = (
    cat?: CatalogosAtletaData | null,
  ): FamiliarFormItem => ({
    nacionalidad_id: cat?.nacionalidades?.[0]?.id || 1,
    cedula: "",
    nombre: "",
    apellido: "",
    parentesco: "Madre",
    prefijo_id: cat?.prefijos?.[0]?.id || 1,
    telefono: "",
    profesion_oficio: "",
    es_representante_legal: true,
  });

  const agregarFamiliar = () => {
    setFamiliares([
      ...familiares,
      { ...crearFamiliarVacio(catalogos), es_representante_legal: false },
    ]);
  };

  const eliminarFamiliar = (index: number) => {
    if (familiares.length === 1) {
      setFamiliares([crearFamiliarVacio(catalogos)]);
      return;
    }
    setFamiliares(familiares.filter((_, i) => i !== index));
  };

  const actualizarFamiliar = (
    index: number,
    campo: keyof FamiliarFormItem,
    valor: any,
  ) => {
    setFamiliares((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [campo]: valor };
      return copy;
    });
  };

  const alternarDisciplina = (id: number) => {
    if (disciplinasSeleccionadas.includes(id)) {
      if (disciplinasSeleccionadas.length === 1) {
        notify.warning(
          "Disciplina Requerida",
          "El atleta debe tener al menos una disciplina asignada.",
        );
        return;
      }
      setDisciplinasSeleccionadas(
        disciplinasSeleccionadas.filter((d) => d !== id),
      );
    } else {
      setDisciplinasSeleccionadas([...disciplinasSeleccionadas, id]);
    }
  };

  const validarPaso = () => {
    if (step === 1) {
      if (!sinCedula && (!cedula.trim() || cedula.length < 6)) {
        notify.warning(
          "Cédula Inválida",
          "Indica una cédula válida de 6 a 11 dígitos o activa 'Menor sin cédula'.",
        );
        return false;
      }
      if (!nombre.trim() || !apellido.trim()) {
        notify.warning(
          "Campos Requeridos",
          "Nombres y apellidos son obligatorios.",
        );
        return false;
      }
      if (!fechaNacimiento.trim() || fechaNacimiento.length < 10) {
        notify.warning(
          "Fecha Inválida",
          "Indica la fecha de nacimiento en formato AAAA-MM-DD.",
        );
        return false;
      }
    }

    if (step === 2) {
      if (disciplinasSeleccionadas.length === 0) {
        notify.warning(
          "Disciplinas",
          "Debes seleccionar al menos una disciplina.",
        );
        return false;
      }
    }

    return true;
  };

  const handleSiguiente = () => {
    if (!validarPaso()) return;
    if (step < 4) setStep(step + 1);
  };

  const handleGuardar = async () => {
    if (!validarPaso()) return;

    try {
      setGuardando(true);

      const telLimpio = telefonoNumero.replace(/[^0-9]/g, "");

      const payload: AtletaPayload = {
        nacionalidad_id: nacionalidadId,
        cedula: sinCedula ? null : cedula.trim() || null,
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        fecha_nacimiento: fechaNacimiento.trim(),
        genero_id: generoId || null,
        prefijo_id: telLimpio ? prefijoId : null,
        telefono: telLimpio || null,
        correo: correo.trim() || null,
        comunidad_id: comunidadId || null,
        direccion: direccion.trim() || null,
        disciplinas_atleta: disciplinasSeleccionadas,
        observaciones: observaciones.trim() || null,
        tipo_sangre: tipoSangre || null,
        lateralidad: lateralidad || null,
        talla_zapato: tallaZapato.trim() || null,
        talla_franela: tallaFranela.trim() || null,
        talla_short: tallaShort.trim() || null,
        talla_mono: tallaMono.trim() || null,
        talla_chaqueta: tallaChaqueta.trim() || null,
        alergico_medicamentos: alergico,
        especificacion_alergia: alergico ? alergiaTexto.trim() : null,
      };

      const repsValidos = familiares
        .filter((f) => f.nombre.trim() !== "")
        .map((f) => {
          const fTelLimpio = f.telefono.replace(/[^0-9]/g, "");
          return {
            nacionalidad_id: f.nacionalidad_id,
            cedula: f.cedula.trim() || null,
            nombre: f.nombre.trim(),
            apellido: f.apellido.trim() || f.nombre.trim(),
            parentesco: f.parentesco,
            prefijo_id: fTelLimpio ? f.prefijo_id : null,
            telefono: fTelLimpio || null,
            profesion_oficio: f.profesion_oficio?.trim() || null,
            es_representante_legal: Boolean(f.es_representante_legal),
          };
        });

      if (repsValidos.length > 0) {
        payload.representantes_atleta = repsValidos;
      }

      if (atletaAEditar) {
        await AtletaApiService.actualizar(atletaAEditar.id, payload);
        notify.success("¡Actualizado!", "Expediente de atleta actualizado.");
      } else {
        await AtletaApiService.crear(payload);
        notify.success("¡Registrado!", "Atleta registrado exitosamente.");
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        "No se pudo guardar el expediente del atleta.";
      notify.error("Error al guardar", msg);
    } finally {
      setGuardando(false);
    }
  };

  const comunidadesFiltradas = (catalogos?.comunidades || []).filter((c) =>
    String(c?.comunidad || "")
      .toLowerCase()
      .includes(String(filtroComunidad || "").toLowerCase()),
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {/* CABECERA */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>
                {atletaAEditar ? "Editar Expediente" : "Nuevo Atleta"}
              </Text>
              <Text style={[styles.subtitle, { color: colors.subtext }]}>
                Paso {step} de 4 •{" "}
                {step === 1
                  ? "Personales"
                  : step === 2
                    ? "Deportivos"
                    : step === 3
                      ? "Morfología y Salud"
                      : "Familiares"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={guardando}
              style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}
            >
              <Ionicons name="close" size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          {cargandoCatalogos ? (
            <View style={styles.centerLoading}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.subtext }]}>
                Cargando opciones del sistema...
              </Text>
            </View>
          ) : (
            <>
              {/* BARRA DE PROGRESO */}
              <View style={styles.stepperRow}>
                {[1, 2, 3, 4].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.stepDot,
                      {
                        backgroundColor:
                          step >= i ? colors.primary : colors.border,
                      },
                    ]}
                  />
                ))}
              </View>

              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                {/* ================= PASO 1: PERSONALES ================= */}
                {step === 1 && (
                  <View style={styles.stepBox}>
                    {/* NACIONALIDAD Y CÉDULA */}
                    <View style={styles.inputGroup}>
                      <View style={styles.rowBetween}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Documento de Identidad *
                        </Text>
                        <TouchableOpacity
                          onPress={() => setSinCedula(!sinCedula)}
                          style={styles.sinCedulaToggle}
                        >
                          <Ionicons
                            name={sinCedula ? "checkbox" : "square-outline"}
                            size={16}
                            color={sinCedula ? colors.primary : colors.subtext}
                          />
                          <Text
                            style={[
                              styles.sinCedulaText,
                              {
                                color: sinCedula
                                  ? colors.primary
                                  : colors.subtext,
                              },
                            ]}
                          >
                            Menor sin cédula
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {!sinCedula ? (
                        <View style={styles.cedulaComposite}>
                          <View
                            style={[
                              styles.nacionalidadPills,
                              {
                                backgroundColor: colors.inputBg,
                                borderColor: colors.border,
                              },
                            ]}
                          >
                            {(catalogos?.nacionalidades || []).map((nac) => {
                              const letra = nac.descripcion
                                ? nac.descripcion.charAt(0).toUpperCase()
                                : nac.nombre_nacionalidad
                                    .charAt(0)
                                    .toUpperCase();
                              return (
                                <TouchableOpacity
                                  key={nac.id}
                                  style={[
                                    styles.nacBtn,
                                    nacionalidadId === nac.id && {
                                      backgroundColor: colors.primary,
                                    },
                                  ]}
                                  onPress={() => setNacionalidadId(nac.id)}
                                >
                                  <Text
                                    style={[
                                      styles.nacBtnText,
                                      {
                                        color:
                                          nacionalidadId === nac.id
                                            ? "#ffffff"
                                            : colors.text,
                                      },
                                    ]}
                                  >
                                    {letra}
                                  </Text>
                                </TouchableOpacity>
                              );
                            })}
                          </View>

                          <TextInput
                            style={[
                              styles.input,
                              {
                                flex: 1,
                                backgroundColor: colors.inputBg,
                                borderColor: colors.border,
                                color: colors.text,
                              },
                            ]}
                            placeholder="Ej. 30123456"
                            placeholderTextColor={colors.subtext}
                            keyboardType="numeric"
                            maxLength={11}
                            value={cedula}
                            onChangeText={setCedula}
                          />
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.infoBanner,
                            { backgroundColor: colors.primarySoft },
                          ]}
                        >
                          <Ionicons
                            name="information-circle"
                            size={16}
                            color={colors.primary}
                          />
                          <Text
                            style={[
                              styles.infoBannerText,
                              { color: colors.primary },
                            ]}
                          >
                            Registro sin documento. Se asociará legalmente a la
                            cédula del representante.
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* NOMBRES Y APELLIDOS */}
                    <View style={styles.row2}>
                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Nombres *
                        </Text>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          placeholder="Ej. Carlos Daniel"
                          placeholderTextColor={colors.subtext}
                          value={nombre}
                          onChangeText={setNombre}
                        />
                      </View>

                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Apellidos *
                        </Text>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          placeholder="Ej. Mendoza Rivas"
                          placeholderTextColor={colors.subtext}
                          value={apellido}
                          onChangeText={setApellido}
                        />
                      </View>
                    </View>

                    {/* FECHA NACIMIENTO Y GÉNERO */}
                    <View style={styles.row2}>
                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Nacimiento * (AAAA-MM-DD)
                        </Text>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          placeholder="2010-06-25"
                          placeholderTextColor={colors.subtext}
                          value={fechaNacimiento}
                          onChangeText={setFechaNacimiento}
                        />
                      </View>

                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Género
                        </Text>
                        <View
                          style={[
                            styles.segmentedRow,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          {(catalogos?.generos || []).map((gen) => (
                            <TouchableOpacity
                              key={gen.id}
                              style={[
                                styles.segmentedBtn,
                                generoId === gen.id && {
                                  backgroundColor: colors.primary,
                                },
                              ]}
                              onPress={() => setGeneroId(gen.id)}
                            >
                              <Text
                                style={[
                                  styles.segmentedBtnText,
                                  {
                                    color:
                                      generoId === gen.id
                                        ? "#ffffff"
                                        : colors.text,
                                  },
                                ]}
                              >
                                {gen.nombre_genero.slice(0, 4)}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    </View>

                    {/* TELÉFONO CON PREFIJO */}
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.text }]}>
                        Teléfono de Contacto
                      </Text>
                      <View style={styles.telefonoComposite}>
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.prefijosScroll}
                        >
                          {(catalogos?.prefijos || []).map((pref) => (
                            <TouchableOpacity
                              key={pref.id}
                              style={[
                                styles.prefijoChip,
                                {
                                  backgroundColor:
                                    prefijoId === pref.id
                                      ? colors.primary
                                      : colors.inputBg,
                                  borderColor: colors.border,
                                },
                              ]}
                              onPress={() => setPrefijoId(pref.id)}
                            >
                              <Text
                                style={[
                                  styles.prefijoChipText,
                                  {
                                    color:
                                      prefijoId === pref.id
                                        ? "#ffffff"
                                        : colors.text,
                                  },
                                ]}
                              >
                                {pref.codigo_operadora}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>

                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          placeholder="1234567 (7 dígitos)"
                          placeholderTextColor={colors.subtext}
                          keyboardType="numeric"
                          maxLength={8}
                          value={telefonoNumero}
                          onChangeText={setTelefonoNumero}
                        />
                      </View>
                    </View>

                    {/* COMUNIDAD */}
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.text }]}>
                        Comunidad o Sector (Municipio Bruzual)
                      </Text>
                      <TouchableOpacity
                        style={[
                          styles.selectorBtn,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: colors.border,
                          },
                        ]}
                        onPress={() => {
                          setFiltroComunidad("");
                          setModalComunidadVisible(true);
                        }}
                      >
                        <Text
                          style={[
                            styles.selectorBtnText,
                            { color: colors.text },
                          ]}
                        >
                          {catalogos?.comunidades?.find(
                            (c) => c.id === comunidadId,
                          )?.comunidad || "Seleccionar Comunidad..."}
                        </Text>
                        <Ionicons
                          name="chevron-down"
                          size={16}
                          color={colors.subtext}
                        />
                      </TouchableOpacity>
                    </View>

                    {/* DIRECCIÓN */}
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.text }]}>
                        Dirección Específica
                      </Text>
                      <TextInput
                        style={[
                          styles.input,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: colors.border,
                            color: colors.text,
                          },
                        ]}
                        placeholder="Calle, nro. de casa o punto de referencia"
                        placeholderTextColor={colors.subtext}
                        value={direccion}
                        onChangeText={setDireccion}
                      />
                    </View>
                  </View>
                )}

                {/* ================= PASO 2: DISCIPLINAS ================= */}
                {step === 2 && (
                  <View style={styles.stepBox}>
                    <View style={styles.inputGroup}>
                      <View style={styles.rowBetween}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Disciplinas Deportivas *
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setDisciplinaPickerVisible(!disciplinaPickerVisible)
                          }
                          style={[
                            styles.addDisciplinaPill,
                            { backgroundColor: colors.primarySoft },
                          ]}
                        >
                          <Ionicons
                            name="add"
                            size={14}
                            color={colors.primary}
                          />
                          <Text
                            style={[
                              styles.addDisciplinaPillText,
                              { color: colors.primary },
                            ]}
                          >
                            Elegir disciplina
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* ETIQUETAS SELECCIONADAS */}
                      <View
                        style={[
                          styles.tagsWrapper,
                          {
                            borderColor: colors.border,
                            backgroundColor: colors.inputBg,
                          },
                        ]}
                      >
                        {disciplinasSeleccionadas.length === 0 ? (
                          <Text
                            style={[
                              styles.emptyTagsText,
                              { color: colors.subtext },
                            ]}
                          >
                            No has seleccionado disciplinas aún.
                          </Text>
                        ) : (
                          disciplinasSeleccionadas.map((dId) => {
                            const disc = catalogos?.disciplinas?.find(
                              (d) => d.id === dId,
                            );
                            return (
                              <View
                                key={dId}
                                style={[
                                  styles.selectedTag,
                                  {
                                    backgroundColor: colors.card,
                                    borderColor: colors.border,
                                  },
                                ]}
                              >
                                <Ionicons
                                  name="fitness-outline"
                                  size={13}
                                  color={colors.primary}
                                />
                                <Text
                                  style={[
                                    styles.selectedTagText,
                                    { color: colors.text },
                                  ]}
                                >
                                  {disc?.nombre_disciplina ||
                                    `Disciplina #${dId}`}
                                </Text>
                                <TouchableOpacity
                                  onPress={() => alternarDisciplina(dId)}
                                  style={[
                                    styles.removeTagBtn,
                                    { backgroundColor: colors.inputBg },
                                  ]}
                                >
                                  <Ionicons
                                    name="close"
                                    size={12}
                                    color="#dc2626"
                                  />
                                </TouchableOpacity>
                              </View>
                            );
                          })
                        )}
                      </View>

                      {/* PICKER DESPLEGABLE */}
                      {disciplinaPickerVisible && (
                        <View
                          style={[
                            styles.disciplinasPickerBox,
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.pickerBoxTitle,
                              { color: colors.subtext },
                            ]}
                          >
                            Toca una disciplina para agregar o quitar:
                          </Text>
                          <ScrollView
                            style={{ maxHeight: 190 }}
                            nestedScrollEnabled
                          >
                            {(catalogos?.disciplinas || []).map((item) => {
                              const yaSeleccionada =
                                disciplinasSeleccionadas.includes(item.id);
                              return (
                                <TouchableOpacity
                                  key={item.id}
                                  style={[
                                    styles.disciplinaItemRow,
                                    { borderBottomColor: colors.border },
                                    yaSeleccionada && {
                                      backgroundColor: colors.primarySoft,
                                    },
                                  ]}
                                  onPress={() => alternarDisciplina(item.id)}
                                >
                                  <Text
                                    style={[
                                      styles.disciplinaItemText,
                                      {
                                        color: yaSeleccionada
                                          ? colors.primary
                                          : colors.text,
                                      },
                                      yaSeleccionada && {
                                        fontWeight: "bold",
                                      },
                                    ]}
                                  >
                                    {item.nombre_disciplina}
                                  </Text>
                                  <Ionicons
                                    name={
                                      yaSeleccionada
                                        ? "checkmark-circle"
                                        : "add-circle-outline"
                                    }
                                    size={18}
                                    color={
                                      yaSeleccionada
                                        ? colors.primary
                                        : colors.subtext
                                    }
                                  />
                                </TouchableOpacity>
                              );
                            })}
                          </ScrollView>
                        </View>
                      )}
                    </View>

                    {/* OBSERVACIONES */}
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.text }]}>
                        Observaciones Técnicas
                      </Text>
                      <TextInput
                        style={[
                          styles.textArea,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: colors.border,
                            color: colors.text,
                          },
                        ]}
                        placeholder="Posición, potencial físico, categoría o notas especiales..."
                        placeholderTextColor={colors.subtext}
                        multiline
                        numberOfLines={4}
                        value={observaciones}
                        onChangeText={setObservaciones}
                      />
                    </View>
                  </View>
                )}

                {/* ================= PASO 3: MORFOLOGÍA Y SALUD ================= */}
                {step === 3 && (
                  <View style={styles.stepBox}>
                    <View style={styles.row2}>
                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Tipo de Sangre
                        </Text>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          value={tipoSangre}
                          onChangeText={setTipoSangre}
                          placeholder="O+, A+, etc."
                          placeholderTextColor={colors.subtext}
                        />
                      </View>

                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Lateralidad
                        </Text>
                        <View
                          style={[
                            styles.segmentedRow,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          {["Diestro", "Zurdo"].map((lat) => (
                            <TouchableOpacity
                              key={lat}
                              style={[
                                styles.segmentedBtn,
                                lateralidad === lat && {
                                  backgroundColor: colors.primary,
                                },
                              ]}
                              onPress={() => setLateralidad(lat)}
                            >
                              <Text
                                style={[
                                  styles.segmentedBtnText,
                                  {
                                    color:
                                      lateralidad === lat
                                        ? "#ffffff"
                                        : colors.text,
                                  },
                                ]}
                              >
                                {lat}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    </View>

                    <View style={styles.row2}>
                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Talla Calzado
                        </Text>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          placeholder="Ej. 37"
                          placeholderTextColor={colors.subtext}
                          value={tallaZapato}
                          onChangeText={setTallaZapato}
                        />
                      </View>

                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Talla Franela
                        </Text>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          placeholder="S, M, 14..."
                          placeholderTextColor={colors.subtext}
                          value={tallaFranela}
                          onChangeText={setTallaFranela}
                        />
                      </View>
                    </View>

                    <View style={styles.row2}>
                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Talla Short
                        </Text>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          placeholder="S, M, 12..."
                          placeholderTextColor={colors.subtext}
                          value={tallaShort}
                          onChangeText={setTallaShort}
                        />
                      </View>

                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Talla Mono
                        </Text>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                          placeholder="S, 14..."
                          placeholderTextColor={colors.subtext}
                          value={tallaMono}
                          onChangeText={setTallaMono}
                        />
                      </View>
                    </View>

                    {/* ALERGIA MÉDICA */}
                    <View
                      style={[
                        styles.alergiaBox,
                        {
                          backgroundColor: colors.inputBg,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <Text
                          style={[
                            styles.label,
                            { color: colors.text, marginBottom: 0 },
                          ]}
                        >
                          ¿Tiene alguna alergia o condición médica?
                        </Text>
                        <Switch
                          value={alergico}
                          onValueChange={setAlergico}
                          thumbColor={alergico ? colors.primary : "#ccc"}
                        />
                      </View>

                      {alergico && (
                        <TextInput
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.border,
                              color: colors.text,
                              marginTop: 8,
                            },
                          ]}
                          placeholder="Especifique medicamento, alimento o alergia..."
                          placeholderTextColor={colors.subtext}
                          value={alergiaTexto}
                          onChangeText={setAlergiaTexto}
                        />
                      )}
                    </View>
                  </View>
                )}

                {/* ================= PASO 4: FAMILIARES ================= */}
                {step === 4 && (
                  <View style={styles.stepBox}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.label, { color: colors.text }]}>
                        Grupo Familiar / Representantes
                      </Text>
                      <TouchableOpacity
                        onPress={agregarFamiliar}
                        style={[
                          styles.addFamiliarBtn,
                          { backgroundColor: colors.primarySoft },
                        ]}
                      >
                        <Ionicons
                          name="person-add-outline"
                          size={14}
                          color={colors.primary}
                        />
                        <Text
                          style={[
                            styles.addFamiliarBtnText,
                            { color: colors.primary },
                          ]}
                        >
                          Añadir Familiar
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {familiares.map((fam, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.familiarCard,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <View style={styles.familiarCardHeader}>
                          <Text
                            style={[
                              styles.familiarIndexTitle,
                              { color: colors.primary },
                            ]}
                          >
                            Familiar #{idx + 1}
                          </Text>
                          {familiares.length > 1 && (
                            <TouchableOpacity
                              onPress={() => eliminarFamiliar(idx)}
                              style={styles.trashBtn}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={16}
                                color="#dc2626"
                              />
                            </TouchableOpacity>
                          )}
                        </View>

                        {/* NACIONALIDAD Y CÉDULA */}
                        <View style={styles.cedulaComposite}>
                          <View
                            style={[
                              styles.nacionalidadPills,
                              {
                                backgroundColor: colors.card,
                                borderColor: colors.border,
                              },
                            ]}
                          >
                            {(catalogos?.nacionalidades || []).map((nac) => {
                              const letra = nac.descripcion
                                ? nac.descripcion.charAt(0).toUpperCase()
                                : nac.nombre_nacionalidad
                                    .charAt(0)
                                    .toUpperCase();
                              return (
                                <TouchableOpacity
                                  key={nac.id}
                                  style={[
                                    styles.nacBtn,
                                    fam.nacionalidad_id === nac.id && {
                                      backgroundColor: colors.primary,
                                    },
                                  ]}
                                  onPress={() =>
                                    actualizarFamiliar(
                                      idx,
                                      "nacionalidad_id",
                                      nac.id,
                                    )
                                  }
                                >
                                  <Text
                                    style={[
                                      styles.nacBtnText,
                                      {
                                        color:
                                          fam.nacionalidad_id === nac.id
                                            ? "#ffffff"
                                            : colors.text,
                                      },
                                    ]}
                                  >
                                    {letra}
                                  </Text>
                                </TouchableOpacity>
                              );
                            })}
                          </View>

                          <TextInput
                            style={[
                              styles.input,
                              {
                                flex: 1,
                                backgroundColor: colors.card,
                                borderColor: colors.border,
                                color: colors.text,
                              },
                            ]}
                            placeholder="Cédula del familiar"
                            placeholderTextColor={colors.subtext}
                            keyboardType="numeric"
                            value={fam.cedula}
                            onChangeText={(t) =>
                              actualizarFamiliar(idx, "cedula", t)
                            }
                          />
                        </View>

                        {/* NOMBRES Y APELLIDOS */}
                        <View style={styles.row2}>
                          <TextInput
                            style={[
                              styles.input,
                              {
                                flex: 1,
                                backgroundColor: colors.card,
                                borderColor: colors.border,
                                color: colors.text,
                              },
                            ]}
                            placeholder="Nombres *"
                            placeholderTextColor={colors.subtext}
                            value={fam.nombre}
                            onChangeText={(t) =>
                              actualizarFamiliar(idx, "nombre", t)
                            }
                          />
                          <TextInput
                            style={[
                              styles.input,
                              {
                                flex: 1,
                                backgroundColor: colors.card,
                                borderColor: colors.border,
                                color: colors.text,
                              },
                            ]}
                            placeholder="Apellidos *"
                            placeholderTextColor={colors.subtext}
                            value={fam.apellido}
                            onChangeText={(t) =>
                              actualizarFamiliar(idx, "apellido", t)
                            }
                          />
                        </View>

                        {/* PARENTESCO */}
                        <View style={styles.inputGroup}>
                          <Text
                            style={[
                              styles.labelSmall,
                              { color: colors.subtext },
                            ]}
                          >
                            Parentesco
                          </Text>
                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.prefijosScroll}
                          >
                            {PARENTESCOS.map((par) => (
                              <TouchableOpacity
                                key={par}
                                style={[
                                  styles.prefijoChip,
                                  {
                                    backgroundColor:
                                      fam.parentesco === par
                                        ? colors.primary
                                        : colors.card,
                                    borderColor: colors.border,
                                  },
                                ]}
                                onPress={() =>
                                  actualizarFamiliar(idx, "parentesco", par)
                                }
                              >
                                <Text
                                  style={[
                                    styles.prefijoChipText,
                                    {
                                      color:
                                        fam.parentesco === par
                                          ? "#ffffff"
                                          : colors.text,
                                    },
                                  ]}
                                >
                                  {par}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </ScrollView>
                        </View>

                        {/* PREFIJOS Y TELÉFONO SCROLLABLE */}
                        <View style={styles.inputGroup}>
                          <Text
                            style={[
                              styles.labelSmall,
                              { color: colors.subtext },
                            ]}
                          >
                            Teléfono del Familiar
                          </Text>
                          <View style={styles.telefonoComposite}>
                            <ScrollView
                              horizontal
                              showsHorizontalScrollIndicator={false}
                              contentContainerStyle={styles.prefijosScroll}
                            >
                              {(catalogos?.prefijos || []).map((pref) => (
                                <TouchableOpacity
                                  key={pref.id}
                                  style={[
                                    styles.prefijoChip,
                                    {
                                      backgroundColor:
                                        fam.prefijo_id === pref.id
                                          ? colors.primary
                                          : colors.card,
                                      borderColor: colors.border,
                                    },
                                  ]}
                                  onPress={() =>
                                    actualizarFamiliar(
                                      idx,
                                      "prefijo_id",
                                      pref.id,
                                    )
                                  }
                                >
                                  <Text
                                    style={[
                                      styles.prefijoChipText,
                                      {
                                        color:
                                          fam.prefijo_id === pref.id
                                            ? "#ffffff"
                                            : colors.text,
                                      },
                                    ]}
                                  >
                                    {pref.codigo_operadora}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </ScrollView>

                            <TextInput
                              style={[
                                styles.input,
                                {
                                  backgroundColor: colors.card,
                                  borderColor: colors.border,
                                  color: colors.text,
                                },
                              ]}
                              placeholder="Teléfono (7 dígitos)"
                              placeholderTextColor={colors.subtext}
                              keyboardType="numeric"
                              maxLength={8}
                              value={fam.telefono}
                              onChangeText={(t) =>
                                actualizarFamiliar(idx, "telefono", t)
                              }
                            />
                          </View>
                        </View>

                        {/* REPRESENTANTE LEGAL */}
                        <View style={styles.rowBetween}>
                          <Text
                            style={[styles.labelSmall, { color: colors.text }]}
                          >
                            Es Representante Legal Directo
                          </Text>
                          <Switch
                            value={fam.es_representante_legal}
                            onValueChange={(v) =>
                              actualizarFamiliar(
                                idx,
                                "es_representante_legal",
                                v,
                              )
                            }
                            thumbColor={
                              fam.es_representante_legal
                                ? colors.primary
                                : "#ccc"
                            }
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>

              {/* FOOTER */}
              <View style={[styles.footer, { borderTopColor: colors.border }]}>
                {step > 1 ? (
                  <TouchableOpacity
                    style={[
                      styles.navBtn,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.inputBg,
                      },
                    ]}
                    onPress={() => setStep(step - 1)}
                  >
                    <Ionicons name="arrow-back" size={16} color={colors.text} />
                    <Text style={[styles.navBtnText, { color: colors.text }]}>
                      Atrás
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View />
                )}

                {step < 4 ? (
                  <TouchableOpacity
                    style={[
                      styles.nextBtn,
                      { backgroundColor: colors.primary },
                    ]}
                    onPress={handleSiguiente}
                  >
                    <Text style={styles.nextBtnText}>Siguiente</Text>
                    <Ionicons name="arrow-forward" size={16} color="#ffffff" />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.saveBtn,
                      { backgroundColor: colors.primary },
                    ]}
                    onPress={handleGuardar}
                    disabled={guardando}
                  >
                    {guardando ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons
                          name="save-outline"
                          size={16}
                          color="#ffffff"
                        />
                        <Text style={styles.saveBtnText}>
                          {atletaAEditar
                            ? "Guardar Cambios"
                            : "Registrar Atleta"}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            </>
          )}
        </View>
      </View>

      {/* MODAL PICKER COMUNIDADES */}
      <Modal
        visible={modalComunidadVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalComunidadVisible(false)}
      >
        <View style={styles.comunidadModalOverlay}>
          <View
            style={[
              styles.comunidadModalCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.comunidadModalHeader}>
              <Text style={[styles.title, { color: colors.text }]}>
                Comunidades de Bruzual
              </Text>
              <TouchableOpacity onPress={() => setModalComunidadVisible(false)}>
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  color: colors.text,
                  marginBottom: 10,
                },
              ]}
              placeholder="Buscar comunidad..."
              placeholderTextColor={colors.subtext}
              value={filtroComunidad}
              onChangeText={setFiltroComunidad}
            />

            <ScrollView style={{ maxHeight: 280 }}>
              {comunidadesFiltradas.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  style={[
                    styles.comunidadItem,
                    { borderBottomColor: colors.border },
                    comunidadId === c.id && {
                      backgroundColor: colors.primarySoft,
                    },
                  ]}
                  onPress={() => {
                    setComunidadId(c.id);
                    setModalComunidadVisible(false);
                  }}
                >
                  <View>
                    <Text
                      style={[
                        styles.comunidadItemText,
                        {
                          color:
                            comunidadId === c.id ? colors.primary : colors.text,
                        },
                      ]}
                    >
                      {c.comunidad}
                    </Text>
                    {c.parroquia && (
                      <Text
                        style={[
                          styles.comunidadItemSub,
                          { color: colors.subtext },
                        ]}
                      >
                        Parroquia {c.parroquia.parroquia}
                      </Text>
                    )}
                  </View>
                  {comunidadId === c.id && (
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={colors.primary}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    height: "90%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 16, fontWeight: "bold" },
  subtitle: { fontSize: 11.5, marginTop: 2 },
  closeBtn: { padding: 6, borderRadius: 8 },
  centerLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: { fontSize: 12.5, fontWeight: "500" },
  stepperRow: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  stepDot: { flex: 1, height: 4, borderRadius: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 18, paddingBottom: 25 },
  stepBox: { gap: 12 },
  inputGroup: { gap: 5 },
  label: { fontSize: 12, fontWeight: "700" },
  labelSmall: { fontSize: 11, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    minHeight: 80,
    textAlignVertical: "top",
  },
  row2: { flexDirection: "row", gap: 10 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sinCedulaToggle: { flexDirection: "row", alignItems: "center", gap: 4 },
  sinCedulaText: { fontSize: 11.5, fontWeight: "600" },
  cedulaComposite: { flexDirection: "row", gap: 8, alignItems: "center" },
  nacionalidadPills: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 10,
    padding: 2,
    height: 42,
    alignItems: "center",
  },
  nacBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  nacBtnText: { fontSize: 12, fontWeight: "bold" },
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 10,
  },
  infoBannerText: { fontSize: 11.5, flex: 1, fontWeight: "500" },
  segmentedRow: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 10,
    padding: 2,
    height: 42,
  },
  segmentedBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  segmentedBtnText: { fontSize: 11.5, fontWeight: "700" },
  telefonoComposite: { gap: 8 },
  prefijosScroll: { gap: 6 },
  prefijoChip: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  prefijoChipText: { fontSize: 11, fontWeight: "700" },
  selectorBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selectorBtnText: { fontSize: 12.5 },
  addDisciplinaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  addDisciplinaPillText: { fontSize: 11, fontWeight: "700" },
  tagsWrapper: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
    minHeight: 48,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    alignItems: "center",
  },
  emptyTagsText: { fontSize: 12, fontStyle: "italic", paddingHorizontal: 6 },
  selectedTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 4,
  },
  selectedTagText: { fontSize: 11, fontWeight: "700" },
  removeTagBtn: { padding: 3, borderRadius: 4, marginLeft: 2 },
  disciplinasPickerBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginTop: 6,
  },
  pickerBoxTitle: { fontSize: 11, fontWeight: "600", marginBottom: 6 },
  disciplinaItemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
  },
  disciplinaItemText: { fontSize: 12.5 },
  alergiaBox: { borderWidth: 1, borderRadius: 12, padding: 12 },
  addFamiliarBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  addFamiliarBtnText: { fontSize: 11.5, fontWeight: "700" },
  familiarCard: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 10 },
  familiarCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  familiarIndexTitle: { fontSize: 12.5, fontWeight: "bold" },
  trashBtn: { padding: 4 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderTopWidth: 1,
  },
  navBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  navBtnText: { fontSize: 13, fontWeight: "600" },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  nextBtnText: { color: "#ffffff", fontSize: 13, fontWeight: "bold" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveBtnText: { color: "#ffffff", fontSize: 13, fontWeight: "bold" },
  comunidadModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  comunidadModalCard: {
    width: "100%",
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  comunidadModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  comunidadItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
  },
  comunidadItemText: { fontSize: 13, fontWeight: "500" },
  comunidadItemSub: { fontSize: 11, marginTop: 2 },
});
