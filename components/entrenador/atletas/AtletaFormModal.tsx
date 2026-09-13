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
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { api } from "@/services/api";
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

const NIVELES_ACADEMICOS = [
  { key: "primaria", label: "Primaria" },
  { key: "secundaria", label: "Secundaria" },
  { key: "bachillerato", label: "Bachillerato" },
  { key: "universidad", label: "Universidad" },
];

const TURNOS = [
  { key: "manana", label: "Mañana" },
  { key: "tarde", label: "Tarde" },
  { key: "integral", label: "Integral" },
  { key: "noche", label: "Noche" },
];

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

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const ANIO_ACTUAL = new Date().getFullYear();
const ANIOS = Array.from(
  { length: ANIO_ACTUAL - 1960 + 1 },
  (_, i) => ANIO_ACTUAL - i,
);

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

  // Estados de Foto de Perfil
  const [fotoNueva, setFotoNueva] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const [fotoExistente, setFotoExistente] = useState<string | null>(null);

  // Modales de selección
  const [modalComunidadVisible, setModalComunidadVisible] = useState(false);
  const [filtroComunidad, setFiltroComunidad] = useState("");
  const [modalInstitucionVisible, setModalInstitucionVisible] = useState(false);
  const [filtroInstitucion, setFiltroInstitucion] = useState("");

  // Modal de Fecha de Nacimiento
  const [modalFechaVisible, setModalFechaVisible] = useState(false);
  const [tempDia, setTempDia] = useState<number>(15);
  const [tempMes, setTempMes] = useState<number>(6);
  const [tempAnio, setTempAnio] = useState<number>(2012);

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

  // PASO 3: INFORMACIÓN ACADÉMICA
  const [estudiaActualmente, setEstudiaActualmente] = useState(true);
  const [nivelAcademico, setNivelAcademico] = useState("bachillerato");
  const [institucionId, setInstitucionId] = useState<number | null>(null);
  const [grado, setGrado] = useState("");
  const [turno, setTurno] = useState("manana");

  // PASO 4: MORFOLOGÍA Y SALUD
  const [tipoSangre, setTipoSangre] = useState("O+");
  const [lateralidad, setLateralidad] = useState("Diestro");
  const [tallaZapato, setTallaZapato] = useState("");
  const [tallaFranela, setTallaFranela] = useState("");
  const [tallaShort, setTallaShort] = useState("");
  const [tallaMono, setTallaMono] = useState("");
  const [tallaChaqueta, setTallaChaqueta] = useState("");
  const [alergico, setAlergico] = useState(false);
  const [alergiaTexto, setAlergiaTexto] = useState("");

  // PASO 5: FAMILIARES
  const [familiares, setFamiliares] = useState<FamiliarFormItem[]>([]);
  const [buscandoFamiliarIndex, setBuscandoFamiliarIndex] = useState<
    number | null
  >(null);

  const [personaId, setPersonaId] = useState<number | null>(null);
  const [buscandoPersona, setBuscandoPersona] = useState(false);
  const [estadoBusqueda, setEstadoBusqueda] = useState<
    "encontrado" | "disponible" | null
  >(null);

  const diasEnMes = new Date(tempAnio, tempMes, 0).getDate();
  const DIAS = Array.from({ length: diasEnMes }, (_, i) => i + 1);

  useEffect(() => {
    if (visible) {
      cargarCatalogosYDatos();
    } else {
      setCargandoCatalogos(true);
      setStep(1);
    }
  }, [visible, atletaAEditar]);

  const getFotoUrl = (foto?: string | null) => {
    if (!foto) return null;
    if (foto.startsWith("http://") || foto.startsWith("https://")) return foto;
    const baseUrl = (api.defaults.baseURL || "").replace(
      /\/api(\/v1)?\/?$/,
      "",
    );
    const cleanPath = foto.startsWith("storage/") ? foto : `storage/${foto}`;
    return `${baseUrl}/${cleanPath}`;
  };

  const handleSeleccionarFoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      notify.warning(
        "Permiso Denegado",
        "Se necesita acceso a la galería para seleccionar la foto de perfil.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      setFotoNueva({
        uri: asset.uri,
        name: asset.fileName || `atleta_${Date.now()}.jpg`,
        type: asset.mimeType || "image/jpeg",
      });
    }
  };

  const handleQuitarFoto = () => {
    setFotoNueva(null);
    setFotoExistente(null);
  };

  const abrirModalFecha = () => {
    if (fechaNacimiento && fechaNacimiento.includes("-")) {
      const [y, m, d] = fechaNacimiento.split("-").map(Number);
      if (!isNaN(y)) setTempAnio(y);
      if (!isNaN(m)) setTempMes(m);
      if (!isNaN(d)) setTempDia(d);
    } else {
      setTempAnio(2012);
      setTempMes(6);
      setTempDia(15);
    }
    setModalFechaVisible(true);
  };

  const confirmarFecha = () => {
    const diaAjustado = Math.min(tempDia, diasEnMes);
    const diaStr = String(diaAjustado).padStart(2, "0");
    const mesStr = String(tempMes).padStart(2, "0");
    setFechaNacimiento(`${tempAnio}-${mesStr}-${diaStr}`);
    setModalFechaVisible(false);
  };

  const formatearFechaVista = (fechaIso: string) => {
    if (!fechaIso) return "Seleccionar fecha...";
    const [y, m, d] = fechaIso.split("-");
    if (!y || !m || !d) return fechaIso;
    const nombreMes = MESES[parseInt(m, 10) - 1] || m;
    return `${parseInt(d, 10)} de ${nombreMes}, ${y}`;
  };

  const handleBuscarCedula = async () => {
    if (!cedula.trim() || cedula.length < 6) {
      notify.warning(
        "Cédula Requerida",
        "Ingresa un número de cédula válido (al menos 6 dígitos).",
      );
      return;
    }

    try {
      setBuscandoPersona(true);
      const res = await AtletaApiService.verificarCedula(cedula.trim(), false);

      if (res.existe && res.persona) {
        setPersonaId(res.persona.id);
        if (res.persona.nacionalidad_id)
          setNacionalidadId(res.persona.nacionalidad_id);
        setNombre(res.persona.nombre || "");
        setApellido(res.persona.apellido || "");
        if (res.persona.fecha_nacimiento)
          setFechaNacimiento(res.persona.fecha_nacimiento);
        if (res.persona.genero_id) setGeneroId(res.persona.genero_id);
        if (res.persona.comunidad_id) setComunidadId(res.persona.comunidad_id);
        if (res.persona.correo) setCorreo(res.persona.correo);
        if (res.persona.direccion) setDireccion(res.persona.direccion);
        if (res.persona.prefijo_id) setPrefijoId(res.persona.prefijo_id);
        if (res.persona.telefono)
          setTelefonoNumero(String(res.persona.telefono));
        if (res.persona.foto_perfil) setFotoExistente(res.persona.foto_perfil);

        setEstadoBusqueda("encontrado");
        notify.success("Persona Encontrada", res.message);
      } else {
        setPersonaId(null);
        setEstadoBusqueda("disponible");
        notify.info("Documento Libre", res.message);
      }
    } catch (error: any) {
      setPersonaId(null);
      setEstadoBusqueda(null);
      const msg =
        error.response?.data?.message || "No se pudo verificar la cédula.";
      notify.error("Atención", msg);
    } finally {
      setBuscandoPersona(false);
    }
  };

  const handleBuscarCedulaFamiliar = async (index: number) => {
    const fam = familiares[index];
    if (!fam.cedula || fam.cedula.trim().length < 6) {
      notify.warning(
        "Cédula Requerida",
        "Ingresa al menos 6 dígitos para buscar la cédula del familiar.",
      );
      return;
    }

    try {
      setBuscandoFamiliarIndex(index);
      const res = await AtletaApiService.verificarCedula(
        fam.cedula.trim(),
        true,
      );

      if (res.existe && res.persona) {
        const p = res.persona;
        const tel = p.telefono ? String(p.telefono) : fam.telefono;

        setFamiliares((prev) => {
          const copy = [...prev];
          copy[index] = {
            ...copy[index],
            personaId: p.id,
            nacionalidad_id: p.nacionalidad_id || copy[index].nacionalidad_id,
            nombre: p.nombre || copy[index].nombre,
            apellido: p.apellido || copy[index].apellido,
            prefijo_id: p.prefijo_id || copy[index].prefijo_id,
            telefono: tel,
            profesion_oficio:
              p.profesion_oficio || copy[index].profesion_oficio,
          };
          return copy;
        });

        notify.success(
          "Familiar Encontrado",
          "Datos personales del familiar autocompletados.",
        );
      } else {
        notify.info(
          "Documento Libre",
          "No hay registros con este documento. Ingresa los datos del familiar.",
        );
      }
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        "No se pudo verificar la cédula del familiar.";
      notify.error("Atención", msg);
    } finally {
      setBuscandoFamiliarIndex(null);
    }
  };

  const cargarCatalogosYDatos = async () => {
    try {
      setCargandoCatalogos(true);
      const cat = await AtletaApiService.obtenerCatalogos();
      setCatalogos(cat);

      if (atletaAEditar) {
        let atl = atletaAEditar;
        try {
          atl = await AtletaApiService.obtener(atletaAEditar.id);
        } catch (e) {
          console.error("Error al obtener detalle completo para edición:", e);
        }

        setFotoExistente(atl.foto_perfil || null);
        setFotoNueva(null);

        setNacionalidadId(
          atl.nacionalidad?.id ??
            atl.nacionalidad_id ??
            cat?.nacionalidades?.[0]?.id ??
            1,
        );
        setCedula(atl.cedula ? String(atl.cedula) : "");
        setSinCedula(!atl.cedula);
        setNombre(atl.nombre || "");
        setApellido(atl.apellido || "");

        const rawFecha = String(atl.fecha_nacimiento || "");
        setFechaNacimiento(rawFecha ? rawFecha.split("T")[0] : "");

        setGeneroId(
          atl.genero?.id ?? atl.genero_id ?? cat?.generos?.[0]?.id ?? 1,
        );
        setComunidadId(
          atl.comunidad?.id ??
            atl.comunidad_id ??
            cat?.comunidades?.[0]?.id ??
            null,
        );
        setCorreo(atl.correo || "");
        setDireccion(atl.direccion || "");

        // Prefijo y teléfono
        const telRaw = String(atl.telefono_movil || "");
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

        // Disciplinas
        const discIds = (atl.atleta?.disciplinas || []).map((d) => d.id);
        setDisciplinasSeleccionadas(
          discIds.length > 0
            ? discIds
            : cat?.disciplinas?.[0]
              ? [cat.disciplinas[0].id]
              : [],
        );
        setObservaciones(atl.atleta?.observaciones || "");

        // Academia
        const acad = atl.atleta?.academia;
        if (acad) {
          setEstudiaActualmente(true);
          setNivelAcademico(acad.nivel_academico || "bachillerato");
          setInstitucionId(acad.institucion_id || null);
          setGrado(acad.grado || "");
          setTurno(acad.turno || "manana");
        } else {
          setEstudiaActualmente(false);
          setNivelAcademico("bachillerato");
          setInstitucionId(null);
          setGrado("");
          setTurno("manana");
        }

        // Morfología
        const morfo = atl.atleta?.morfologico;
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

        // Familiares
        const reps = atl.atleta?.representantes || [];
        if (reps.length > 0) {
          setFamiliares(
            reps.map((r) => {
              const telRep = r.persona?.telefono;
              const primerTel = Array.isArray(telRep) ? telRep[0] : telRep;
              return {
                personaId: r.persona?.id ?? null,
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
        setFotoExistente(null);
        setFotoNueva(null);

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

        const disciplinaInicial = cat?.disciplina_entrenador_id
          ? [cat.disciplina_entrenador_id]
          : cat?.disciplinas?.[0]
            ? [cat.disciplinas[0].id]
            : [];

        setDisciplinasSeleccionadas(disciplinaInicial);
        setObservaciones("");

        // Academia nuevo
        setEstudiaActualmente(true);
        setNivelAcademico("bachillerato");
        setInstitucionId(cat?.instituciones_educativas?.[0]?.id || null);
        setGrado("");
        setTurno("manana");

        // Morfología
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
    personaId: null,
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
          "Indica la fecha de nacimiento del atleta.",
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

    if (step === 3 && estudiaActualmente) {
      if (!institucionId) {
        notify.warning(
          "Institución Requerida",
          "Debes seleccionar la institución educativa donde estudia el atleta.",
        );
        return false;
      }
    }

    return true;
  };

  const handleSiguiente = () => {
    if (!validarPaso()) return;
    if (step < 5) setStep(step + 1);
  };

  const handleGuardar = async () => {
    if (!validarPaso()) return;

    try {
      setGuardando(true);

      const telLimpio = telefonoNumero.replace(/[^0-9]/g, "");

      const payload: AtletaPayload = {
        persona_id: personaId,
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

        // Datos Académicos
        omitir_academia: !estudiaActualmente,
        nivel_academico: estudiaActualmente ? nivelAcademico : null,
        institucion_id: estudiaActualmente ? institucionId : null,
        grado: estudiaActualmente && grado.trim() ? grado.trim() : null,
        turno: estudiaActualmente ? turno : null,

        // Morfología y Salud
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
            personaId: f.personaId || null,
            persona_id: f.personaId || null,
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

      if (fotoNueva) {
        const fd = new FormData();
        if (atletaAEditar) {
          fd.append("_method", "PUT");
        }

        Object.entries(payload).forEach(([k, v]) => {
          if (v === null || v === undefined) return;
          if (k === "disciplinas_atleta" && Array.isArray(v)) {
            v.forEach((dId, idx) =>
              fd.append(`disciplinas_atleta[${idx}]`, String(dId)),
            );
            return;
          }
          if (k === "representantes_atleta" && Array.isArray(v)) {
            v.forEach((rep, idx) => {
              Object.entries(rep).forEach(([rK, rV]) => {
                if (rV !== null && rV !== undefined) {
                  fd.append(
                    `representantes_atleta[${idx}][${rK}]`,
                    typeof rV === "boolean" ? (rV ? "1" : "0") : String(rV),
                  );
                }
              });
            });
            return;
          }
          if (typeof v === "boolean") {
            fd.append(k, v ? "1" : "0");
            return;
          }
          fd.append(k, String(v));
        });

        fd.append("foto_perfil", {
          uri: fotoNueva.uri,
          name: fotoNueva.name || `foto_${Date.now()}.jpg`,
          type: fotoNueva.type || "image/jpeg",
        } as any);

        const url = atletaAEditar
          ? `/personas/atletas/${atletaAEditar.id}`
          : "/personas/atletas";

        await api.post(url, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        notify.success(
          "¡Guardado!",
          atletaAEditar
            ? "Expediente de atleta actualizado."
            : "Atleta registrado exitosamente.",
        );
      } else {
        if (atletaAEditar) {
          await AtletaApiService.actualizar(atletaAEditar.id, payload);
          notify.success("¡Actualizado!", "Expediente de atleta actualizado.");
        } else {
          await AtletaApiService.crear(payload);
          notify.success("¡Registrado!", "Atleta registrado exitosamente.");
        }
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

  const institucionesFiltradas = (
    catalogos?.instituciones_educativas || []
  ).filter((i) =>
    String(i?.nombre_escuela || "")
      .toLowerCase()
      .includes(String(filtroInstitucion || "").toLowerCase()),
  );

  const institucionSeleccionadaObj = catalogos?.instituciones_educativas?.find(
    (i) => i.id === institucionId,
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
                Paso {step} de 5 •{" "}
                {step === 1
                  ? "Personales"
                  : step === 2
                    ? "Deportivos"
                    : step === 3
                      ? "Información Académica"
                      : step === 4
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
                {[1, 2, 3, 4, 5].map((i) => (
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
                    {/* FOTO DE PERFIL */}
                    <View
                      style={[
                        styles.fotoContainer,
                        { borderBottomColor: colors.border },
                      ]}
                    >
                      <View style={styles.fotoPreviewWrapper}>
                        {fotoNueva ? (
                          <Image
                            source={{ uri: fotoNueva.uri }}
                            style={[
                              styles.fotoPreview,
                              { borderColor: colors.primary },
                            ]}
                          />
                        ) : fotoExistente ? (
                          <Image
                            source={{ uri: getFotoUrl(fotoExistente)! }}
                            style={[
                              styles.fotoPreview,
                              { borderColor: colors.primary },
                            ]}
                          />
                        ) : (
                          <View
                            style={[
                              styles.fotoPlaceholder,
                              {
                                backgroundColor: colors.inputBg,
                                borderColor: colors.border,
                              },
                            ]}
                          >
                            <Ionicons
                              name="person-outline"
                              size={32}
                              color={colors.subtext}
                            />
                          </View>
                        )}
                      </View>

                      <View style={styles.fotoActionsCol}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Foto de Perfil (Opcional)
                        </Text>
                        <View style={styles.fotoButtonsRow}>
                          <TouchableOpacity
                            style={[
                              styles.fotoBtn,
                              { backgroundColor: colors.primary },
                            ]}
                            onPress={handleSeleccionarFoto}
                            activeOpacity={0.8}
                          >
                            <Ionicons
                              name="camera-outline"
                              size={15}
                              color="#ffffff"
                            />
                            <Text style={styles.fotoBtnText}>
                              {fotoNueva || fotoExistente
                                ? "Cambiar"
                                : "Subir Foto"}
                            </Text>
                          </TouchableOpacity>

                          {(fotoNueva || fotoExistente) && (
                            <TouchableOpacity
                              style={[
                                styles.fotoQuitarBtn,
                                {
                                  backgroundColor: isDark
                                    ? "#450a0a"
                                    : "#fef2f2",
                                },
                              ]}
                              onPress={handleQuitarFoto}
                              activeOpacity={0.8}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={15}
                                color="#dc2626"
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text
                          style={[styles.fotoHint, { color: colors.subtext }]}
                        >
                          PNG, JPG o JPEG (Máx. 2MB)
                        </Text>
                      </View>
                    </View>

                    {/* DOCUMENTO DE IDENTIDAD */}
                    <View style={styles.inputGroup}>
                      <View style={styles.rowBetween}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Documento de Identidad *
                        </Text>
                        <TouchableOpacity
                          onPress={() => {
                            setSinCedula(!sinCedula);
                            setPersonaId(null);
                            setEstadoBusqueda(null);
                          }}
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
                        <>
                          <View style={styles.cedulaComposite}>
                            {/* Pills V / E */}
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

                            {/* Campo Cédula */}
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
                              onChangeText={(val) => {
                                setCedula(val);
                                if (estadoBusqueda) setEstadoBusqueda(null);
                                if (personaId) setPersonaId(null);
                              }}
                              onSubmitEditing={handleBuscarCedula}
                            />

                            {/* Botón Buscar */}
                            <TouchableOpacity
                              style={[
                                styles.buscarCedulaBtn,
                                { backgroundColor: colors.primary },
                              ]}
                              onPress={handleBuscarCedula}
                              disabled={buscandoPersona}
                            >
                              {buscandoPersona ? (
                                <ActivityIndicator
                                  size="small"
                                  color="#ffffff"
                                />
                              ) : (
                                <Ionicons
                                  name="search"
                                  size={18}
                                  color="#ffffff"
                                />
                              )}
                            </TouchableOpacity>
                          </View>

                          {/* BANNERS INFORMATIVOS DE ESTADO */}
                          {estadoBusqueda === "encontrado" && (
                            <View
                              style={[
                                styles.badgeResultado,
                                {
                                  backgroundColor: isDark
                                    ? "#064e3b"
                                    : "#ecfdf5",
                                },
                              ]}
                            >
                              <Ionicons
                                name="checkmark-circle"
                                size={16}
                                color="#10b981"
                              />
                              <Text
                                style={[
                                  styles.badgeResultadoText,
                                  { color: "#10b981" },
                                ]}
                              >
                                Persona encontrada. Datos personales
                                autocompletados.
                              </Text>
                            </View>
                          )}

                          {estadoBusqueda === "disponible" && (
                            <View
                              style={[
                                styles.badgeResultado,
                                {
                                  backgroundColor: isDark
                                    ? "#1e3a5f"
                                    : "#eff6ff",
                                },
                              ]}
                            >
                              <Ionicons
                                name="information-circle"
                                size={16}
                                color="#3b82f6"
                              />
                              <Text
                                style={[
                                  styles.badgeResultadoText,
                                  { color: "#3b82f6" },
                                ]}
                              >
                                Documento disponible para nuevo expediente.
                              </Text>
                            </View>
                          )}
                        </>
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

                    {/* FECHA DE NACIMIENTO INTERACTIVA */}
                    <View style={styles.row2}>
                      <View style={{ flex: 1, gap: 5 }}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          Nacimiento *
                        </Text>
                        <TouchableOpacity
                          style={[
                            styles.selectorBtn,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                            },
                          ]}
                          onPress={abrirModalFecha}
                          activeOpacity={0.7}
                        >
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 6,
                              flex: 1,
                            }}
                          >
                            <Ionicons
                              name="calendar-outline"
                              size={16}
                              color={colors.primary}
                            />
                            <Text
                              style={[
                                styles.selectorBtnText,
                                {
                                  color: fechaNacimiento
                                    ? colors.text
                                    : colors.subtext,
                                  fontWeight: fechaNacimiento
                                    ? "600"
                                    : "normal",
                                },
                              ]}
                              numberOfLines={1}
                            >
                              {formatearFechaVista(fechaNacimiento)}
                            </Text>
                          </View>
                          <Ionicons
                            name="chevron-down"
                            size={15}
                            color={colors.subtext}
                          />
                        </TouchableOpacity>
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
                                {gen.nombre_genero.slice(0, 4).toUpperCase()}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    </View>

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

                {/* ================= PASO 3: INFORMACIÓN ACADÉMICA ================= */}
                {step === 3 && (
                  <View style={styles.stepBox}>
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
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <Text
                            style={[
                              styles.label,
                              { color: colors.text, marginBottom: 2 },
                            ]}
                          >
                            ¿El atleta se encuentra estudiando?
                          </Text>
                          <Text
                            style={{
                              fontSize: 11,
                              color: colors.subtext,
                            }}
                          >
                            Activa esta casilla para registrar su colegio y
                            grado.
                          </Text>
                        </View>
                        <Switch
                          value={estudiaActualmente}
                          onValueChange={setEstudiaActualmente}
                          thumbColor={
                            estudiaActualmente ? colors.primary : "#ccc"
                          }
                        />
                      </View>
                    </View>

                    {estudiaActualmente ? (
                      <>
                        <View style={styles.inputGroup}>
                          <Text style={[styles.label, { color: colors.text }]}>
                            Nivel Académico *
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
                            {NIVELES_ACADEMICOS.map((n) => (
                              <TouchableOpacity
                                key={n.key}
                                style={[
                                  styles.segmentedBtn,
                                  nivelAcademico === n.key && {
                                    backgroundColor: colors.primary,
                                  },
                                ]}
                                onPress={() => setNivelAcademico(n.key)}
                              >
                                <Text
                                  style={[
                                    styles.segmentedBtnText,
                                    {
                                      color:
                                        nivelAcademico === n.key
                                          ? "#ffffff"
                                          : colors.text,
                                    },
                                  ]}
                                >
                                  {n.label}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </View>

                        <View style={styles.inputGroup}>
                          <Text style={[styles.label, { color: colors.text }]}>
                            Institución Educativa (Bruzual) *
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
                              setFiltroInstitucion("");
                              setModalInstitucionVisible(true);
                            }}
                          >
                            <Text
                              style={[
                                styles.selectorBtnText,
                                {
                                  color: institucionSeleccionadaObj
                                    ? colors.text
                                    : colors.subtext,
                                  fontWeight: institucionSeleccionadaObj
                                    ? "600"
                                    : "normal",
                                },
                              ]}
                              numberOfLines={1}
                            >
                              {institucionSeleccionadaObj
                                ? institucionSeleccionadaObj.nombre_escuela
                                : "Seleccionar Institución Educativa..."}
                            </Text>
                            <Ionicons
                              name="chevron-down"
                              size={16}
                              color={colors.subtext}
                            />
                          </TouchableOpacity>
                        </View>

                        <View style={styles.row2}>
                          <View style={{ flex: 1, gap: 5 }}>
                            <Text
                              style={[styles.label, { color: colors.text }]}
                            >
                              Grado / Año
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
                              placeholder="Ej. 3er Año / 5to Grado"
                              placeholderTextColor={colors.subtext}
                              value={grado}
                              onChangeText={setGrado}
                            />
                          </View>

                          <View style={{ flex: 1, gap: 5 }}>
                            <Text
                              style={[styles.label, { color: colors.text }]}
                            >
                              Turno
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
                              {TURNOS.map((t) => (
                                <TouchableOpacity
                                  key={t.key}
                                  style={[
                                    styles.segmentedBtn,
                                    turno === t.key && {
                                      backgroundColor: colors.primary,
                                    },
                                  ]}
                                  onPress={() => setTurno(t.key)}
                                >
                                  <Text
                                    style={[
                                      styles.segmentedBtnText,
                                      {
                                        fontSize: 10,
                                        color:
                                          turno === t.key
                                            ? "#ffffff"
                                            : colors.text,
                                      },
                                    ]}
                                  >
                                    {t.label.slice(0, 4)}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          </View>
                        </View>
                      </>
                    ) : (
                      <View
                        style={[
                          styles.infoBanner,
                          { backgroundColor: colors.inputBg, marginTop: 10 },
                        ]}
                      >
                        <Ionicons
                          name="information-circle-outline"
                          size={18}
                          color={colors.subtext}
                        />
                        <Text
                          style={[
                            styles.infoBannerText,
                            { color: colors.subtext },
                          ]}
                        >
                          Se omitirá la información académica en el expediente
                          de este atleta.
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                {/* ================= PASO 4: MORFOLOGÍA Y SALUD ================= */}
                {step === 4 && (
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

                {/* ================= PASO 5: FAMILIARES ================= */}
                {step === 5 && (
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

                        {/* CÉDULA Y BÚSQUEDA */}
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
                            onChangeText={(t) => {
                              actualizarFamiliar(idx, "cedula", t);
                              if (fam.personaId) {
                                actualizarFamiliar(idx, "personaId", null);
                              }
                            }}
                            onSubmitEditing={() =>
                              handleBuscarCedulaFamiliar(idx)
                            }
                          />

                          <TouchableOpacity
                            style={[
                              styles.buscarCedulaBtn,
                              { backgroundColor: colors.primary },
                            ]}
                            onPress={() => handleBuscarCedulaFamiliar(idx)}
                            disabled={buscandoFamiliarIndex === idx}
                          >
                            {buscandoFamiliarIndex === idx ? (
                              <ActivityIndicator size="small" color="#ffffff" />
                            ) : (
                              <Ionicons
                                name="search"
                                size={17}
                                color="#ffffff"
                              />
                            )}
                          </TouchableOpacity>
                        </View>

                        {/* Indicador de persona ya vinculada */}
                        {fam.personaId && (
                          <View style={styles.badgeFamiliarVinculado}>
                            <Ionicons
                              name="checkmark-circle"
                              size={14}
                              color="#10b981"
                            />
                            <Text style={styles.badgeFamiliarVinculadoText}>
                              Persona vinculada del sistema
                            </Text>
                          </View>
                        )}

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

                        {/* PROFESIÓN U OFICIO */}
                        <View style={styles.inputGroup}>
                          <Text
                            style={[
                              styles.labelSmall,
                              { color: colors.subtext },
                            ]}
                          >
                            Profesión u Oficio (Opcional)
                          </Text>
                          <TextInput
                            style={[
                              styles.input,
                              {
                                backgroundColor: colors.card,
                                borderColor: colors.border,
                                color: colors.text,
                              },
                            ]}
                            placeholder="Ej. Comerciante, Docente, Técnico..."
                            placeholderTextColor={colors.subtext}
                            value={fam.profesion_oficio || ""}
                            onChangeText={(t) =>
                              actualizarFamiliar(idx, "profesion_oficio", t)
                            }
                          />
                        </View>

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

                {step < 5 ? (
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

      {/* MODAL PICKER INSTITUCIONES EDUCATIVAS */}
      <Modal
        visible={modalInstitucionVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalInstitucionVisible(false)}
      >
        <View style={styles.comunidadModalOverlay}>
          <View
            style={[
              styles.comunidadModalCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.comunidadModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>
                  Instituciones Educativas
                </Text>
                <Text style={{ fontSize: 11, color: colors.subtext }}>
                  Planteles del municipio Bruzual
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalInstitucionVisible(false)}
              >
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
              placeholder="Buscar escuela, liceo o colegio..."
              placeholderTextColor={colors.subtext}
              value={filtroInstitucion}
              onChangeText={setFiltroInstitucion}
            />

            <ScrollView style={{ maxHeight: 280 }}>
              {institucionesFiltradas.length === 0 ? (
                <View style={{ padding: 20, alignItems: "center" }}>
                  <Text style={{ color: colors.subtext, fontSize: 12 }}>
                    No se encontraron instituciones educativas.
                  </Text>
                </View>
              ) : (
                institucionesFiltradas.map((inst) => (
                  <TouchableOpacity
                    key={inst.id}
                    style={[
                      styles.comunidadItem,
                      { borderBottomColor: colors.border },
                      institucionId === inst.id && {
                        backgroundColor: colors.primarySoft,
                      },
                    ]}
                    onPress={() => {
                      setInstitucionId(inst.id);
                      setModalInstitucionVisible(false);
                    }}
                  >
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text
                        style={[
                          styles.comunidadItemText,
                          {
                            color:
                              institucionId === inst.id
                                ? colors.primary
                                : colors.text,
                            fontWeight:
                              institucionId === inst.id ? "700" : "500",
                          },
                        ]}
                      >
                        {inst.nombre_escuela}
                      </Text>
                    </View>
                    {institucionId === inst.id && (
                      <Ionicons
                        name="checkmark"
                        size={16}
                        color={colors.primary}
                      />
                    )}
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL SELECTOR DE FECHA DE NACIMIENTO */}
      <Modal
        visible={modalFechaVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalFechaVisible(false)}
      >
        <View style={styles.comunidadModalOverlay}>
          <View
            style={[
              styles.datePickerCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.datePickerHeader}>
              <View>
                <Text style={[styles.title, { color: colors.text }]}>
                  Fecha de Nacimiento
                </Text>
                <Text
                  style={{
                    fontSize: 11.5,
                    color: colors.subtext,
                    marginTop: 2,
                  }}
                >
                  {tempDia} de {MESES[tempMes - 1]}, {tempAnio} (
                  {new Date().getFullYear() - tempAnio} años aprox.)
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalFechaVisible(false)}
                style={{ padding: 4 }}
              >
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <View style={styles.pickerColumnsRow}>
              {/* COLUMNA DÍA */}
              <View style={styles.pickerCol}>
                <Text
                  style={[styles.pickerColLabel, { color: colors.subtext }]}
                >
                  Día
                </Text>
                <ScrollView
                  style={styles.pickerScroll}
                  showsVerticalScrollIndicator={false}
                >
                  {DIAS.map((d) => (
                    <TouchableOpacity
                      key={d}
                      style={[
                        styles.pickerOptionItem,
                        tempDia === d && { backgroundColor: colors.primary },
                      ]}
                      onPress={() => setTempDia(d)}
                    >
                      <Text
                        style={[
                          styles.pickerOptionText,
                          { color: tempDia === d ? "#ffffff" : colors.text },
                          tempDia === d && { fontWeight: "bold" },
                        ]}
                      >
                        {d}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* COLUMNA MES */}
              <View style={[styles.pickerCol, { flex: 1.5 }]}>
                <Text
                  style={[styles.pickerColLabel, { color: colors.subtext }]}
                >
                  Mes
                </Text>
                <ScrollView
                  style={styles.pickerScroll}
                  showsVerticalScrollIndicator={false}
                >
                  {MESES.map((m, idx) => {
                    const mesNum = idx + 1;
                    const isSelected = tempMes === mesNum;
                    return (
                      <TouchableOpacity
                        key={m}
                        style={[
                          styles.pickerOptionItem,
                          isSelected && { backgroundColor: colors.primary },
                        ]}
                        onPress={() => setTempMes(mesNum)}
                      >
                        <Text
                          style={[
                            styles.pickerOptionText,
                            { color: isSelected ? "#ffffff" : colors.text },
                            isSelected && { fontWeight: "bold" },
                          ]}
                          numberOfLines={1}
                        >
                          {m}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* COLUMNA AÑO */}
              <View style={[styles.pickerCol, { flex: 1.2 }]}>
                <Text
                  style={[styles.pickerColLabel, { color: colors.subtext }]}
                >
                  Año
                </Text>
                <ScrollView
                  style={styles.pickerScroll}
                  showsVerticalScrollIndicator={false}
                >
                  {ANIOS.map((a) => (
                    <TouchableOpacity
                      key={a}
                      style={[
                        styles.pickerOptionItem,
                        tempAnio === a && { backgroundColor: colors.primary },
                      ]}
                      onPress={() => setTempAnio(a)}
                    >
                      <Text
                        style={[
                          styles.pickerOptionText,
                          { color: tempAnio === a ? "#ffffff" : colors.text },
                          tempAnio === a && { fontWeight: "bold" },
                        ]}
                      >
                        {a}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            <View style={styles.datePickerActions}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setModalFechaVisible(false)}
              >
                <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmDateBtn,
                  { backgroundColor: colors.primary },
                ]}
                onPress={confirmarFecha}
              >
                <Ionicons name="checkmark" size={17} color="#ffffff" />
                <Text style={styles.confirmDateBtnText}>Aplicar Fecha</Text>
              </TouchableOpacity>
            </View>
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
  fotoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    marginBottom: 4,
  },
  fotoPreviewWrapper: {
    position: "relative",
  },
  fotoPreview: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
  },
  fotoPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  fotoActionsCol: {
    flex: 1,
    gap: 3,
  },
  fotoButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  fotoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  fotoBtnText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  fotoQuitarBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  fotoHint: {
    fontSize: 11,
    marginTop: 2,
  },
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
  badgeFamiliarVinculado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  badgeFamiliarVinculadoText: {
    fontSize: 11,
    color: "#10b981",
    fontWeight: "600",
  },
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
  buscarCedulaBtn: {
    height: 42,
    width: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeResultado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginTop: 4,
  },
  badgeResultadoText: {
    fontSize: 11.5,
    fontWeight: "600",
    flex: 1,
  },
  datePickerCard: {
    width: "100%",
    maxWidth: 350,
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    maxHeight: 420,
  },
  datePickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(150, 150, 150, 0.2)",
  },
  pickerColumnsRow: {
    flexDirection: "row",
    gap: 8,
    height: 220,
  },
  pickerCol: {
    flex: 1,
    alignItems: "center",
  },
  pickerColLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  pickerScroll: {
    width: "100%",
  },
  pickerOptionItem: {
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 2,
  },
  pickerOptionText: {
    fontSize: 13,
  },
  datePickerActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(150, 150, 150, 0.2)",
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  confirmDateBtn: {
    flex: 1.4,
    paddingVertical: 10,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  confirmDateBtnText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "bold",
  },
});
