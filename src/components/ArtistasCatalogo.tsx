"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ShoppingBag,
  Eye,
  CheckCircle2,
  ArrowLeft,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Music2,
  MapPin,
  Filter,
  Sparkles,
  Play,
  Send,
  X,
  Search,
  Loader2,
  Maximize2,
  MessageCircle,
  Mail,
  Bot,
  ShieldCheck,
  Globe,
  ExternalLink,
  Building2,
  Users,
} from "lucide-react";
import { triggerCrmChat } from "@/components/ChatBubbleWidget";

export interface CategoriaCacheItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  minEur?: number;
  maxEur?: number | null;
}

export interface PaloFlamencoItem {
  id: string;
  code: string;
  name: string;
  family?: string;
}

export interface ArtistaVideoItem {
  title: string;
  src: string;
  poster?: string;
  youtubeId?: string | null;
}

export interface ArtistaCatalogoItem {
  id: string;
  artisticName: string;
  discipline: string;
  biography: string;
  city: string;
  countryName?: string;
  groupFormation?: string;
  leadGuitarist?: string | null;
  bringsGroup?: boolean;
  admitegiraslatinoamerica?: boolean;
  cacheCategoryId: string | null;
  cacheCategoryName: string;
  palos: Array<{ id: string; code: string; name: string }>;
  styles?: string[];
  websiteUrl?: string | null;
  landingsoniquetecom?: string | null;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  telegramUrl?: string | null;
  tiktokUrl?: string | null;
  youtubeChannelUrl?: string | null;
  images: string[];
  videos: ArtistaVideoItem[];
}

const FALLBACK_IMAGE = "/flyers/artistas-del-mes.jpg";
const ITEMS_POR_PAGINA = 8;

const DISCIPLINE_LABELS: Record<string, string> = {
  cante: "Cante Flamenco",
  baile: "Baile Flamenco",
  toque: "Guitarra Flamenca",
  percusion: "Percusión Flamenca",
  cuadro: "Cuadro / Compañía",
  instrumentista: "Instrumentista",
};

type VistaActiva = "catalogo" | "detalle" | "carrito";

export interface ArtistasCatalogoProps {
  standalone?: boolean;
  returnChannel?: "whatsapp" | "telegram" | null;
  externalRefId?: string;
  initialArtistId?: string;
}

export default function ArtistasCatalogo({
  standalone = false,
  returnChannel = null,
  externalRefId = "",
  initialArtistId = "",
}: ArtistasCatalogoProps = {}) {
  const [vista, setVista] = useState<VistaActiva>("catalogo");
  const [cacheCategories, setCacheCategories] = useState<CategoriaCacheItem[]>([]);
  const [palos, setPalos] = useState<PaloFlamencoItem[]>([]);
  const [items, setItems] = useState<ArtistaCatalogoItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [contactChannels, setContactChannels] = useState({
    whatsappNumber: "+34648212650",
    telegramUrl: "https://t.me/soniqueteflamenco",
    contactEmail: "contacto@soniqueteflamenco.com",
  });
  const [venueTypes, setVenueTypes] = useState<string[]>([
    "Sala de Flamenco",
    "Tablao Flamenco",
    "Sala de Conciertos",
    "Administración Pública (Ayuntamiento / Diputación / CC.AA.)",
    "Ateneo Cultural",
    "Peña Flamenca",
    "Teatro / Auditorio",
    "Festival de Flamenco",
    "Centro Cultural / Club Social",
    "Evento Privado / Celebración",
  ]);

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>("todos");
  const [paloSeleccionado, setPaloSeleccionado] = useState<string>("todos");
  const [busquedaInput, setBusquedaInput] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);

  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [artistaDetalle, setArtistaDetalle] = useState<ArtistaCatalogoItem | null>(null);
  const [imagenDetalleIdx, setImagenDetalleIdx] = useState(0);
  const [carritoItems, setCarritoItems] = useState<ArtistaCatalogoItem[]>([]);
  const [modalConfirmacion, setModalConfirmacion] = useState(false);
  const [mostrarFiltrosMovil, setMostrarFiltrosMovil] = useState(false);
  const [pantallaCompleta, setPantallaCompleta] = useState(standalone);
  const [fotoAmpliadaOpen, setFotoAmpliadaOpen] = useState(false);
  const [initialArtistApplied, setInitialArtistApplied] = useState(false);

  // En portátiles y PCs (>= 1024px) o modo standalone, abre a pantalla completa
  useEffect(() => {
    if (standalone) {
      setPantallaCompleta(true);
      return;
    }
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      setPantallaCompleta(true);
    }
  }, [standalone]);

  // Bloqueo de scroll del fondo y cierre con tecla Escape en pantalla completa / visor
  useEffect(() => {
    if (!pantallaCompleta && !fotoAmpliadaOpen) return;
    const prevOverflow = document.body.style.overflow;
    if (pantallaCompleta || fotoAmpliadaOpen) {
      document.body.style.overflow = "hidden";
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (fotoAmpliadaOpen) {
          setFotoAmpliadaOpen(false);
        } else if (!modalConfirmacion && !standalone) {
          setPantallaCompleta(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pantallaCompleta, fotoAmpliadaOpen, modalConfirmacion, standalone]);

  // Estado del formulario de solicitud en el carrito
  const [nombreContacto, setNombreContacto] = useState("");
  const [emailContacto, setEmailContacto] = useState("");
  const [telefonoContacto, setTelefonoContacto] = useState("");
  const [tipoSala, setTipoSala] = useState("");
  const [salaColaboradora, setSalaColaboradora] = useState("");
  const [estimadoEspectadores, setEstimadoEspectadores] = useState("");
  const [ciudadEvento, setCiudadEvento] = useState("");
  const [provinciaEvento, setProvinciaEvento] = useState("");
  const [paisEvento, setPaisEvento] = useState("España");
  const [esGira, setEsGira] = useState(false);
  const [fechaEvento, setFechaEvento] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [comentarios, setComentarios] = useState("");

  // Buscador de salas colaboradoras
  const [modalSalasOpen, setModalSalasOpen] = useState(false);
  const [busquedaSalas, setBusquedaSalas] = useState("");
  const [cargandoSalas, setCargandoSalas] = useState(false);
  const [salasColaboradoras, setSalasColaboradoras] = useState<
    Array<{
      id: string;
      name: string;
      kind: string;
      kindLabel: string;
      city: string;
      province: string;
      countryName: string;
      capacity: number;
      websiteUrl: string | null;
    }>
  >([]);

  const cargarSalasColaboradoras = useCallback(async (q = "") => {
    setCargandoSalas(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      params.set("limit", "40");
      const res = await fetch(`/api/crm/venues?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Error");
      const data = await res.json();
      setSalasColaboradoras(Array.isArray(data.items) ? data.items : []);
    } catch {
      setSalasColaboradoras([]);
    } finally {
      setCargandoSalas(false);
    }
  }, []);

  const handleAbrirBuscadorSalas = () => {
    setModalSalasOpen(true);
    void cargarSalasColaboradoras(busquedaSalas);
  };

  const handleSeleccionarSalaColaboradora = (sala: {
    name: string;
    kindLabel: string;
    city: string;
    province: string;
    countryName: string;
    capacity: number;
  }) => {
    setSalaColaboradora(sala.name);
    if (sala.kindLabel) {
      setTipoSala(sala.kindLabel);
      setVenueTypes((prev) => (prev.includes(sala.kindLabel) ? prev : [...prev, sala.kindLabel]));
    }
    if (sala.city) setCiudadEvento(sala.city);
    if (sala.province) setProvinciaEvento(sala.province);
    if (sala.countryName) setPaisEvento(sala.countryName);
    if (sala.capacity && !estimadoEspectadores.trim()) {
      setEstimadoEspectadores(String(sala.capacity));
    }
    setModalSalasOpen(false);
  };
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false);
  const [canalEnviando, setCanalEnviando] = useState<"whatsapp" | "telegram" | "email" | "interactive" | null>(null);
  const [errorSolicitud, setErrorSolicitud] = useState<string | null>(null);
  const [mensajeConfirmacion, setMensajeConfirmacion] = useState<string | null>(null);
  const [avisoPrecios, setAvisoPrecios] = useState<string | null>(null);
  const [solicitudEnviada, setSolicitudEnviada] = useState(false);

  const cargarCatalogo = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(paginaActual));
      params.set("pageSize", String(ITEMS_POR_PAGINA));
      if (categoriaSeleccionada !== "todos") {
        params.set("cacheCategoryId", categoriaSeleccionada);
      }
      if (paloSeleccionado !== "todos") {
        params.set("paloId", paloSeleccionado);
      }
      if (busquedaAplicada.trim()) {
        params.set("q", busquedaAplicada.trim());
      }

      const res = await fetch(`/api/crm/artists?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("No se pudo consultar el catálogo del CRM.");
      const data = await res.json();
      if (!data?.success) throw new Error("Respuesta no válida del catálogo.");

      setCacheCategories(Array.isArray(data.cacheCategories) ? data.cacheCategories : []);
      setPalos(Array.isArray(data.palos) ? data.palos : []);
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(typeof data.total === "number" ? data.total : 0);
      setTotalPages(typeof data.totalPages === "number" ? Math.max(1, data.totalPages) : 1);
      if (data.contactChannels) {
        setContactChannels((prev) => ({
          whatsappNumber: data.contactChannels.whatsappNumber || prev.whatsappNumber,
          telegramUrl: data.contactChannels.telegramUrl || prev.telegramUrl,
          contactEmail: data.contactChannels.contactEmail || prev.contactEmail,
        }));
      }
      if (Array.isArray(data.venueTypes) && data.venueTypes.length > 0) {
        setVenueTypes(data.venueTypes);
      }
      if (initialArtistId && !initialArtistApplied && Array.isArray(data.items)) {
        const found = data.items.find((a: ArtistaCatalogoItem) => a.id === initialArtistId);
        if (found) {
          setArtistaDetalle(found);
          setImagenDetalleIdx(0);
          setVista("detalle");
          setInitialArtistApplied(true);
        }
      }
    } catch {
      setErrorCarga(
        "El catálogo en vivo del CRM aún no está disponible o está actualizándose. Inténtalo en unos momentos."
      );
      setItems([]);
      setTotal(0);
    } finally {
      setCargando(false);
    }
  }, [paginaActual, categoriaSeleccionada, paloSeleccionado, busquedaAplicada]);

  useEffect(() => {
    cargarCatalogo();
  }, [cargarCatalogo]);

  const estaEnCarrito = (id: string) => carritoItems.some((a) => a.id === id);

  const handleAgregarAlCarrito = (artista: ArtistaCatalogoItem) => {
    setCarritoItems((prev) =>
      prev.some((a) => a.id === artista.id) ? prev : [...prev, artista]
    );
    setModalConfirmacion(true);
  };

  const handleQuitarDelCarrito = (id: string) => {
    setCarritoItems((prev) => prev.filter((a) => a.id !== id));
  };

  const handleVerDetalle = (artista: ArtistaCatalogoItem) => {
    setArtistaDetalle(artista);
    setImagenDetalleIdx(0);
    setVista("detalle");
  };

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    setPaginaActual(1);
    setBusquedaAplicada(busquedaInput);
  };

  const buildResumenTexto = (sinPrecios: boolean) => {
    const nombres = carritoItems.map((a) => a.artisticName).join(", ");
    const ubicacion = [ciudadEvento.trim(), provinciaEvento.trim(), paisEvento.trim()]
      .filter(Boolean)
      .join(", ");
    const fechaTexto = esGira
      ? `Gira${fechaDesde.trim() ? ` desde ${fechaDesde.trim()}` : ""}${fechaHasta.trim() ? ` hasta ${fechaHasta.trim()}` : ""}.`
      : fechaEvento.trim()
        ? `Fecha orientativa: ${fechaEvento.trim()}.`
        : "";
    const partes = [
      nombreContacto.trim() ? `Hola, soy ${nombreContacto.trim()}.` : "Hola,",
      `Me interesan estos artistas del catálogo: ${nombres}.`,
      salaColaboradora.trim() ? `Sala colaboradora: ${salaColaboradora.trim()}.` : "",
      tipoSala.trim() ? `Tipo de sala: ${tipoSala.trim()}.` : "",
      estimadoEspectadores.trim() ? `Espectadores estimados: ${estimadoEspectadores.trim()}.` : "",
      ubicacion ? `Ubicación: ${ubicacion}.` : "",
      fechaTexto,
      comentarios.trim() ? `Consulta: ${comentarios.trim()}.` : "",
      externalRefId ? `[Ref: ${externalRefId}]` : "",
      sinPrecios
        ? "(Consulta interactiva desde el catálogo web: necesito información sobre disponibilidad, formato y requisitos; sin facilitar precios ni cachés hasta verificación en CRM)."
        : "",
    ].filter(Boolean);
    return partes.join(" ");
  };

  const buildChannelReturnUrl = (canal: "whatsapp" | "telegram", texto: string) => {
    if (canal === "whatsapp") {
      const waDigits = contactChannels.whatsappNumber.replace(/\D/g, "");
      return `https://wa.me/${waDigits}?text=${encodeURIComponent(texto)}`;
    }
    return contactChannels.telegramUrl.includes("t.me/")
      ? `${contactChannels.telegramUrl}?text=${encodeURIComponent(texto)}`
      : `https://t.me/share/url?url=${encodeURIComponent("https://soniqueteflamenco.com/artistas")}&text=${encodeURIComponent(texto)}`;
  };

  const handleFinalizarYVolverCanal = async () => {
    if (!returnChannel) return;
    if (carritoItems.length === 0) {
      const textoSimple = externalRefId
        ? `Hola, vuelvo desde el catálogo de artistas de soniqueteflamenco.com [Ref: ${externalRefId}]`
        : "Hola, vuelvo desde el catálogo de artistas de soniqueteflamenco.com";
      window.location.href = buildChannelReturnUrl(returnChannel, textoSimple);
      return;
    }

    // Si rellenó los datos de contacto, guardamos también la solicitud en el CRM antes de volver
    if (nombreContacto.trim() && emailContacto.trim() && telefonoContacto.trim()) {
      await handleEnviarConCanal(returnChannel);
      return;
    }

    const resumenTexto = buildResumenTexto(false);
    window.location.href = buildChannelReturnUrl(returnChannel, resumenTexto);
  };

  const handleEnviarConCanal = async (
    canal: "whatsapp" | "telegram" | "email" | "interactive"
  ) => {
    if (carritoItems.length === 0 || enviandoSolicitud) return;
    if (!nombreContacto.trim() || !emailContacto.trim() || !telefonoContacto.trim()) {
      setErrorSolicitud("Completa tu nombre, correo electrónico y teléfono para continuar.");
      return;
    }

    setEnviandoSolicitud(true);
    setCanalEnviando(canal);
    setErrorSolicitud(null);
    setMensajeConfirmacion(null);
    setAvisoPrecios(null);

    const resumenTexto = buildResumenTexto(canal === "interactive");

    try {
      const res = await fetch("/api/crm/artists/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: nombreContacto,
          email: emailContacto,
          phone: telefonoContacto,
          venueType: tipoSala,
          venueName: salaColaboradora,
          estimatedAudience: estimadoEspectadores.trim()
            ? Number(estimadoEspectadores)
            : null,
          eventCity: ciudadEvento,
          eventProvince: provinciaEvento,
          eventCountry: paisEvento,
          isTour: esGira,
          eventDate: esGira ? "" : fechaEvento,
          eventDateFrom: esGira ? fechaDesde : "",
          eventDateTo: esGira ? fechaHasta : "",
          notes: comentarios,
          preferredChannel: canal,
          externalRefId,
          artistIds: carritoItems.map((a) => a.id),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setErrorSolicitud(
          data?.error || "No se pudo registrar la solicitud. Revisa los datos e inténtalo de nuevo."
        );
        return;
      }

      setMensajeConfirmacion(
        data.message ||
          "Solicitud recibida correctamente. Nuestro equipo se pondrá en contacto contigo."
      );
      if (data.pricingPolicy?.notice) {
        setAvisoPrecios(data.pricingPolicy.notice);
      }
      setSolicitudEnviada(true);

      // Acción según el canal elegido
      if (canal === "whatsapp") {
        const waDigits = contactChannels.whatsappNumber.replace(/\D/g, "");
        window.open(
          `https://wa.me/${waDigits}?text=${encodeURIComponent(resumenTexto)}`,
          "_blank",
          "noopener,noreferrer"
        );
      } else if (canal === "telegram") {
        const tgUrl = contactChannels.telegramUrl.includes("t.me/")
          ? `${contactChannels.telegramUrl}?text=${encodeURIComponent(resumenTexto)}`
          : `https://t.me/share/url?url=${encodeURIComponent("https://soniqueteflamenco.com")}&text=${encodeURIComponent(resumenTexto)}`;
        window.open(tgUrl, "_blank", "noopener,noreferrer");
      } else if (canal === "email") {
        const subject = `Solicitud de artistas: ${carritoItems.map((a) => a.artisticName).join(", ")}`;
        window.location.href = `mailto:${contactChannels.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(resumenTexto)}`;
      } else if (canal === "interactive") {
        setPantallaCompleta(false);
        setTimeout(() => {
          triggerCrmChat(resumenTexto, true);
        }, 150);
      }

      setCarritoItems([]);
      setNombreContacto("");
      setEmailContacto("");
      setTelefonoContacto("");
      setTipoSala("");
      setSalaColaboradora("");
      setEstimadoEspectadores("");
      setCiudadEvento("");
      setProvinciaEvento("");
      setPaisEvento("España");
      setEsGira(false);
      setFechaEvento("");
      setFechaDesde("");
      setFechaHasta("");
      setComentarios("");
    } catch {
      setErrorSolicitud("Error de conexión al enviar la solicitud. Inténtalo de nuevo.");
    } finally {
      setEnviandoSolicitud(false);
      setCanalEnviando(null);
    }
  };

  const handleEnviarSolicitud = (e: React.FormEvent) => {
    e.preventDefault();
    void handleEnviarConCanal("email");
  };

  const getDisciplineLabel = (raw: string) =>
    DISCIPLINE_LABELS[raw.toLowerCase()] || raw;

  const normalizeExternalUrl = (
    raw?: string | null,
    platform?: "instagram" | "telegram" | "tiktok" | "web"
  ): string | null => {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
    const cleanHandle = trimmed.replace(/^@/, "");
    if (platform === "instagram") return `https://instagram.com/${cleanHandle}`;
    if (platform === "telegram") return `https://t.me/${cleanHandle}`;
    if (platform === "tiktok") return `https://tiktok.com/@${cleanHandle}`;
    return `https://${trimmed}`;
  };

  // Sanea el HTML de la biografía conservando solo etiquetas de formato seguras
  const sanitizeBiographyHtml = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    // Quita bloques peligrosos completos
    let safe = trimmed
      .replace(/<\s*(script|style|iframe|object|embed|form|input|textarea|button)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
      .replace(/<\s*(script|style|iframe|object|embed|form|input|textarea|button)[^>]*\/?>/gi, "");

    const allowedTags = new Set([
      "p",
      "br",
      "b",
      "strong",
      "i",
      "em",
      "u",
      "ul",
      "ol",
      "li",
      "h3",
      "h4",
      "blockquote",
      "a",
      "span",
    ]);

    safe = safe.replace(/<\/?([a-z0-9]+)(\s[^>]*)?>/gi, (match, tagName: string, attrs = "") => {
      const tag = tagName.toLowerCase();
      if (!allowedTags.has(tag)) return "";
      const isClosing = match.startsWith("</");
      if (isClosing) return `</${tag}>`;
      if (tag === "br") return "<br />";
      if (tag === "a") {
        const hrefMatch = attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
        const rawHref = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || "").trim();
        if (/^https?:\/\//i.test(rawHref) || /^mailto:/i.test(rawHref)) {
          const escapedHref = rawHref.replace(/"/g, "&quot;");
          return `<a href="${escapedHref}" target="_blank" rel="noopener noreferrer" class="text-[#800020] underline font-medium hover:text-[#5C0017]">`;
        }
        return "<span>";
      }
      return `<${tag}>`;
    });

    // Si no contiene ninguna etiqueta HTML de bloque, conserva saltos de línea
    if (!/<(p|ul|ol|li|h3|h4|blockquote|br)\b/i.test(safe)) {
      safe = safe.replace(/\n/g, "<br />");
    }
    return safe;
  };

  const getInitials = (name: string) =>
    name
      .replace(/[«»"']/g, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("");

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const markImageFailed = (url: string) => {
    setFailedImages((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  return (
    <div
      className={
        pantallaCompleta
          ? "fixed inset-0 z-50 flex flex-col bg-[#FAF7F2] text-[#1C1214] overflow-hidden"
          : "w-full rounded-2xl border border-[#C5A059]/35 bg-[#FAF7F2] text-[#1C1214] shadow-2xl overflow-hidden"
      }
    >
      {/* Cabecera estilo tienda integrada */}
      <div className="shrink-0 bg-gradient-to-r from-[#1A090C] via-[#3A0C16] to-[#1A090C] px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#C5A059]/35 shadow-md">
        <div className="flex items-center gap-2.5 sm:gap-3">
          {returnChannel ? (
            <button
              type="button"
              onClick={() => void handleFinalizarYVolverCanal()}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold text-white transition cursor-pointer shadow-sm ${
                returnChannel === "whatsapp"
                  ? "bg-[#157347] hover:bg-[#115E3A]"
                  : "bg-[#0088cc] hover:bg-[#0070a8]"
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                Volver a {returnChannel === "whatsapp" ? "WhatsApp" : "Telegram"}
              </span>
            </button>
          ) : standalone ? (
            <a
              href="/#itinerario"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C5A059]/60 bg-[#C5A059]/15 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#F0D79A] hover:bg-[#C5A059]/30 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a la web</span>
            </a>
          ) : pantallaCompleta ? (
            <button
              type="button"
              onClick={() => setPantallaCompleta(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C5A059]/60 bg-[#C5A059]/15 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#F0D79A] hover:bg-[#C5A059]/30 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver</span>
            </button>
          ) : null}
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/50 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#F0D79A]">
            <Sparkles className="w-3.5 h-3.5" />
            Elenco en directo
          </span>
          <h4 className="font-serif text-lg sm:text-xl font-bold text-white">
            Catálogo de Artistas
          </h4>
        </div>

        <div className="flex items-center gap-2">
          {!pantallaCompleta && (
            <button
              type="button"
              onClick={() => setPantallaCompleta(true)}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Pantalla completa
            </button>
          )}
          {vista !== "catalogo" && (
            <button
              type="button"
              onClick={() => {
                setVista("catalogo");
                setSolicitudEnviada(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Catálogo
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setVista("carrito");
              setSolicitudEnviada(false);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C5A059] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-[#1A090C] hover:bg-[#D4B36E] transition shadow-md cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Mi selección</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#1A090C] text-[#F0D79A] text-xs font-black">
              {carritoItems.length}
            </span>
          </button>
        </div>
      </div>

      {/* Cuerpo desplazable cuando está en pantalla completa */}
      <div
        className={
          pantallaCompleta
            ? "flex-1 overflow-y-auto w-full max-w-[1600px] mx-auto"
            : "w-full"
        }
      >

      {/* ================================================================= */}
      {/* VISTA 1: CATÁLOGO (Sidebar filtros + Rejilla paginada)            */}
      {/* ================================================================= */}
      {vista === "catalogo" && (
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Botón mostrar filtros en móvil y tableta */}
          <div className="lg:hidden mb-4">
            <button
              type="button"
              onClick={() => setMostrarFiltrosMovil((v) => !v)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#800020]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#5C0017] shadow-sm cursor-pointer"
            >
              <Filter className="w-4 h-4" />
              {mostrarFiltrosMovil ? "Ocultar filtros" : "Filtrar por Caché y Palos"}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] xl:grid-cols-[240px_1fr] 2xl:grid-cols-[260px_1fr] gap-6 items-start">
            {/* Menú lateral: Categorías de Caché y Palos */}
            <aside
              className={`${
                mostrarFiltrosMovil ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "hidden"
              } lg:block lg:space-y-5`}
            >
              {/* Bloque 1: Categorías de Caché */}
              <div className="rounded-xl overflow-hidden border border-stone-200 bg-white shadow-sm">
                <div className="bg-[#231014] px-4 py-2.5 text-sm font-bold text-[#F0D79A] tracking-wide">
                  Categoría de Caché
                </div>
                <div className="p-3.5 space-y-2 text-sm">
                  <label className="flex items-center gap-2.5 cursor-pointer hover:text-[#800020]">
                    <input
                      type="radio"
                      name="filtro-cache"
                      checked={categoriaSeleccionada === "todos"}
                      onChange={() => {
                        setCategoriaSeleccionada("todos");
                        setPaginaActual(1);
                      }}
                      className="accent-[#800020]"
                    />
                    <span className={categoriaSeleccionada === "todos" ? "font-bold text-[#800020]" : ""}>
                      Todos
                    </span>
                  </label>
                  {cacheCategories.map((cat) => (
                    <label
                      key={cat.id}
                      className="flex items-start gap-2.5 cursor-pointer hover:text-[#800020]"
                    >
                      <input
                        type="radio"
                        name="filtro-cache"
                        checked={categoriaSeleccionada === cat.id}
                        onChange={() => {
                          setCategoriaSeleccionada(cat.id);
                          setPaginaActual(1);
                        }}
                        className="mt-1 accent-[#800020]"
                      />
                      <span
                        className={
                          categoriaSeleccionada === cat.id
                            ? "font-bold text-[#800020]"
                            : "text-stone-700"
                        }
                      >
                        {cat.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Bloque 2: Palos Flamencos */}
              <div className="rounded-xl overflow-hidden border border-stone-200 bg-white shadow-sm">
                <div className="bg-[#231014] px-4 py-2.5 text-sm font-bold text-[#F0D79A] tracking-wide">
                  Palos Flamencos
                </div>
                <div className="p-3.5 space-y-2 text-sm max-h-80 overflow-y-auto">
                  <label className="flex items-center gap-2.5 cursor-pointer hover:text-[#800020]">
                    <input
                      type="radio"
                      name="filtro-palo"
                      checked={paloSeleccionado === "todos"}
                      onChange={() => {
                        setPaloSeleccionado("todos");
                        setPaginaActual(1);
                      }}
                      className="accent-[#800020]"
                    />
                    <span className={paloSeleccionado === "todos" ? "font-bold text-[#800020]" : ""}>
                      Todos
                    </span>
                  </label>
                  {palos.map((palo) => (
                    <label
                      key={palo.id}
                      className="flex items-center gap-2.5 cursor-pointer hover:text-[#800020]"
                    >
                      <input
                        type="radio"
                        name="filtro-palo"
                        checked={paloSeleccionado === palo.id}
                        onChange={() => {
                          setPaloSeleccionado(palo.id);
                          setPaginaActual(1);
                        }}
                        className="accent-[#800020]"
                      />
                      <span
                        className={
                          paloSeleccionado === palo.id
                            ? "font-bold text-[#800020]"
                            : "text-stone-700"
                        }
                      >
                        {palo.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            {/* Área principal: buscador, contador, paginación y tarjetas */}
            <div className="space-y-5">
              {/* Buscador rápido + paginación */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <form onSubmit={handleBuscar} className="flex items-center gap-2 w-full sm:max-w-sm">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={busquedaInput}
                      onChange={(e) => setBusquedaInput(e.target.value)}
                      placeholder="Buscar por nombre, ciudad o palo..."
                      className="w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#231014] hover:bg-[#3A0C16] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Buscar
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
                  <p className="text-xs sm:text-sm text-stone-700 font-medium">
                    Total encontrados: <strong className="text-[#800020]">{total}</strong>
                  </p>

                  {/* Paginación estilo tienda .NET */}
                  <div className="inline-flex flex-wrap items-center overflow-hidden rounded-lg border border-stone-300 bg-white text-xs sm:text-sm max-w-full">
                    <button
                      type="button"
                      disabled={paginaActual <= 1 || cargando}
                      onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Anterior
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                      <button
                        key={num}
                        type="button"
                        disabled={cargando}
                        onClick={() => setPaginaActual(num)}
                        className={`px-3 py-1.5 font-bold border-l border-stone-300 cursor-pointer ${
                          num === paginaActual
                            ? "bg-[#800020] text-white"
                            : "text-stone-700 hover:bg-stone-100"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={paginaActual >= totalPages || cargando}
                      onClick={() => setPaginaActual((p) => Math.min(totalPages, p + 1))}
                      className="px-3 py-1.5 font-medium text-stone-700 border-l border-stone-300 hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              </div>

              {cargando ? (
                <div className="rounded-xl border border-stone-200 bg-white p-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 mx-auto animate-spin text-[#800020]" />
                  <p className="text-sm text-stone-600">Cargando catálogo de artistas...</p>
                </div>
              ) : errorCarga ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-8 text-center space-y-3">
                  <p className="text-sm text-amber-950 font-medium">{errorCarga}</p>
                  <button
                    type="button"
                    onClick={cargarCatalogo}
                    className="rounded-lg bg-[#800020] px-4 py-2 text-xs font-bold text-white hover:bg-[#5C0017] cursor-pointer"
                  >
                    Reintentar
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="rounded-xl border border-stone-200 bg-white p-10 text-center space-y-3">
                  <p className="text-stone-600 font-medium">
                    No hay artistas que coincidan con los filtros seleccionados.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoriaSeleccionada("todos");
                      setPaloSeleccionado("todos");
                      setBusquedaInput("");
                      setBusquedaAplicada("");
                      setPaginaActual(1);
                    }}
                    className="rounded-lg bg-[#800020] px-4 py-2 text-xs font-bold text-white hover:bg-[#5C0017] cursor-pointer"
                  >
                    Ver todos los artistas
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
                  {items.map((artista) => {
                    const enCarrito = estaEnCarrito(artista.id);
                    const validImages = artista.images.filter((url) => !failedImages[url]);
                    const portada = validImages[0] || "";
                    return (
                      <article
                        key={artista.id}
                        className="rounded-xl border border-stone-200 bg-white overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col"
                      >
                        <div className="relative aspect-[4/3] bg-gradient-to-br from-[#2B0910] via-[#5C0017] to-[#1A090C] overflow-hidden flex items-center justify-center">
                          {portada ? (
                            <img
                              src={portada}
                              alt={artista.artisticName}
                              loading="lazy"
                              onError={() => markImageFailed(portada)}
                              className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-105"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-center px-4 space-y-2">
                              <div className="w-16 h-16 rounded-full border-2 border-[#C5A059]/70 bg-[#1A090C]/70 flex items-center justify-center font-serif text-2xl font-bold text-[#F0D79A] shadow-lg">
                                {getInitials(artista.artisticName)}
                              </div>
                              <span className="text-[11px] uppercase tracking-widest text-[#F0D79A]/85 font-semibold">
                                {getDisciplineLabel(artista.discipline)}
                              </span>
                            </div>
                          )}
                          <span className="absolute top-2 left-2 rounded-full bg-[#1A090C]/85 border border-[#C5A059]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#F0D79A]">
                            {artista.cacheCategoryName}
                          </span>
                          {artista.videos.length > 0 && (
                            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                              <Play className="w-3 h-3 text-[#F0D79A]" />
                              {artista.videos.length}
                            </span>
                          )}
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5 text-center">
                            <h5 className="font-serif text-base font-bold text-[#231014] leading-snug">
                              {artista.artisticName}
                            </h5>
                            <p className="text-xs font-medium text-[#800020] flex items-center justify-center gap-1">
                              <Music2 className="w-3 h-3" />
                              {getDisciplineLabel(artista.discipline)}
                            </p>
                            <p className="text-[11px] text-stone-500 flex items-center justify-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {artista.city}
                              {artista.countryName ? `, ${artista.countryName}` : ""}
                            </p>
                            <div className="flex flex-wrap justify-center gap-1 pt-1">
                              {(artista.palos.length > 0
                                ? artista.palos.map((p) => p.name)
                                : artista.styles || []
                              )
                                .slice(0, 3)
                                .map((paloNombre) => (
                                  <span
                                    key={paloNombre}
                                    className="rounded bg-[#FAF3E8] border border-[#C5A059]/30 px-1.5 py-0.5 text-[10px] font-medium text-[#5C3A14]"
                                  >
                                    {paloNombre}
                                  </span>
                                ))}
                            </div>
                          </div>

                          <div className="space-y-2 pt-2">
                            <button
                              type="button"
                              onClick={() => handleAgregarAlCarrito(artista)}
                              className={`w-full rounded-lg px-3 py-2 text-xs font-bold text-white transition cursor-pointer ${
                                enCarrito
                                  ? "bg-emerald-700 hover:bg-emerald-800"
                                  : "bg-[#157347] hover:bg-[#115E3A]"
                              }`}
                            >
                              {enCarrito ? "✓ En tu selección" : "Añadir a selección"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVerDetalle(artista)}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#231014] hover:bg-[#3A0C16] px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Ver detalle
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISTA 2: DETALLE DEL ARTISTA (Imágenes, ficha y matriz de vídeos) */}
      {/* ================================================================= */}
      {vista === "detalle" && artistaDetalle && (() => {
        const detalleValidImages = artistaDetalle.images.filter((url) => !failedImages[url]);
        const activeImg = detalleValidImages[imagenDetalleIdx] || detalleValidImages[0] || "";
        const landingHrefTop = normalizeExternalUrl(artistaDetalle.landingsoniquetecom, "web");

        return (
          <div className="p-4 sm:p-8 lg:p-10 bg-white space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Galería de imágenes */}
              <div className="space-y-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-stone-200 bg-gradient-to-br from-[#2B0910] via-[#5C0017] to-[#1A090C] shadow-md flex items-center justify-center">
                  {activeImg ? (
                    <>
                      <img
                        src={activeImg}
                        alt={artistaDetalle.artisticName}
                        onError={() => markImageFailed(activeImg)}
                        className="w-full h-full object-cover object-top"
                      />
                      <button
                        type="button"
                        onClick={() => setFotoAmpliadaOpen(true)}
                        className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-3 right-3 rounded-lg bg-[#1A090C]/85 hover:bg-[#1A090C] border border-[#C5A059]/60 px-3 py-1.5 text-xs font-bold text-[#F0D79A] shadow-lg backdrop-blur-xs transition cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        Ampliar foto
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center px-6 space-y-3">
                      <div className="w-24 h-24 rounded-full border-2 border-[#C5A059]/70 bg-[#1A090C]/70 flex items-center justify-center font-serif text-4xl font-bold text-[#F0D79A] shadow-xl">
                        {getInitials(artistaDetalle.artisticName)}
                      </div>
                      <p className="font-serif text-lg text-white font-semibold">
                        {artistaDetalle.artisticName}
                      </p>
                      <span className="text-xs uppercase tracking-widest text-[#F0D79A]/85">
                        {getDisciplineLabel(artistaDetalle.discipline)} · {artistaDetalle.city}
                      </span>
                    </div>
                  )}
                </div>

                {detalleValidImages.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {detalleValidImages.map((img, idx) => (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setImagenDetalleIdx(idx)}
                        className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer ${
                          idx === imagenDetalleIdx
                            ? "border-[#800020]"
                            : "border-transparent opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={img}
                          alt=""
                          onError={() => markImageFailed(img)}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Datos y acciones */}
              <div className="space-y-5">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#C5A059]">
                    Categoría: {artistaDetalle.cacheCategoryName}
                  </span>
                  <h4 className="font-serif text-2xl sm:text-4xl font-bold text-[#231014]">
                    {artistaDetalle.artisticName}
                  </h4>
                  <p className="text-sm font-medium text-[#800020]">
                    {getDisciplineLabel(artistaDetalle.discipline)} · {artistaDetalle.city}
                    {artistaDetalle.countryName ? `, ${artistaDetalle.countryName}` : ""}
                  </p>
                </div>

                {(artistaDetalle.palos.length > 0 || (artistaDetalle.styles?.length ?? 0) > 0) && (
                  <div className="rounded-xl bg-[#FAF7F2] border border-[#C5A059]/30 p-4 space-y-2">
                    <p className="text-xs uppercase tracking-widest font-bold text-[#5C3A14]">
                      Palos flamencos
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(artistaDetalle.palos.length > 0
                        ? artistaDetalle.palos.map((p) => p.name)
                        : artistaDetalle.styles || []
                      ).map((paloNombre) => (
                        <span
                          key={paloNombre}
                          className="rounded-full bg-white border border-[#C5A059]/45 px-3 py-1 text-xs font-semibold text-[#231014]"
                        >
                          {paloNombre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {artistaDetalle.groupFormation && (
                  <p className="text-xs sm:text-sm text-stone-700">
                    <strong className="text-[#231014]">Formación habitual:</strong>{" "}
                    {artistaDetalle.groupFormation}
                  </p>
                )}

                {artistaDetalle.leadGuitarist && (
                  <p className="text-xs sm:text-sm text-stone-700">
                    <strong className="text-[#231014]">Guitarrista titular:</strong>{" "}
                    {artistaDetalle.leadGuitarist}
                  </p>
                )}

                {/* Dato explícito de Landing Soniquete.com */}
                <p className="text-xs sm:text-sm text-stone-700">
                  <strong className="text-[#231014]">Landing Soniquete.com:</strong>{" "}
                  {landingHrefTop ? (
                    <a
                      href={landingHrefTop}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#800020] font-semibold underline hover:text-[#5C0017] break-all"
                    >
                      {artistaDetalle.landingsoniquetecom}
                    </a>
                  ) : (
                    <span className="text-stone-500 italic">Pendiente de asignar en el CRM</span>
                  )}
                </p>

                {artistaDetalle.admitegiraslatinoamerica && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-3 py-1 text-xs font-semibold text-amber-900">
                    <Globe className="w-3.5 h-3.5" />
                    Disponible para giras en Latinoamérica
                  </span>
                )}

                {artistaDetalle.biography && (
                  <div
                    className="text-sm text-stone-700 leading-relaxed space-y-2 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 [&_b]:font-bold [&_strong]:font-bold [&_h3]:font-serif [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#231014] [&_h4]:font-serif [&_h4]:font-bold [&_blockquote]:border-l-2 [&_blockquote]:border-[#C5A059] [&_blockquote]:pl-3 [&_blockquote]:italic"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeBiographyHtml(artistaDetalle.biography),
                    }}
                  />
                )}

                {/* Presencia Online, Redes Sociales y Contacto Directo */}
                {(() => {
                  const webHref = normalizeExternalUrl(artistaDetalle.websiteUrl, "web");
                  const landingHref = normalizeExternalUrl(artistaDetalle.landingsoniquetecom, "web");
                  const igHref = normalizeExternalUrl(artistaDetalle.instagramUrl, "instagram");
                  const ytHref = normalizeExternalUrl(artistaDetalle.youtubeChannelUrl, "web");
                  const fbHref = normalizeExternalUrl(artistaDetalle.facebookUrl, "web");
                  const tgHref = normalizeExternalUrl(artistaDetalle.telegramUrl, "telegram");
                  const ttHref = normalizeExternalUrl(artistaDetalle.tiktokUrl, "tiktok");
                  const waDigits = contactChannels.whatsappNumber.replace(/\D/g, "");
                  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
                    `Hola, me gustaría solicitar información sobre ${artistaDetalle.artisticName} del catálogo de artistas.`
                  )}`;

                  return (
                    <div className="rounded-xl border border-[#C5A059]/30 bg-[#FAF7F2] p-4 space-y-2.5">
                      <p className="text-xs uppercase tracking-widest font-bold text-[#5C3A14] flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5" />
                        Web, Redes Sociales y Contacto
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {webHref && (
                          <a
                            href={webHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-[#231014] hover:bg-stone-100 transition"
                          >
                            <Globe className="w-3.5 h-3.5 text-[#800020]" />
                            Web oficial
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </a>
                        )}
                        {landingHref && (
                          <a
                            href={landingHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C5A059]/60 bg-[#C5A059]/15 px-3 py-2 text-xs font-bold text-[#5C3A14] hover:bg-[#C5A059]/25 transition"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#800020]" />
                            Landing Soniquete
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </a>
                        )}
                        {igHref && (
                          <a
                            href={igHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] px-3 py-2 text-xs font-bold text-white hover:opacity-90 transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Instagram
                          </a>
                        )}
                        {ytHref && (
                          <a
                            href={ytHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#CC0000] hover:bg-[#AA0000] px-3 py-2 text-xs font-bold text-white transition"
                          >
                            <Play className="w-3.5 h-3.5" />
                            YouTube
                          </a>
                        )}
                        {fbHref && (
                          <a
                            href={fbHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1464CC] px-3 py-2 text-xs font-bold text-white transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Facebook
                          </a>
                        )}
                        {tgHref && (
                          <a
                            href={tgHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0088cc] hover:bg-[#0070a8] px-3 py-2 text-xs font-bold text-white transition"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Telegram
                          </a>
                        )}
                        {ttHref && (
                          <a
                            href={ttHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 hover:bg-black px-3 py-2 text-xs font-bold text-white transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            TikTok
                          </a>
                        )}
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#157347] hover:bg-[#115E3A] px-3 py-2 text-xs font-bold text-white transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  );
                })()}

                <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setVista("catalogo")}
                    className="w-full sm:flex-1 sm:min-w-[140px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#A82032] hover:bg-[#800020] px-5 py-3 text-sm font-bold text-white transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Volver
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAgregarAlCarrito(artistaDetalle)}
                    className="w-full sm:flex-1 sm:min-w-[180px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#157347] hover:bg-[#115E3A] px-5 py-3 text-sm font-bold text-white transition cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {estaEnCarrito(artistaDetalle.id)
                      ? "En tu selección"
                      : "Añadir a selección"}
                  </button>
                </div>
              </div>
            </div>

            {/* Matriz responsive de vídeos del artista (1 col móvil, 2 tablet, 3 portátil/PC, 4 pantallas grandes) */}
            {artistaDetalle.videos.length > 0 && (
              <div className="pt-6 border-t border-stone-200 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#800020] flex items-center gap-1.5">
                    <Play className="w-4 h-4" />
                    Vídeos del artista ({artistaDetalle.videos.length})
                  </h5>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
                  {artistaDetalle.videos.map((vid) => (
                    <div
                      key={vid.src}
                      className="rounded-xl overflow-hidden border border-stone-200 bg-black shadow-sm flex flex-col"
                    >
                      {vid.youtubeId ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${vid.youtubeId}`}
                          title={vid.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full aspect-video"
                        />
                      ) : (
                        <video
                          src={vid.src}
                          poster={vid.poster}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full aspect-video object-contain bg-black"
                        />
                      )}
                      <p className="bg-[#231014] px-3 py-2 text-xs text-[#F0D79A] font-medium line-clamp-2">
                        {vid.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ================================================================= */}
      {/* VISTA 3: CARRITO / RESUMEN DE SOLICITUD DE CONTRATACIÓN           */}
      {/* ================================================================= */}
      {vista === "carrito" && (
        <div className="p-4 sm:p-8 bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] 2xl:grid-cols-[1fr_400px] gap-6 items-start">
            {/* Listado de artistas seleccionados */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
                <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#231014]">
                  Artistas seleccionados ({carritoItems.length})
                </h4>
                <button
                  type="button"
                  onClick={() => setVista("catalogo")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#800020] hover:bg-[#5C0017] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                  Seguir viendo artistas
                </button>
              </div>

              {carritoItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-stone-300 bg-[#FAF7F2] p-10 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 mx-auto text-[#C5A059]" />
                  <p className="text-sm text-stone-600">
                    Todavía no has añadido ningún artista a tu selección.
                  </p>
                  <button
                    type="button"
                    onClick={() => setVista("catalogo")}
                    className="rounded-lg bg-[#231014] px-4 py-2 text-xs font-bold text-white hover:bg-[#3A0C16] cursor-pointer"
                  >
                    Explorar catálogo
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {carritoItems.map((artista) => {
                    const cartImg = artista.images.find((u) => !failedImages[u]) || "";
                    return (
                    <div
                      key={artista.id}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 rounded-xl border border-stone-200 bg-[#FAF7F2]/60 p-3"
                    >
                      {cartImg ? (
                        <img
                          src={cartImg}
                          alt={artista.artisticName}
                          onError={() => markImageFailed(cartImg)}
                          className="h-16 w-20 rounded-lg object-cover object-top shrink-0 border border-stone-200"
                        />
                      ) : (
                        <div className="h-16 w-20 rounded-lg shrink-0 border border-[#C5A059]/40 bg-gradient-to-br from-[#2B0910] via-[#5C0017] to-[#1A090C] flex items-center justify-center font-serif text-lg font-bold text-[#F0D79A]">
                          {getInitials(artista.artisticName)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5A059]">
                          {artista.cacheCategoryName}
                        </p>
                        <p className="font-serif text-base font-bold text-[#231014] truncate">
                          {artista.artisticName}
                        </p>
                        <p className="text-xs text-stone-600">
                          {getDisciplineLabel(artista.discipline)} · {artista.city}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuitarDelCarrito(artista.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Quitar
                      </button>
                    </div>
                  );
                  })}
                </div>
              )}
            </div>

            {/* Formulario de solicitud */}
            <form
              onSubmit={handleEnviarSolicitud}
              className="rounded-xl border border-[#C5A059]/35 bg-[#FAF7F2] p-5 space-y-3 shadow-sm"
            >
              <h5 className="font-serif text-lg font-bold text-[#231014]">
                Datos del evento
              </h5>

              {solicitudEnviada ? (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 space-y-2">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    Solicitud registrada
                  </div>
                  <p className="text-xs leading-relaxed">
                    {mensajeConfirmacion ||
                      "Solicitud recibida correctamente. Nuestro equipo revisará la disponibilidad y se pondrá en contacto contigo."}
                  </p>
                  {avisoPrecios && (
                    <p className="text-[11px] leading-relaxed text-emerald-800/90 border-t border-emerald-200 pt-2 flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{avisoPrecios}</span>
                    </p>
                  )}
                </div>
              ) : (
                <>
                  {errorSolicitud && (
                    <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800 font-medium">
                      {errorSolicitud}
                    </div>
                  )}
                  <input
                    required
                    type="text"
                    value={nombreContacto}
                    onChange={(e) => setNombreContacto(e.target.value)}
                    placeholder="Nombre y apellidos / Entidad"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  />
                  <input
                    required
                    type="email"
                    value={emailContacto}
                    onChange={(e) => setEmailContacto(e.target.value)}
                    placeholder="Correo electrónico"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  />
                  <input
                    required
                    type="tel"
                    value={telefonoContacto}
                    onChange={(e) => setTelefonoContacto(e.target.value)}
                    placeholder="Teléfono / WhatsApp"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  />
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={handleAbrirBuscadorSalas}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#C5A059] bg-white hover:bg-[#FAF3E8] px-3 py-2 text-xs font-bold text-[#5C3A14] shadow-2xs transition cursor-pointer"
                    >
                      <Building2 className="w-4 h-4 text-[#800020]" />
                      Buscar en salas colaboradoras
                    </button>
                    {salaColaboradora && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs text-amber-950">
                        <span className="truncate font-semibold">
                          Sala: {salaColaboradora}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSalaColaboradora("")}
                          className="text-amber-800 hover:text-red-700 cursor-pointer shrink-0"
                          title="Quitar sala"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <select
                    value={tipoSala}
                    onChange={(e) => setTipoSala(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  >
                    <option value="">Tipo de sala / espacio (opcional)</option>
                    {venueTypes.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {tipo}
                      </option>
                    ))}
                  </select>
                  <div className="relative">
                    <Users className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      min={1}
                      max={500000}
                      value={estimadoEspectadores}
                      onChange={(e) => setEstimadoEspectadores(e.target.value)}
                      placeholder="Estimado de número de espectadores (ej. 180)"
                      className="w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={ciudadEvento}
                      onChange={(e) => setCiudadEvento(e.target.value)}
                      placeholder="Ciudad"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                    />
                    <input
                      type="text"
                      value={provinciaEvento}
                      onChange={(e) => setProvinciaEvento(e.target.value)}
                      placeholder="Provincia / Estado"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                    />
                  </div>
                  <input
                    type="text"
                    value={paisEvento}
                    onChange={(e) => setPaisEvento(e.target.value)}
                    placeholder="País"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  />
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#231014] cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={esGira}
                      onChange={(e) => setEsGira(e.target.checked)}
                      className="size-4 accent-[#800020] rounded"
                    />
                    <span>Es una gira (indicar fecha desde y fecha hasta)</span>
                  </label>
                  {esGira ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <span className="text-[11px] font-medium text-stone-600 block">
                          Fecha desde
                        </span>
                        <input
                          type="date"
                          value={fechaDesde}
                          onChange={(e) => setFechaDesde(e.target.value)}
                          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] font-medium text-stone-600 block">
                          Fecha hasta
                        </span>
                        <input
                          type="date"
                          value={fechaHasta}
                          min={fechaDesde || undefined}
                          onChange={(e) => setFechaHasta(e.target.value)}
                          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <span className="text-[11px] font-medium text-stone-600 block">
                        Fecha del evento
                      </span>
                      <input
                        type="date"
                        value={fechaEvento}
                        onChange={(e) => setFechaEvento(e.target.value)}
                        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                      />
                    </div>
                  )}
                  <textarea
                    rows={3}
                    value={comentarios}
                    onChange={(e) => setComentarios(e.target.value)}
                    placeholder="Detalles del evento o consulta"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  />
                  <div className="space-y-2 pt-1">
                    {returnChannel && (
                      <button
                        type="button"
                        disabled={carritoItems.length === 0 || enviandoSolicitud}
                        onClick={() => void handleFinalizarYVolverCanal()}
                        className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold text-white shadow-md transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          returnChannel === "whatsapp"
                            ? "bg-[#157347] hover:bg-[#115E3A]"
                            : "bg-[#0088cc] hover:bg-[#0070a8]"
                        }`}
                      >
                        {returnChannel === "whatsapp" ? (
                          <MessageCircle className="w-4 h-4" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Finalizar selección y volver a{" "}
                        {returnChannel === "whatsapp" ? "WhatsApp" : "Telegram"}
                      </button>
                    )}
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C3A14]">
                      ¿Cómo prefieres continuar?
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={carritoItems.length === 0 || enviandoSolicitud}
                        onClick={() => void handleEnviarConCanal("whatsapp")}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#157347] hover:bg-[#115E3A] disabled:opacity-50 px-3 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        {canalEnviando === "whatsapp" ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <MessageCircle className="w-3.5 h-3.5" />
                        )}
                        Seguir por WhatsApp
                      </button>

                      <button
                        type="button"
                        disabled={carritoItems.length === 0 || enviandoSolicitud}
                        onClick={() => void handleEnviarConCanal("telegram")}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0088cc] hover:bg-[#0070a8] disabled:opacity-50 px-3 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        {canalEnviando === "telegram" ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        Seguir por Telegram
                      </button>

                      <button
                        type="button"
                        disabled={carritoItems.length === 0 || enviandoSolicitud}
                        onClick={() => void handleEnviarConCanal("email")}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#800020] hover:bg-[#5C0017] disabled:opacity-50 px-3 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        {canalEnviando === "email" ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Mail className="w-3.5 h-3.5" />
                        )}
                        Seguir por Email
                      </button>

                      <button
                        type="button"
                        disabled={carritoItems.length === 0 || enviandoSolicitud}
                        onClick={() => void handleEnviarConCanal("interactive")}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#231014] hover:bg-[#3A0C16] disabled:opacity-50 px-3 py-2.5 text-xs font-bold text-[#F0D79A] border border-[#C5A059]/40 transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        {canalEnviando === "interactive" ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Bot className="w-3.5 h-3.5" />
                        )}
                        Respuesta interactiva
                      </button>
                    </div>
                    <p className="text-[11px] leading-snug text-stone-600 flex items-start gap-1.5 pt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#800020] shrink-0 mt-0.5" />
                      <span>
                        En <strong>Respuesta interactiva</strong> informamos de disponibilidad y
                        formato sin dar precios. Los cachés solo se tratan tras verificar tu rol en el CRM.
                      </span>
                    </p>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
      </div>

      {/* Modal buscador de salas colaboradoras */}
      {modalSalasOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buscador de salas colaboradoras"
          onClick={() => setModalSalasOpen(false)}
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-2xl bg-white border border-[#C5A059]/40 shadow-2xl overflow-hidden"
          >
            <div className="bg-[#231014] px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[#F0D79A]">
                <Building2 className="w-4 h-4" />
                <h5 className="font-serif text-base sm:text-lg font-bold text-white">
                  Salas colaboradoras de soniqueteflamenco.com
                </h5>
              </div>
              <button
                type="button"
                aria-label="Cerrar buscador de salas"
                onClick={() => setModalSalasOpen(false)}
                className="text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-stone-200 bg-[#FAF7F2]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void cargarSalasColaboradoras(busquedaSalas);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={busquedaSalas}
                    onChange={(e) => setBusquedaSalas(e.target.value)}
                    placeholder="Buscar por nombre de sala, ciudad, provincia o tipo..."
                    className="w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#800020] hover:bg-[#5C0017] px-4 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer"
                >
                  Buscar
                </button>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {cargandoSalas ? (
                <div className="py-10 text-center space-y-2">
                  <Loader2 className="w-6 h-6 mx-auto animate-spin text-[#800020]" />
                  <p className="text-xs text-stone-600">Consultando salas colaboradoras...</p>
                </div>
              ) : salasColaboradoras.length === 0 ? (
                <p className="py-10 text-center text-sm text-stone-600">
                  No se encontraron salas colaboradoras con ese criterio.
                </p>
              ) : (
                salasColaboradoras.map((sala) => (
                  <div
                    key={sala.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#FAF7F2]/60 p-3.5 hover:border-[#C5A059] transition"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-serif text-base font-bold text-[#231014]">
                        {sala.name}
                      </p>
                      <p className="text-xs text-[#800020] font-medium">
                        {sala.kindLabel}
                        {sala.capacity ? ` · Aforo orientativo: ${sala.capacity} pers.` : ""}
                      </p>
                      <p className="text-xs text-stone-600">
                        {[sala.city, sala.province, sala.countryName].filter(Boolean).join(", ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSeleccionarSalaColaboradora(sala)}
                      className="shrink-0 rounded-lg bg-[#157347] hover:bg-[#115E3A] px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
                    >
                      Seleccionar sala
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Visor ampliado de la foto principal del artista (pantallas no móviles) */}
      {fotoAmpliadaOpen && artistaDetalle && (() => {
        const imgs = artistaDetalle.images.filter((url) => !failedImages[url]);
        const current = imgs[imagenDetalleIdx] || imgs[0];
        if (!current) return null;
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ampliada de ${artistaDetalle.artisticName}`}
            onClick={() => setFotoAmpliadaOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-sm"
          >
            <button
              type="button"
              aria-label="Cerrar foto ampliada"
              onClick={() => setFotoAmpliadaOpen(false)}
              className="absolute top-4 right-4 rounded-full bg-white/15 hover:bg-white/30 p-2.5 text-white transition cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {imgs.length > 1 && (
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={(e) => {
                  e.stopPropagation();
                  setImagenDetalleIdx((prev) => (prev - 1 + imgs.length) % imgs.length);
                }}
                className="absolute left-4 rounded-full bg-white/15 hover:bg-white/30 p-2.5 text-white transition cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full text-center space-y-3"
            >
              <img
                src={current}
                alt={artistaDetalle.artisticName}
                className="mx-auto max-h-[82vh] w-auto rounded-xl border border-[#C5A059]/45 object-contain shadow-2xl"
              />
              <p className="text-sm font-medium text-[#F0D79A]">
                {artistaDetalle.artisticName}
                {imgs.length > 1 ? ` (${imagenDetalleIdx + 1} / ${imgs.length})` : ""}
              </p>
            </div>

            {imgs.length > 1 && (
              <button
                type="button"
                aria-label="Foto siguiente"
                onClick={(e) => {
                  e.stopPropagation();
                  setImagenDetalleIdx((prev) => (prev + 1) % imgs.length);
                }}
                className="absolute right-4 rounded-full bg-white/15 hover:bg-white/30 p-2.5 text-white transition cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>
        );
      })()}

      {/* Modal de confirmación estilo tienda .NET */}
      {modalConfirmacion && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setModalConfirmacion(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl border border-[#C5A059]/30 space-y-4"
          >
            <button
              type="button"
              aria-label="Cerrar"
              onClick={() => setModalConfirmacion(false)}
              className="absolute top-3 right-3 text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-500" />
            <div className="space-y-1">
              <h5 className="font-serif text-xl font-bold text-[#231014]">
                Añadido a tu selección
              </h5>
              <p className="text-sm text-stone-600">
                ¿Deseas ir al resumen de solicitud?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setModalConfirmacion(false)}
                className="rounded-lg border border-stone-300 bg-white px-5 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalConfirmacion(false);
                  setVista("carrito");
                }}
                className="rounded-lg bg-[#800020] px-5 py-2 text-sm font-bold text-white hover:bg-[#5C0017] cursor-pointer"
              >
                Sí
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
