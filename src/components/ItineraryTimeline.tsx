"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Music, MapPin, Calendar, Clock, Utensils, CheckCircle, MessageSquare, Maximize2, X, Sparkles, PhoneCall, ArrowUpRight, Star, Play } from "lucide-react";
import { triggerCrmChat } from "@/components/ChatBubbleWidget";
import { triggerVapiCall } from "@/components/VapiCallModal";
import { isPorWassapEnabled, isPorVapiEnabled } from "@/lib/featureFlags";
import { fetchCrmServices, CrmService, CRM_API_BASE_URL } from "@/lib/crmServices";
import { FormattedTextWithLinks } from "@/components/FormattedTextWithLinks";
import ArtistasCatalogo from "@/components/ArtistasCatalogo";

interface TimelineDay {
    id: number;
    date: string;
    dayName: string;
    title: string;
    desc: string;
    events: {
        time?: string;
        title: string;
        description: string;
        type: "visit" | "concert" | "meal" | "transport";
        venue?: string;
    }[];
}

const ITIN_DATA: TimelineDay[] = [
    {
        id: 1,
        date: "CONTRATACIÓN DIRECTA CON ARTISTAS (EVENTOS FLAMENCOS)",
        dayName: "1. Artistas · Contratación Directa",
        title: "CONTRATACIÓN DIRECTA CON ARTISTAS (EVENTOS FLAMENCOS)",
        desc: "Promoción y contratación de eventos directa con el artista, a través de un canal ágil y sin intermediarios.",
        events: [
            {
                time: "Canal directo",
                title: "Web, Instagram, Telegram, WhatsApp y email",
                description: "Web, Instagram, Telegram, WhatsApp y email, sin intermediarios.",
                type: "visit",
                venue: "Sin intermediarios",
            },
            {
                time: "Condiciones claras",
                title: "Caché y condiciones del artista",
                description: "Caché según aforo, antelación, viaje, manutención y alojamiento.",
                type: "concert",
                venue: "Representación vigente",
            },
            {
                time: "Promoción y festivales",
                title: "Visibilidad y actuaciones",
                description: "Web, SEO, Meta y redes; actuación en nuestros festivales.",
                type: "concert",
                venue: "Festivales Soniquete",
            },
        ],
    },
    {
        id: 2,
        date: "CONTRATACIÓN ARTISTAS y REPRESENTANTE (EVENTOS FLAMENCOS)",
        dayName: "2. Representantes · Canal Profesional",
        title: "CONTRATACIÓN ARTISTAS Y REPRESENTANTE (EVENTOS FLAMENCOS)",
        desc: "Promoción y contratación de eventos a través del representante, que es nuestro único interlocutor cuando hay representación activa.",
        events: [
            {
                time: "Representante vigente",
                title: "Datos y condiciones acordadas",
                description: "Datos de los artistas, caché por aforo y condiciones acordadas.",
                type: "visit",
                venue: "Acuerdo profesional",
            },
            {
                time: "Diálogo exclusivo",
                title: "Único interlocutor",
                description: "Con representación activa, hablamos solo con el representante.",
                type: "concert",
                venue: "Canal directo B2B",
            },
            {
                time: "Promoción conjunta",
                title: "Visibilidad y festivales",
                description: "Web, SEO, Meta, redes y actuación en nuestros festivales.",
                type: "concert",
                venue: "Festivales Soniquete",
            },
        ],
    },
    {
        id: 3,
        date: "ESTOS SON NUESTROS ARTISTAS",
        dayName: "3. Estos son Nuestros Artistas · soniqueteflamenco.com",
        title: "ESTOS SON NUESTROS ARTISTAS",
        desc: "Conoce a los artistas flamencos de soniqueteflamenco.com: cante, baile, guitarra y percusión disponibles para eventos y festivales.",
        events: [],
    },
    {
        id: 4,
        date: "ARTISTAS DEL MES",
        dayName: "4. Artistas del Mes · Eventos Flamencos",
        title: "ARTISTAS DEL MES",
        desc: "Cada mes destacamos a uno o a varios artistas flamencos, activando un conjunto de acciones de difusión y promoción exclusivas para impulsar su carrera.",
        events: [
            {
                time: "Entrevista en directo",
                title: "Entrevista exclusiva",
                description: "Dos o tres preguntas en vídeo sobre su historia y sus proyectos.",
                type: "concert",
                venue: "En vídeo y en directo",
            },
            {
                time: "Difusión en redes",
                title: "Visibilidad multicanal",
                description: "Reels en Instagram, Facebook, Telegram y página propia en la web.",
                type: "visit",
                venue: "soniqueteflamenco.com",
            },
            {
                time: "Festivales",
                title: "Promoción y actuaciones",
                description: "Actuación para quienes contraten su web o una promoción especial.",
                type: "concert",
                venue: "Festivales Soniquete",
            },
        ],
    },
    {
        id: 5,
        date: "Conciertos en el Ateneo y Grandes Salas",
        dayName: "5. Grandes Aforos · Ateneo de Madrid",
        title: "CONCIERTOS FLAMENCOS EN EL ATENEO DE MADRID Y OTROS AFOROS GRANDES",
        desc: "Llevamos el flamenco a grandes escenarios de Madrid con festivales pensados para nuevos públicos.",
        events: [
            {
                time: "El Ateneo",
                title: "Grandes escenarios de Madrid",
                description: "Festivales en el Ateneo de Madrid y en auditorios de mayor aforo.",
                type: "concert",
                venue: "Ateneo de Madrid",
            },
            {
                time: "Reparto justo",
                title: "Entradas y derechos",
                description: "Entradas y derechos de grabación compartidos con los artistas.",
                type: "visit",
                venue: "Transparencia",
            },
            {
                time: "Difusión",
                title: "Audiencia y prensa",
                description: "Redes, publicidad digital, prensa y canales propios.",
                type: "concert",
                venue: "Canales Soniquete",
            },
        ],
    },
    {
        id: 6,
        date: "Trabajamos con todos (salas y tipos de organizaciones)",
        dayName: "6. Intermediación · Salas y Espacios",
        title: "CANAL DE INTERMEDIACIÓN CON SALAS Y ESPACIOS",
        desc: "Una red de espacios vigentes que reciben propuestas de artistas adaptadas a su aforo y a sus necesidades.",
        events: [
            {
                time: "Propuesta a medida",
                title: "Salas y espacios vigentes",
                description: "Artistas posibles, caché mínimo y máximo según aforo, días de antelación y condiciones de viaje, manutención y alojamiento.",
                type: "visit",
                venue: "Red Soniquete",
            },
            {
                time: "Promoción opcional",
                title: "Servicios para la sala",
                description: "Página web, canales propios, SEO, Meta y redes para asegurar una programación flamenca más sólida y constante.",
                type: "concert",
                venue: "Relación B2B",
            },
        ],
    },
    {
        id: 7,
        date: "Propuestas de Giras Latinoamérica",
        dayName: "7. Latinoamérica · Giras Internacionales",
        title: "GIRAS POR PAÍSES DE LATINOAMÉRICA",
        desc: "Exploramos la posibilidad de llevar a nuestros artistas al otro lado del Atlántico, siempre que el proyecto sea viable y justo.",
        events: [
            {
                time: "Gira por ciudades",
                title: "Rentabilidad en destino",
                description: "Varias ciudades de un mismo país para que el viaje sea rentable.",
                type: "concert",
                venue: "Latinoamérica",
            },
            {
                time: "Subvención o mecenas",
                title: "Apoyo institucional o privado",
                description: "Un gran festival con apoyo institucional o privado.",
                type: "visit",
                venue: "Festivales",
            },
            {
                time: "Mínimo garantizado",
                title: "Protección al artista",
                description: "Ningún artista debe perder dinero en la gira.",
                type: "concert",
                venue: "Acuerdo justo",
            },
        ],
    },
    {
        id: 8,
        date: "INICIATIVAS ESPECIALES",
        dayName: "8. Iniciativas Especiales · Proyectos Únicos",
        title: "CANAL DE INICIATIVAS ESPECIALES DE FLAMENCO",
        desc: "Creamos y coordinamos proyectos únicos que amplían la oferta flamenca: viajes, entrevistas, conferencias, homenajes, encuentros, obituarios y mucho más.",
        events: [
            {
                time: "Viajes flamencos",
                title: "Experiencias con historia",
                description: "Cuevas, peñas, festivales y escenarios con historia.",
                type: "visit",
                venue: "Lugares emblemáticos",
            },
            {
                time: "Memoria y homenajes",
                title: "Cultura y legado",
                description: "Conferencias, homenajes y obituarios respetuosos.",
                type: "concert",
                venue: "Legado flamenco",
            },
            {
                time: "Entradas",
                title: "Venta digital",
                description: "Promoción de eventos y venta de entradas en canales digitales.",
                type: "concert",
                venue: "Canales digitales",
            },
        ],
    },
    {
        id: 9,
        date: "",
        dayName: "",
        title: "",
        desc: "",
        events: [],
    },
];

interface ItineraryTimelineProps {
    videosExist: {
        "itinerario-1": boolean;
        "itinerario-2": boolean;
        "itinerario-3": boolean;
        "itinerario-4": boolean;
        "itinerario-5": boolean;
        "itinerario-6": boolean;
        "itinerario-7": boolean;
        "itinerario-8": boolean;
        "itinerario-9": boolean;
        resumen: boolean;
    };
}

const DAY_THUMBNAILS: { [key: number]: { src: string; caption: string } } = {
    1: {
        src: "/flyers/contratacion-directa-artistas.jpg",
        caption: "Contratación directa con artistas (eventos flamencos)"
    },
    2: {
        src: "/flyers/contratacion-representantes.jpg",
        caption: "Contratación artistas y representante (eventos flamencos)"
    },
    3: {
        src: "/flyers/artistas-del-mes.jpg",
        caption: "Estos son nuestros artistas"
    },
    4: {
        src: "/flyers/artistas-del-mes.jpg",
        caption: "Artistas del mes de soniqueteflamenco.com"
    },
    5: {
        src: "/flyers/ateneo-grandes-aforos.jpg",
        caption: "Conciertos flamencos en el Ateneo de Madrid"
    },
    6: {
        src: "/flyers/salas-y-espacios.jpg",
        caption: "Canal de intermediación con salas de flamenco"
    },
    7: {
        src: "/flyers/giras-latinoamerica.jpg",
        caption: "Giras de flamenco por Latinoamérica"
    },
    8: {
        src: "/flyers/iniciativas-especiales.jpg",
        caption: "Iniciativas especiales de flamenco"
    }
};

const DAY_OVERLAY_DETAILS: { [key: number]: { title: string; category: string; description: string; date: string } } = {
    1: {
        title: "Contratación directa con artistas (eventos flamencos)",
        category: "1. ARTISTAS · SIN INTERMEDIARIOS",
        description: "Promoción y contratación de eventos directa con el artista, a través de un canal ágil y sin intermediarios",
        date: "Canal directo"
    },
    2: {
        title: "Contratación artistas y representante (eventos flamencos)",
        category: "2. REPRESENTANTES · DIÁLOGO EXCLUSIVO",
        description: "Promoción y contratación de eventos a través del representante, que es nuestro único interlocutor cuando hay representación activa",
        date: "Canal B2B"
    },
    3: {
        title: "Estos son nuestros artistas",
        category: "3. ESTOS SON NUESTROS ARTISTAS",
        description: "Elenco de artistas flamencos de soniqueteflamenco.com",
        date: "Nuestros Artistas"
    },
    4: {
        title: "ARTISTAS DEL MES",
        category: "4. ARTISTAS DEL MES",
        description: "Cada mes destacamos a uno o a varios artistas flamencos con acciones de difusión y promoción exclusivas",
        date: "Artistas del Mes"
    },
    5: {
        title: "Conciertos en el Ateneo y Grandes Salas",
        category: "5. GRANDES AFOROS",
        description: "Llevamos el flamenco a grandes escenarios de Madrid con festivales pensados para nuevos públicos",
        date: "Grandes Aforos"
    },
    6: {
        title: "Trabajamos con todos (salas y tipos de organizaciones)",
        category: "6. INTERMEDIACIÓN",
        description: "Una red de espacios vigentes que reciben propuestas de artistas adaptadas a su aforo y a sus necesidades",
        date: "Red de Salas"
    },
    7: {
        title: "Propuestas de Giras Latinoamérica",
        category: "7. LATINOAMÉRICA",
        description: "Exploramos la posibilidad de llevar a nuestros artistas al otro lado del Atlántico, siempre que el proyecto sea viable y justo",
        date: "Giras Internacionales"
    },
    8: {
        title: "INICIATIVAS ESPECIALES",
        category: "8. INICIATIVAS ESPECIALES",
        description: "Creamos y coordinamos proyectos únicos que amplían la oferta flamenca",
        date: "Proyectos Únicos"
    }
};

const ITINERARY_VIDEOS: { [key: number]: { title: string; filePath: string; youtubeUrl?: string; isParticular?: boolean }[] } = {
    1: [
        { title: "Vídeo: contratación directa con artistas", filePath: "/videos/itinerario-1.mp4" }
    ],
    2: [
        { title: "Vídeo: el canal del representante", filePath: "/videos/itinerario-2.mp4" }
    ],
    3: [],
    4: [
        { title: "Vídeo: artistas del mes", filePath: "/videos/itinerario-3.mp4" }
    ],
    5: [
        { title: "Vídeo: el flamenco en grandes aforos", filePath: "/videos/itinerario-4.mp4" }
    ],
    6: [
        { title: "Vídeo: canal de intermediación con salas", filePath: "/videos/itinerario-5.mp4" }
    ],
    7: [
        { title: "Vídeo: giras por Latinoamérica", filePath: "/videos/itinerario-6.mp4" }
    ],
    8: [
        { title: "Vídeo: iniciativas especiales", filePath: "/videos/itinerario-7.mp4" }
    ],
    9: []
};

interface ActivityFlyer {
    title: string;
    imagePath: string;
}

const ACTIVITY_FLYERS: { [key: number]: ActivityFlyer[] } = {
    1: [
        { title: "Flyer Contratación directa con artistas", imagePath: "/flyers/contratacion-directa-artistas.jpg" }
    ],
    2: [
        { title: "Flyer Contratación a través representante", imagePath: "/flyers/contratacion-representantes.jpg" }
    ],
    3: [],
    4: [
        { title: "Flyer Artistas del mes", imagePath: "/flyers/artistas-del-mes.jpg" }
    ],
    5: [
        { title: "Flyer Conciertos en el Ateneo y Grandes Salas", imagePath: "/flyers/ateneo-grandes-aforos.jpg" }
    ],
    6: [
        { title: "Flyer Salas y espacios", imagePath: "/flyers/salas-y-espacios.jpg" }
    ],
    7: [
        { title: "Flyer Giras Latinoamérica", imagePath: "/flyers/giras-latinoamerica.jpg" }
    ],
    8: [
        { title: "Flyer Iniciativas especiales", imagePath: "/flyers/iniciativas-especiales.jpg" }
    ],
    9: []
};

const ACTIVITY_BOOKING_MESSAGES: { [key: number]: { title: string; subtitle: string; queryMessage: string } } = {
    1: {
        title: "Contratación directa con artistas (eventos flamencos)",
        subtitle: "Promoción y contratación de eventos directa con el artista, a través de un canal ágil y sin intermediarios.",
        queryMessage: "Hola, soy artista o representante y me gustaría información sobre la contratación directa con artistas en soniqueteflamenco.com."
    },
    2: {
        title: "Contratación artistas y representante (eventos flamencos)",
        subtitle: "Promoción y contratación de eventos a través del representante, único interlocutor cuando hay representación activa.",
        queryMessage: "Hola, soy representante de artistas y me gustaría información sobre el canal de representantes en soniqueteflamenco.com."
    },
    3: {
        title: "Estos son nuestros artistas",
        subtitle: "Consulta nuestro catálogo de artistas flamencos disponibles en soniqueteflamenco.com.",
        queryMessage: "Hola, me gustaría conocer más sobre los artistas de soniqueteflamenco.com."
    },
    4: {
        title: "Artistas del Mes",
        subtitle: "Artistas del mes, entrevistas exclusivas, difusión en redes y contratación de eventos flamencos.",
        queryMessage: "Hola, me gustaría consultar o contratar artistas y eventos flamencos en soniqueteflamenco.com."
    },
    5: {
        title: "Conciertos en el Ateneo y Grandes Salas",
        subtitle: "Festivales flamencos en el Ateneo de Madrid y auditorios de mayor aforo con reparto justo y difusión digital.",
        queryMessage: "Hola, me gustaría información sobre los conciertos flamencos en el Ateneo y grandes salas de soniqueteflamenco.com."
    },
    6: {
        title: "Canal de intermediación con salas y espacios",
        subtitle: "Propuestas de artistas adaptadas al aforo y necesidades de cada sala, teatro, peña o institución.",
        queryMessage: "Hola, represento a una sala o entidad y me gustaría información sobre el canal de intermediación de soniqueteflamenco.com."
    },
    7: {
        title: "Propuestas de Giras Latinoamérica",
        subtitle: "Giras por varias ciudades, subvenciones o mecenas y acuerdos justos con mínimo garantizado para los artistas.",
        queryMessage: "Hola, me gustaría información o proponer una gira de flamenco en Latinoamérica con soniqueteflamenco.com."
    },
    8: {
        title: "Canal de iniciativas especiales de flamenco",
        subtitle: "Viajes, entrevistas, conferencias, homenajes, encuentros, obituarios y promoción de entradas en canales digitales.",
        queryMessage: "Hola, me gustaría información o proponer una iniciativa especial de flamenco en soniqueteflamenco.com."
    }
};

export default function ItineraryTimeline({ videosExist }: ItineraryTimelineProps) {
    const [activeVideoIndexes, setActiveVideoIndexes] = useState<{ [key: number]: number }>({
        1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0
    });
    const [timelineMediaTypes, setTimelineMediaTypes] = useState<{ [key: number]: "completo" | "resumen" }>({
        1: "completo", 2: "completo", 3: "completo", 4: "completo", 5: "completo", 6: "completo", 7: "completo", 8: "completo", 9: "completo"
    });

    const [activeDay, setActiveDay] = useState(1);
    const [crmServices, setCrmServices] = useState<CrmService[]>([]);

    useEffect(() => {
        fetchCrmServices()
            .then((res) => {
                if (res?.services) {
                    setCrmServices(res.services);
                }
            })
            .catch((err) => console.warn("Could not load crm services in ItineraryTimeline:", err));
    }, []);

    const getMatchingService = (dayId: number): CrmService | undefined => {
        if (!crmServices || crmServices.length === 0) return undefined;
        switch (dayId) {
            case 1:
                return crmServices.find(s => s.name.toLowerCase().includes("contratacion") || s.name.toLowerCase().includes("contratación") || s.name.toLowerCase().includes("artista"));
            case 2:
                return crmServices.find(s => s.name.toLowerCase().includes("representante"));
            case 3:
                return crmServices.find(s => s.name.toLowerCase().includes("nuestros artistas"));
            case 4:
                return crmServices.find(s => s.name.toLowerCase().includes("artista del mes") || s.name.toLowerCase().includes("artistas del mes") || s.name.toLowerCase().includes("eventos flamencos"));
            case 5:
                return crmServices.find(s => s.name.toLowerCase().includes("ateneo") || s.name.toLowerCase().includes("grandes salas") || s.name.toLowerCase().includes("grandes aforos"));
            case 6:
                return crmServices.find(s => s.name.toLowerCase().includes("intermediacion") || s.name.toLowerCase().includes("intermediación") || s.name.toLowerCase().includes("salas"));
            case 7:
                return crmServices.find(s => s.name.toLowerCase().includes("latinoamerica") || s.name.toLowerCase().includes("latinoamérica") || s.name.toLowerCase().includes("gira"));
            case 8:
                return crmServices.find(s => s.name.toLowerCase().includes("iniciativas") || s.name.toLowerCase().includes("especiales"));
            case 9:
            default:
                return undefined;
        }
    };

    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash;
            if (hash.startsWith("#dia-")) {
                const dayNum = parseInt(hash.replace("#dia-", ""), 10);
                if (dayNum >= 1 && dayNum <= 9) {
                    setActiveDay(dayNum);
                    setTimeout(() => {
                        const el = document.getElementById("itinerario");
                        if (el) {
                            el.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                    }, 80);
                }
            }
        };

        handleHashChange();

        window.addEventListener("hashchange", handleHashChange);
        return () => window.removeEventListener("hashchange", handleHashChange);
    }, []);

    const [selectedModes, setSelectedModes] = useState<{ [key: number]: "summary" | "flyer" | "booking" }>({
        1: "summary",
        2: "summary",
        3: "summary",
        4: "summary",
        5: "summary",
        6: "summary",
        7: "summary",
        8: "summary",
        9: "summary"
    });

    const [activeFlyerIndexes, setActiveFlyerIndexes] = useState<{ [key: number]: number }>({
        1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0
    });

    const [modalFlyer, setModalFlyer] = useState<{ src: string; title: string } | null>(null);
    const [modalVideo, setModalVideo] = useState<{ src: string; poster?: string; title: string } | null>(null);

    const currentMode = selectedModes[activeDay] || "summary";

    const setMode = (dayId: number, mode: "summary" | "flyer" | "booking") => {
        setSelectedModes(prev => ({ ...prev, [dayId]: mode }));
    };

    const handleBookingTabClick = (dayId: number) => {
        setMode(dayId, "booking");
    };

    const handleVideoButtonClick = (dayId: number, videoSrc: string | null, title: string) => {
        setMode(dayId, "summary");
        if (videoSrc) {
            const slot = getMediaSlot(dayId);
            setModalVideo({
                src: videoSrc,
                poster: slot ? `/videos/itinerario-${slot}-poster.jpg` : undefined,
                title,
            });
            return;
        }
        const mediaEl = document.getElementById(`actividad-media-${dayId}`);
        if (mediaEl) {
            mediaEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    };

    const getMediaSlot = (dayId: number): number | null => {
        if (dayId === 1 || dayId === 2) return dayId;
        if (dayId >= 4 && dayId <= 8) return dayId - 1;
        return null;
    };

    const getVideoKey = (dayId: number): keyof ItineraryTimelineProps["videosExist"] | null => {
        const slot = getMediaSlot(dayId);
        return slot ? (`itinerario-${slot}` as keyof ItineraryTimelineProps["videosExist"]) : null;
    };

    const getVideoPath = (dayId: number): string | null => {
        const slot = getMediaSlot(dayId);
        return slot ? `/videos/itinerario-${slot}.mp4` : null;
    };

    return (
        <div className="max-w-7xl mx-auto">
            {/* Mobile Day Selector (Horizontal Scroll) */}
            <div className="flex sm:hidden overflow-x-auto pb-4 gap-2 scrollbar-none px-4 mb-4">
                {ITIN_DATA.map((day) => (
                    <button
                        key={day.id}
                        onClick={() => {
                            setActiveDay(day.id);
                        }}
                        className={`shrink-0 px-4 py-2 text-sm font-semibold rounded-full border transition-all ${activeDay === day.id
                            ? "bg-[#800020] text-white border-[#800020]"
                            : "bg-white text-[#1C1C1C]/75 border-stone-200"
                            }`}
                    >
                        {day.date ? `${day.id} (${day.date})` : `${day.id}`}
                    </button>
                ))}
            </div>

            {/* Desktop Day Selector (Tabs) */}
            <div className="hidden sm:grid sm:grid-cols-3 lg:grid-cols-9 border-b border-[#C5A059]/30 mb-8 px-4 sm:px-0 gap-2 text-center">
                {ITIN_DATA.map((day) => (
                    <button
                        key={day.id}
                        onClick={() => {
                            setActiveDay(day.id);
                        }}
                        className={`flex flex-col items-center justify-start pb-3 text-center border-b-2 text-sm transition-all focus:outline-none w-full ${activeDay === day.id
                            ? "border-[#800020] text-[#800020] font-bold"
                            : "border-transparent text-[#1C1C1C]/60 hover:text-[#800020]"
                            }`}
                    >
                        <span className="block font-serif text-base md:text-lg">{day.id}</span>
                        <span className="block text-[9px] md:text-[10px] uppercase tracking-wider mt-0.5 font-semibold leading-tight">{day.date}</span>
                    </button>
                ))}
            </div>

            {/* Selected Day Content with Split Layout */}
            {ITIN_DATA.map((day) => {
                if (day.id !== activeDay) return null;

                if (day.id === 9) {
                    return (
                        <div key={day.id} className="animate-fadeIn min-h-[240px] px-4 sm:px-0" />
                    );
                }

                const videoKey = getVideoKey(day.id);
                const hasVideo = videoKey ? videosExist?.[videoKey] : false;
                const thumb = DAY_THUMBNAILS[day.id];
                const matchingService = getMatchingService(day.id);

                const resolveMediaUrl = (url?: string | null) => {
                    if (!url) return null;
                    if (url.startsWith("http://") || url.startsWith("https://")) return url;
                    if (url.startsWith("/api/")) return `${CRM_API_BASE_URL}${url}`;
                    return url;
                };

                const crmVideoGeneral = resolveMediaUrl(matchingService?.videoUrl);
                const crmVideoParticular = resolveMediaUrl(matchingService?.videoParticularUrl);
                const localVideo = hasVideo ? getVideoPath(day.id) : null;
                const fallbackGeneral = ITINERARY_VIDEOS[day.id]?.[0]?.filePath || null;
                const generalVideo = crmVideoGeneral || localVideo || fallbackGeneral;

                const dayVideos: { title: string; src: string; isParticular?: boolean }[] = [];
                if (generalVideo) {
                    dayVideos.push({ title: "Vídeo General", src: generalVideo, isParticular: false });
                }
                if (crmVideoParticular) {
                    dayVideos.push({ title: "Vídeo Particular", src: crmVideoParticular, isParticular: true });
                } else if (ITINERARY_VIDEOS[day.id]?.length > 1) {
                    const fallbackPart = ITINERARY_VIDEOS[day.id].find(v => v.isParticular);
                    if (fallbackPart) {
                        dayVideos.push({ title: fallbackPart.title, src: fallbackPart.filePath, isParticular: true });
                    }
                }

                const activeVIdx = activeVideoIndexes[day.id] || 0;
                const currentVideoObj = dayVideos[activeVIdx] || dayVideos[0] || null;
                const effectiveVideoSrc = currentVideoObj?.src || null;

                return (
                    <div key={day.id} className="animate-fadeIn space-y-8 px-4 sm:px-0">
                        {day.id === 1 && (
                            <div className="relative w-full overflow-hidden rounded-2xl border border-[#C5A059]/35 shadow-2xl min-h-[420px] sm:min-h-[460px] flex items-center justify-center bg-[#120709]">
                                <img
                                    src="/flyers/contratacion-directa-artistas.jpg"
                                    alt="Artistas Flamencos - Contratación directa sin intermediarios"
                                    className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.65] contrast-[1.05]"
                                    loading="eager"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#120709]/95 via-[#120709]/65 to-[#120709]/45 pointer-events-none" />
                                <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-10 py-10 sm:py-12 flex flex-col items-center text-center">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F0B0E]/85 backdrop-blur-md border border-[#C5A059]/50 text-[#E5C378] text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-4 shadow-lg">
                                        <Music className="w-3.5 h-3.5 text-[#D4AF37]" />
                                        <span>1. Artistas · soniqueteflamenco.com</span>
                                    </div>
                                    <h3 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                                        Contratación directa con artistas (eventos flamencos)
                                    </h3>
                                    <p className="font-serif italic text-base sm:text-2xl text-[#E5C378] mt-3 max-w-3xl font-light">
                                        «Promoción y contratación de eventos directa con el artista, a través de un canal ágil y sin intermediarios.»
                                    </p>
                                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-stone-100 font-medium">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-[#C5A059]/35 text-[#E5C378] font-bold">
                                            ♪ Canal directo
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Web, Instagram, Telegram, WhatsApp y email
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Condiciones claras según aforo
                                        </span>
                                    </div>
                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleBookingTabClick(day.id)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#B38D45] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#1A0B0D] font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-xl hover:scale-[1.02] transition cursor-pointer"
                                        >
                                            <Sparkles className="w-4 h-4 fill-current" />
                                            <span>Contactar ahora</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVideoButtonClick(day.id, effectiveVideoSrc, day.title || day.date)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#800020]/90 hover:bg-[#800020] text-white border border-[#C5A059]/60 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                                        >
                                            <Play className="w-4 h-4 text-[#E5C378] fill-current" />
                                            <span>Ver vídeo de la actividad</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModalFlyer({ src: "/flyers/contratacion-directa-artistas.jpg", title: "Artistas Flamencos - Contratación directa" })}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-[#C5A059]/40 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition cursor-pointer"
                                        >
                                            <Maximize2 className="w-4 h-4 text-[#D4AF37]" />
                                            <span>Ver flyer</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {day.id === 2 && (
                            <div className="relative w-full overflow-hidden rounded-2xl border border-[#C5A059]/35 shadow-2xl min-h-[420px] sm:min-h-[460px] flex items-center justify-center bg-[#120709]">
                                <img
                                    src="/flyers/contratacion-representantes.jpg"
                                    alt="El canal del representante de artistas flamencos"
                                    className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.65] contrast-[1.05]"
                                    loading="eager"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#120709]/95 via-[#120709]/65 to-[#120709]/45 pointer-events-none" />
                                <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-10 py-10 sm:py-12 flex flex-col items-center text-center">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F0B0E]/85 backdrop-blur-md border border-[#C5A059]/50 text-[#E5C378] text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-4 shadow-lg">
                                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                                        <span>2. Representantes · soniqueteflamenco.com</span>
                                    </div>
                                    <h3 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                                        Contratación artistas y representante (eventos flamencos)
                                    </h3>
                                    <p className="font-serif italic text-base sm:text-2xl text-[#E5C378] mt-3 max-w-3xl font-light">
                                        «Promoción y contratación de eventos a través del representante, que es nuestro único interlocutor cuando hay representación activa.»
                                    </p>
                                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-stone-100 font-medium">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-[#C5A059]/35 text-[#E5C378] font-bold">
                                            ◆ Representante vigente
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Diálogo exclusivo
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Promoción conjunta y festivales
                                        </span>
                                    </div>
                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleBookingTabClick(day.id)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#B38D45] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#1A0B0D] font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-xl hover:scale-[1.02] transition cursor-pointer"
                                        >
                                            <Sparkles className="w-4 h-4 fill-current" />
                                            <span>Contactar ahora</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVideoButtonClick(day.id, effectiveVideoSrc, day.title || day.date)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#800020]/90 hover:bg-[#800020] text-white border border-[#C5A059]/60 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                                        >
                                            <Play className="w-4 h-4 text-[#E5C378] fill-current" />
                                            <span>Ver vídeo de la actividad</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModalFlyer({ src: "/flyers/contratacion-representantes.jpg", title: "El canal del representante de artistas flamencos" })}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-[#C5A059]/40 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition cursor-pointer"
                                        >
                                            <Maximize2 className="w-4 h-4 text-[#D4AF37]" />
                                            <span>Ver flyer</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {day.id === 3 && (
                            <div className="space-y-8">
                                <div className="relative w-full overflow-hidden rounded-2xl border border-[#C5A059]/35 shadow-2xl min-h-[340px] sm:min-h-[380px] flex items-center justify-center bg-[#120709]">
                                    <img
                                        src="/flyers/artistas-del-mes.jpg"
                                        alt="Nuestros Artistas de soniqueteflamenco.com"
                                        className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.65] contrast-[1.05]"
                                        loading="eager"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#120709]/95 via-[#120709]/65 to-[#120709]/45 pointer-events-none" />
                                    <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-10 py-10 sm:py-12 flex flex-col items-center text-center">
                                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F0B0E]/85 backdrop-blur-md border border-[#C5A059]/50 text-[#E5C378] text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-4 shadow-lg">
                                            <Star className="w-3.5 h-3.5 text-[#D4AF37]" />
                                            <span>3. Estos son nuestros artistas · soniqueteflamenco.com</span>
                                        </div>
                                        <h3 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                                            Estos son nuestros artistas
                                        </h3>
                                        <p className="font-serif italic text-base sm:text-2xl text-[#E5C378] mt-3 max-w-3xl font-light">
                                            «Conoce al elenco de artistas flamencos de soniqueteflamenco.com disponibles para eventos, tablaos y festivales.»
                                        </p>
                                        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                                            <button
                                                type="button"
                                                onClick={() => handleBookingTabClick(day.id)}
                                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#B38D45] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#1A0B0D] font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-xl hover:scale-[1.02] transition cursor-pointer"
                                            >
                                                <Sparkles className="w-4 h-4 fill-current" />
                                                <span>Contactar ahora</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <ArtistasCatalogo />
                            </div>
                        )}

                        {day.id === 4 && (
                            <div className="relative w-full overflow-hidden rounded-2xl border border-[#C5A059]/35 shadow-2xl min-h-[420px] sm:min-h-[460px] flex items-center justify-center bg-[#120709]">
                                <img
                                    src="/flyers/artistas-del-mes.jpg"
                                    alt="Artistas del mes de soniqueteflamenco.com"
                                    className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.65] contrast-[1.05]"
                                    loading="eager"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#120709]/95 via-[#120709]/65 to-[#120709]/45 pointer-events-none" />
                                <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-10 py-10 sm:py-12 flex flex-col items-center text-center">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F0B0E]/85 backdrop-blur-md border border-[#C5A059]/50 text-[#E5C378] text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-4 shadow-lg">
                                        <Star className="w-3.5 h-3.5 text-[#D4AF37]" />
                                        <span>4. Artistas del Mes · soniqueteflamenco.com</span>
                                    </div>
                                    <h3 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                                        Artistas del Mes
                                    </h3>
                                    <p className="font-serif italic text-base sm:text-2xl text-[#E5C378] mt-3 max-w-3xl font-light">
                                        «Cada mes destacamos a uno o a varios artistas flamencos, activando un conjunto de acciones de difusión y promoción exclusivas para impulsar su carrera.»
                                    </p>
                                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-stone-100 font-medium">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-[#C5A059]/35 text-[#E5C378] font-bold">
                                            ★ Entrevista en directo
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Difusión en redes
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Festivales Soniquete
                                        </span>
                                    </div>
                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleBookingTabClick(day.id)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#B38D45] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#1A0B0D] font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-xl hover:scale-[1.02] transition cursor-pointer"
                                        >
                                            <Sparkles className="w-4 h-4 fill-current" />
                                            <span>Contactar ahora</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVideoButtonClick(day.id, effectiveVideoSrc, day.title || day.date)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#800020]/90 hover:bg-[#800020] text-white border border-[#C5A059]/60 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                                        >
                                            <Play className="w-4 h-4 text-[#E5C378] fill-current" />
                                            <span>Ver vídeo de la actividad</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModalFlyer({ src: "/flyers/artistas-del-mes.jpg", title: "Artistas del mes de soniqueteflamenco.com" })}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-[#C5A059]/40 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition cursor-pointer"
                                        >
                                            <Maximize2 className="w-4 h-4 text-[#D4AF37]" />
                                            <span>Ver flyer</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {day.id === 5 && (
                            <div className="relative w-full overflow-hidden rounded-2xl border border-[#C5A059]/35 shadow-2xl min-h-[420px] sm:min-h-[460px] flex items-center justify-center bg-[#120709]">
                                <img
                                    src="/flyers/ateneo-grandes-aforos.jpg"
                                    alt="Conciertos flamencos en el Ateneo de Madrid y otros aforos grandes"
                                    className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.65] contrast-[1.05]"
                                    loading="eager"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#120709]/95 via-[#120709]/65 to-[#120709]/45 pointer-events-none" />
                                <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-10 py-10 sm:py-12 flex flex-col items-center text-center">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F0B0E]/85 backdrop-blur-md border border-[#C5A059]/50 text-[#E5C378] text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-4 shadow-lg">
                                        <Music className="w-3.5 h-3.5 text-[#D4AF37]" />
                                        <span>5. Grandes Aforos · soniqueteflamenco.com</span>
                                    </div>
                                    <h3 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                                        Conciertos en el Ateneo y Grandes Salas
                                    </h3>
                                    <p className="font-serif italic text-base sm:text-2xl text-[#E5C378] mt-3 max-w-3xl font-light">
                                        «Llevamos el flamenco a grandes escenarios de Madrid con festivales pensados para nuevos públicos.»
                                    </p>
                                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-stone-100 font-medium">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-[#C5A059]/35 text-[#E5C378] font-bold">
                                            ✸ El Ateneo
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Reparto justo
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Difusión y prensa
                                        </span>
                                    </div>
                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleBookingTabClick(day.id)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#B38D45] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#1A0B0D] font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-xl hover:scale-[1.02] transition cursor-pointer"
                                        >
                                            <Sparkles className="w-4 h-4 fill-current" />
                                            <span>Contactar ahora</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVideoButtonClick(day.id, effectiveVideoSrc, day.title || day.date)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#800020]/90 hover:bg-[#800020] text-white border border-[#C5A059]/60 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                                        >
                                            <Play className="w-4 h-4 text-[#E5C378] fill-current" />
                                            <span>Ver vídeo de la actividad</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModalFlyer({ src: "/flyers/ateneo-grandes-aforos.jpg", title: "Conciertos flamencos en el Ateneo de Madrid" })}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-[#C5A059]/40 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition cursor-pointer"
                                        >
                                            <Maximize2 className="w-4 h-4 text-[#D4AF37]" />
                                            <span>Ver flyer</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {day.id === 6 && (
                            <div className="relative w-full overflow-hidden rounded-2xl border border-[#C5A059]/35 shadow-2xl min-h-[420px] sm:min-h-[460px] flex items-center justify-center bg-[#120709]">
                                <img
                                    src="/flyers/salas-y-espacios.jpg"
                                    alt="Canal de intermediación con salas y espacios"
                                    className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.65] contrast-[1.05]"
                                    loading="eager"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#120709]/95 via-[#120709]/65 to-[#120709]/45 pointer-events-none" />
                                <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-10 py-10 sm:py-12 flex flex-col items-center text-center">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F0B0E]/85 backdrop-blur-md border border-[#C5A059]/50 text-[#E5C378] text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-4 shadow-lg">
                                        <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                                        <span>6. Intermediación · soniqueteflamenco.com</span>
                                    </div>
                                    <h3 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                                        Trabajamos con todos (salas y tipos de organizaciones)
                                    </h3>
                                    <p className="font-serif italic text-base sm:text-2xl text-[#E5C378] mt-3 max-w-3xl font-light">
                                        «Una red de espacios vigentes que reciben propuestas de artistas adaptadas a su aforo y a sus necesidades.»
                                    </p>
                                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-stone-100 font-medium">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-[#C5A059]/35 text-[#E5C378] font-bold">
                                            ❖ Salas y tablaos
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Teatros, peñas y ateneos
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Administraciones y festivales
                                        </span>
                                    </div>
                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleBookingTabClick(day.id)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#B38D45] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#1A0B0D] font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-xl hover:scale-[1.02] transition cursor-pointer"
                                        >
                                            <Sparkles className="w-4 h-4 fill-current" />
                                            <span>Contactar ahora</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVideoButtonClick(day.id, effectiveVideoSrc, day.title || day.date)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#800020]/90 hover:bg-[#800020] text-white border border-[#C5A059]/60 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                                        >
                                            <Play className="w-4 h-4 text-[#E5C378] fill-current" />
                                            <span>Ver vídeo de la actividad</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModalFlyer({ src: "/flyers/salas-y-espacios.jpg", title: "Canal de intermediación con salas y espacios" })}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-[#C5A059]/40 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition cursor-pointer"
                                        >
                                            <Maximize2 className="w-4 h-4 text-[#D4AF37]" />
                                            <span>Ver flyer</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {day.id === 7 && (
                            <div className="relative w-full overflow-hidden rounded-2xl border border-[#C5A059]/35 shadow-2xl min-h-[420px] sm:min-h-[460px] flex items-center justify-center bg-[#120709]">
                                <img
                                    src="/flyers/giras-latinoamerica.jpg"
                                    alt="Giras de flamenco por países de Latinoamérica"
                                    className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.65] contrast-[1.05]"
                                    loading="eager"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#120709]/95 via-[#120709]/65 to-[#120709]/45 pointer-events-none" />
                                <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-10 py-10 sm:py-12 flex flex-col items-center text-center">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F0B0E]/85 backdrop-blur-md border border-[#C5A059]/50 text-[#E5C378] text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-4 shadow-lg">
                                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                                        <span>7. Latinoamérica · soniqueteflamenco.com</span>
                                    </div>
                                    <h3 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                                        Propuestas de Giras Latinoamérica
                                    </h3>
                                    <p className="font-serif italic text-base sm:text-2xl text-[#E5C378] mt-3 max-w-3xl font-light">
                                        «Exploramos la posibilidad de llevar a nuestros artistas al otro lado del Atlántico, siempre que el proyecto sea viable y justo.»
                                    </p>
                                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-stone-100 font-medium">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-[#C5A059]/35 text-[#E5C378] font-bold">
                                            ✈ Gira por ciudades
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Subvención o mecenas
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Mínimo garantizado
                                        </span>
                                    </div>
                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleBookingTabClick(day.id)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#B38D45] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#1A0B0D] font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-xl hover:scale-[1.02] transition cursor-pointer"
                                        >
                                            <Sparkles className="w-4 h-4 fill-current" />
                                            <span>Contactar ahora</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVideoButtonClick(day.id, effectiveVideoSrc, day.title || day.date)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#800020]/90 hover:bg-[#800020] text-white border border-[#C5A059]/60 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                                        >
                                            <Play className="w-4 h-4 text-[#E5C378] fill-current" />
                                            <span>Ver vídeo de la actividad</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModalFlyer({ src: "/flyers/giras-latinoamerica.jpg", title: "Giras de flamenco por Latinoamérica" })}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-[#C5A059]/40 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition cursor-pointer"
                                        >
                                            <Maximize2 className="w-4 h-4 text-[#D4AF37]" />
                                            <span>Ver flyer</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {day.id === 8 && (
                            <div className="relative w-full overflow-hidden rounded-2xl border border-[#C5A059]/35 shadow-2xl min-h-[420px] sm:min-h-[460px] flex items-center justify-center bg-[#120709]">
                                <img
                                    src="/flyers/iniciativas-especiales.jpg"
                                    alt="Canal de iniciativas especiales de flamenco"
                                    className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.65] contrast-[1.05]"
                                    loading="eager"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#120709]/95 via-[#120709]/65 to-[#120709]/45 pointer-events-none" />
                                <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-10 py-10 sm:py-12 flex flex-col items-center text-center">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1F0B0E]/85 backdrop-blur-md border border-[#C5A059]/50 text-[#E5C378] text-[11px] sm:text-xs font-bold uppercase tracking-widest mb-4 shadow-lg">
                                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                                        <span>8. Iniciativas Especiales · soniqueteflamenco.com</span>
                                    </div>
                                    <h3 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md leading-tight">
                                        INICIATIVAS ESPECIALES
                                    </h3>
                                    <p className="font-serif italic text-base sm:text-2xl text-[#E5C378] mt-3 max-w-3xl font-light">
                                        «Creamos y coordinamos proyectos únicos que amplían la oferta flamenca: viajes, entrevistas, conferencias, homenajes, encuentros, obituarios y mucho más.»
                                    </p>
                                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-stone-100 font-medium">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-[#C5A059]/35 text-[#E5C378] font-bold">
                                            ✺ Viajes flamencos
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Memoria y homenajes
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/15">
                                            Venta de entradas
                                        </span>
                                    </div>
                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleBookingTabClick(day.id)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#B38D45] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#1A0B0D] font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-xl hover:scale-[1.02] transition cursor-pointer"
                                        >
                                            <Sparkles className="w-4 h-4 fill-current" />
                                            <span>Contactar ahora</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVideoButtonClick(day.id, effectiveVideoSrc, day.title || day.date)}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#800020]/90 hover:bg-[#800020] text-white border border-[#C5A059]/60 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                                        >
                                            <Play className="w-4 h-4 text-[#E5C378] fill-current" />
                                            <span>Ver vídeo de la actividad</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModalFlyer({ src: "/flyers/iniciativas-especiales.jpg", title: "Iniciativas especiales de flamenco" })}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-[#C5A059]/40 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition cursor-pointer"
                                        >
                                            <Maximize2 className="w-4 h-4 text-[#D4AF37]" />
                                            <span>Ver flyer</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                        {/* LEFT COLUMN: Vertical event timeline (col-span-7) */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Day Header */}
                            <div className="border-l-4 border-[#800020] pl-4 sm:pl-6 py-1 bg-gradient-to-r from-[#FAF9F6] to-transparent rounded-r-md">
                                <span className="text-[#C5A059] font-serif italic text-sm uppercase tracking-wider block">
                                    {day.dayName}
                                </span>
                                <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 mt-1 whitespace-pre-wrap">
                                    {day.title}
                                </h3>
                                {day.desc && (
                                    <p className="text-stone-600 mt-2 text-sm italic leading-relaxed">
                                        "{day.desc}"
                                    </p>
                                )}
                            </div>

                            {matchingService?.textoespecifico && (
                                <div className="rounded-xl border border-amber-300 bg-amber-50/95 p-3.5 text-xs text-amber-950 shadow-2xs leading-relaxed whitespace-pre-line">
                                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-amber-900 mb-1 flex items-center gap-1.5">
                                        <span>📌</span> Información Específica Actualizada:
                                    </span>
                                    <FormattedTextWithLinks text={matchingService.textoespecifico} />
                                </div>
                            )}

                            {matchingService?.editions && matchingService.editions.length > 0 && (
                                <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-3.5 space-y-2.5">
                                    <div className="text-[11px] font-bold text-purple-950 flex items-center justify-between">
                                        <span className="flex items-center gap-1.5 font-serif">
                                            <span>📢</span> Próximas Convocatorias y Fechas:
                                        </span>
                                        <span className="text-[10px] text-purple-700 font-sans font-medium">
                                            {matchingService.editions.length} disponible(s)
                                        </span>
                                    </div>
                                    <div className="space-y-2">
                                        {matchingService.editions.map((ed) => (
                                            <div key={ed.id} className="rounded-lg bg-white p-2.5 border border-purple-100 shadow-2xs space-y-1.5 text-xs">
                                                <div className="flex flex-wrap items-center justify-between gap-1">
                                                    <span className="font-semibold text-stone-900">
                                                        {ed.title || (ed.isDateDefinite && ed.startsAt ? new Date(ed.startsAt).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) : (ed.tentativeDateText || "Fecha por determinar"))}
                                                    </span>
                                                    <span className="text-[11px] font-bold text-purple-900 bg-purple-100 px-2 py-0.5 rounded">
                                                        {ed.isPriceDefinite && ed.price ? `${ed.price} €` : (ed.tentativePriceText || "Precio a consultar")}
                                                    </span>
                                                </div>
                                                {ed.minParticipants && (
                                                    <div className="text-[11px] text-stone-600 flex items-center justify-between">
                                                        <span>Quórum: <strong>{ed.enrolledCount ?? 0} / {ed.minParticipants} plazas mínimas</strong></span>
                                                        {ed.quorumReached ? (
                                                            <span className="text-emerald-700 font-bold text-[10px]">✅ Quórum alcanzado</span>
                                                        ) : (
                                                            <span className="text-amber-700 font-medium text-[10px]">⏳ Sujeto a quórum mínimo</span>
                                                        )}
                                                    </div>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => handleBookingTabClick(day.id)}
                                                    className="w-full py-1.5 px-2 bg-purple-700 hover:bg-purple-800 text-white rounded-md text-[11px] font-bold tracking-wide transition flex items-center justify-center gap-1 cursor-pointer"
                                                >
                                                    <Calendar className="w-3 h-3" /> Solicitar Reserva Provisional
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {day.id === 1 && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-[#eee3d2] rounded-2xl p-6 sm:p-8 shadow-sm text-sm sm:text-base text-[#2b2b2b] leading-relaxed space-y-4">
                                        <p>
                                            <strong>Soniqueteflamenco</strong> recibe solicitudes directas de artistas por la web, Instagram, Telegram y WhatsApp, y abre un canal de contacto con quienes quieren trabajar con soniqueteflamenco.com. Junto al artista se revisan sus condiciones: caché mínimo y máximo según aforo, días de antelación, viaje, manutención y alojamiento. Con el acuerdo, el artista pasa a ser su propio representante vigente.
                                        </p>
                                        <p>
                                            Mantenemos con cada artista un canal directo por WhatsApp, Telegram, email o web, le damos visibilidad con entrevistas y enlaces a YouTube en nuestra web y, para cada acción de promoción, pedimos su conformidad y reunimos su material: dossier, fotos, vídeos, biografía y documentación técnica.
                                        </p>
                                        <p>
                                            Ofrecemos servicios de promoción (página web, canales propios, SEO, publicidad en Meta y redes). Quien contrate su web o una promoción especial actuará en uno de nuestros festivales. Así se consolida una relación business to business en la que dialogamos solo con el artista o con la persona que designe.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Canal directo</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Web, Instagram, Telegram, WhatsApp y email, sin intermediarios.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Condiciones claras</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Caché según aforo, antelación, viaje, manutención y alojamiento.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Promoción y festivales</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Web, SEO, Meta y redes; actuación en nuestros festivales.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {day.id === 2 && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-[#eee3d2] rounded-2xl p-6 sm:p-8 shadow-sm text-sm sm:text-base text-[#2b2b2b] leading-relaxed space-y-4">
                                        <p>
                                            <strong>Soniqueteflamenco</strong> recibe solicitudes de representantes por la web, Instagram, Telegram y WhatsApp, abre un canal de contacto para los artistas que representan y recoge sus primeras condiciones. Con el representante revisamos los datos de sus artistas, el caché mínimo y máximo según aforo, los días de antelación y los gastos de viaje, manutención y alojamiento; con el acuerdo, pasa a ser un representante vigente.
                                        </p>
                                        <p>
                                            El acuerdo consolida una relación profesional: soniqueteflamenco.com actúa como canal de contacto y promoción entre representantes y artistas. La comunicación se mantiene por WhatsApp, Telegram, email o web, y los materiales y la conformidad de los artistas se piden siempre a través del representante.
                                        </p>
                                        <p>
                                            Ponemos a su disposición servicios de promoción para el representante y sus artistas: página web, SEO, Meta y redes. Quien contrate su web o una promoción especial actuará en uno de nuestros festivales, en una relación business to business con sinergia para todos.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Representante vigente</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Datos de los artistas, caché por aforo y condiciones acordadas.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Diálogo exclusivo</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Con representación activa, hablamos solo con el representante.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Promoción conjunta</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Web, SEO, Meta, redes y actuación en nuestros festivales.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {day.id === 3 && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-[#eee3d2] rounded-2xl p-6 sm:p-8 shadow-sm text-sm sm:text-base text-[#2b2b2b] leading-relaxed space-y-4">
                                        <p>
                                            <strong>Nuestros Artistas de soniqueteflamenco.com</strong> reúne a los cantaores, bailaores, guitarristas y percusionistas que forman parte de nuestra red artística.
                                        </p>
                                        <p>
                                            Consulta con nosotros para conocer la disponibilidad, el repertorio y el formato ideal para tu sala, peña, teatro o evento flamenco.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {day.id === 4 && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-[#eee3d2] rounded-2xl p-6 sm:p-8 shadow-sm text-sm sm:text-base text-[#2b2b2b] leading-relaxed space-y-4">
                                        <p>
                                            <strong>Soniqueteflamenco</strong> crea contenido para la web: entrevistas, enlaces a YouTube de nuestros artistas y la agenda más completa de eventos flamencos en Madrid. Cada mes destacamos a varios artistas flamencos para dar a conocer su trayectoria y su arte.
                                        </p>
                                        <p>
                                            Publicamos en soniqueteflamenco.com una entrevista exclusiva con cada Artista del Mes, en vídeo y en directo, con dos o tres preguntas sobre su historia y sus proyectos, y ampliamos su visibilidad con reels en Instagram, publicaciones en Facebook y Telegram y una página dedicada en nuestra web.
                                        </p>
                                        <p>
                                            Los artistas que contraten su web o una promoción especial actuarán en uno de nuestros festivales, con publicidad en redes.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Entrevista en directo</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Dos o tres preguntas en vídeo sobre su historia y sus proyectos.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Difusión en redes</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Reels en Instagram, Facebook, Telegram y página propia en la web.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Festivales</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Actuación para quienes contraten su web o una promoción especial.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {day.id === 5 && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-[#eee3d2] rounded-2xl p-6 sm:p-8 shadow-sm text-sm sm:text-base text-[#2b2b2b] leading-relaxed space-y-4">
                                        <p>
                                            <strong>Queremos que el flamenco llegue a grandes escenarios de Madrid.</strong> Diseñamos campañas de promoción que conectan a los artistas con nuevos públicos y proponemos nuestro festival en el Ateneo y en auditorios de mayor aforo, con acuerdos que llevan el flamenco a escenarios emblemáticos.
                                        </p>
                                        <p>
                                            Actúan en el festival los artistas que contratan su web o una promoción especial, con un reparto justo de las entradas y de los derechos de grabación. Damos visibilidad a cada evento con redes sociales, publicidad digital, prensa y nuestros propios canales para ampliar la audiencia.
                                        </p>
                                        <p>
                                            Imaginamos el flamenco en un gran auditorio: más espectadores, emoción compartida y mejores oportunidades para los artistas. Público, artistas y Soniqueteflamenco ganamos todos cuando el proyecto crece desde el respeto, la transparencia y la sostenibilidad económica.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">El Ateneo</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Festivales en el Ateneo de Madrid y en auditorios de mayor aforo.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Reparto justo</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Entradas y derechos de grabación compartidos con los artistas.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Difusión</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Redes, publicidad digital, prensa y canales propios.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {day.id === 6 && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-[#eee3d2] rounded-2xl p-6 sm:p-8 shadow-sm text-sm sm:text-base text-[#2b2b2b] leading-relaxed space-y-4">
                                        <p>
                                            <strong>Soniqueteflamenco</strong> explora distintos tipos de salas para ofrecerles un canal de intermediación y una selección de artistas disponibles. A cada sala le presentamos una propuesta a su medida: artistas posibles, caché mínimo y máximo según aforo, días de antelación para confirmar y condiciones de viaje, manutención y alojamiento.
                                        </p>
                                        <p>
                                            Cuando ambas partes llegan a un acuerdo, la sala pasa a ser una sala vigente dentro de la red de soniqueteflamenco.com. Desde ese momento sus contactos interactúan con nosotros por WhatsApp, Telegram, email o web, reciben ofertas y resuelven cada contratación de forma ágil, con servicios de promoción opcionales (página web, canales propios, SEO, Meta y redes).
                                        </p>
                                        <p>
                                            Así se consolida una relación business to business con sinergia real, que beneficia a la sala y a Soniqueteflamenco y asegura una programación flamenca más sólida y constante.
                                        </p>
                                    </div>
                                    <ul className="flex flex-wrap gap-2.5 justify-center list-none p-0">
                                        {[
                                            "Sala de Flamenco",
                                            "Tablao Flamenco",
                                            "Sala de Conciertos",
                                            "Administración Pública (Ayuntamiento / Diputación / CC.AA.)",
                                            "Ateneo Cultural",
                                            "Peña Flamenca",
                                            "Teatro / Auditorio",
                                            "Festival de Flamenco",
                                            "Centro Cultural / Club Social",
                                        ].map((tipo) => (
                                            <li
                                                key={tipo}
                                                className="border border-[#d9b968] rounded-full px-4 py-1.5 bg-[#fffaf0] text-[#5a3a10] font-semibold text-xs sm:text-sm"
                                            >
                                                {tipo}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {day.id === 7 && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-[#eee3d2] rounded-2xl p-6 sm:p-8 shadow-sm text-sm sm:text-base text-[#2b2b2b] leading-relaxed space-y-4">
                                        <p>
                                            <strong>Llevar artistas fuera de España solo es viable de dos formas.</strong> La primera: una gira por varias ciudades de un mismo país, para que el viaje sea rentable y beneficie a los artistas. La segunda: conseguir una subvención gubernamental para un gran festival, algo que requiere contactos, o contar con un mecenas.
                                        </p>
                                        <p>
                                            Toda gira exige un acuerdo justo con los artistas, con un mínimo económico garantizado y protección para que no pierdan dinero, y una campaña intensa en redes sociales, prensa, publicidad digital y email para dar a conocer los eventos en destino.
                                        </p>
                                        <p>
                                            Supone mucho trabajo en destino: conocer las principales salas y auditorios del país y cerrar fechas que hagan viable la gira. Es un camino exigente: solo si resulta rentable ganan por igual los artistas, las salas y Soniqueteflamenco.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Gira por ciudades</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Varias ciudades de un mismo país para que el viaje sea rentable.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Subvención o mecenas</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Un gran festival con apoyo institucional o privado.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Mínimo garantizado</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Ningún artista debe perder dinero en la gira.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {day.id === 8 && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-[#eee3d2] rounded-2xl p-6 sm:p-8 shadow-sm text-sm sm:text-base text-[#2b2b2b] leading-relaxed space-y-4">
                                        <p>
                                            <strong>En Soniqueteflamenco</strong> exploramos iniciativas especiales para acercar la cultura flamenca a nuevos públicos. Organizamos experiencias y viajes a lugares emblemáticos del flamenco: cuevas, peñas, festivales y escenarios donde el arte se vive de cerca.
                                        </p>
                                        <p>
                                            Impulsamos conferencias y homenajes a grandes figuras del flamenco y preservamos su memoria con contenidos culturales y obituarios respetuosos. Promocionamos nuestros eventos y facilitamos la venta de entradas por canales digitales, y queremos tender puentes entre países con viajes flamencos desde el extranjero.
                                        </p>
                                        <p>
                                            Damos difusión a cada iniciativa con vídeos en YouTube, publicaciones en Facebook, Instagram y Telegram, nuestra web y campañas de comunicación.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Viajes flamencos</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Cuevas, peñas, festivales y escenarios con historia.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Memoria y homenajes</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Conferencias, homenajes y obituarios respetuosos.</p>
                                        </div>
                                        <div className="bg-[#15201c] rounded-xl p-5 text-[#e8e4da]">
                                            <h4 className="font-serif text-[#e9c168] text-xl font-bold mb-1.5">Entradas</h4>
                                            <p className="text-xs sm:text-sm leading-relaxed">Promoción de eventos y venta de entradas en canales digitales.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Events Vertical Timeline */}
                            <div className={day.id >= 1 && day.id <= 8 ? "hidden" : "relative border-l border-stone-200 ml-4 pl-6 sm:pl-8 py-3 space-y-6"}>
                                {day.events.map((evt, index) => (
                                    <div key={index} className="relative">
                                        {/* Timeline Dot Indicator */}
                                        <span className={`absolute -left-[37px] sm:-left-[41px] top-1.5 flex items-center justify-center w-7 h-7 rounded-full border-2 bg-white transition-all ${evt.type === "concert"
                                            ? "border-[#800020] text-[#800020] shadow-md ring-4 ring-[#800020]/10"
                                            : evt.type === "meal"
                                                ? "border-[#2E5A44] text-[#2E5A44]"
                                                : evt.type === "transport"
                                                    ? "border-[#C5A059] text-[#C5A059]"
                                                    : "border-stone-400 text-stone-600"
                                            }`}>
                                            {evt.type === "concert" ? (
                                                <Music className="w-3.5 h-3.5 animate-pulse" />
                                            ) : evt.type === "meal" ? (
                                                <Utensils className="w-3.5 h-3.5" />
                                            ) : (
                                                <CheckCircle className="w-3.5 h-3.5" />
                                            )}
                                        </span>

                                        {/* Event Details Card */}
                                        <div className={`p-4 rounded-lg border transition duration-200 ${evt.type === "concert"
                                            ? "bg-[#800020]/5 border-[#800020]/20 shadow-md shadow-[#800020]/5"
                                            : evt.type === "meal"
                                                ? "bg-[#2E5A44]/5 border-[#2E5A44]/15"
                                                : "bg-white border-stone-150 hover:border-[#C5A059]/30"
                                            }`}>
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                                <div className="flex items-center space-x-2">
                                                    {evt.time && (
                                                        <span className="flex items-center text-[10px] font-bold uppercase tracking-wider text-[#C5A059] bg-[#C5A059]/10 px-2 py-0.5 rounded">
                                                            <Clock className="w-3 h-3 mr-1" />
                                                            {evt.time}
                                                        </span>
                                                    )}
                                                    <span className={`text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full ${evt.type === "concert"
                                                        ? "bg-[#800020]/15 text-[#800020]"
                                                        : evt.type === "meal"
                                                            ? "bg-[#2E5A44]/10 text-[#2E5A44]"
                                                            : evt.type === "transport"
                                                                ? "bg-[#C5A059]/15 text-[#C5A059]"
                                                                : "bg-stone-100 text-stone-600"
                                                        }`}>
                                                        {evt.type === "concert" ? "Música / Recital" : evt.type === "meal" ? "Gastronomía" : evt.type === "transport" ? "Trayecto" : "Visita Cultural"}
                                                    </span>
                                                </div>

                                                {evt.venue && (
                                                    <span className="inline-flex items-center text-xs text-[#1C1C1C]/65 font-medium">
                                                        <MapPin className="w-3 h-3 mr-1 text-[#C5A059]" />
                                                        {evt.venue}
                                                    </span>
                                                )}
                                            </div>

                                            <h4 className="font-serif text-base font-bold text-stone-900 mb-1">
                                                {evt.title}
                                            </h4>

                                            <p className="text-xs text-[#1C1C1C]/80 leading-relaxed whitespace-pre-wrap">
                                                {evt.description}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Multimedia display with toggle cards (col-span-5) */}
                        <div className="lg:col-span-5 lg:sticky lg:top-36 space-y-4 w-full">
                            <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#C5A059]/25 shadow-lg shadow-[#800020]/5 w-full">
                                {/* Title of the Multimedia Block */}
                                <div className="text-center pb-3 border-b border-[#C5A059]/10 mb-4 select-none">
                                    <h4 className="font-serif text-[#800020] uppercase font-bold text-xs sm:text-[13px] tracking-wider leading-snug">
                                        VIDEOS RESUMEN ACTIVIDAD , FLYERS Y RESERVAR CONSULTAR/ACTIVIDAD
                                    </h4>
                                </div>

                                {/* Mode Selector Toggle Tabs */}
                                <div className="flex border border-[#C5A059]/25 rounded-lg overflow-hidden text-[9px] sm:text-[10px] uppercase font-bold tracking-wider mb-4">
                                    <button
                                        onClick={() => setMode(day.id, "summary")}
                                        className={`flex-1 py-2 px-1 text-center transition focus:outline-none ${currentMode === "summary"
                                            ? "bg-[#800020] text-white"
                                            : "bg-[#FAF9F6] text-stone-600 hover:text-[#800020]"
                                            }`}
                                    >
                                        VIDEO RESUMEN DE LA ACTIVIDAD
                                    </button>
                                    <button
                                        onClick={() => setMode(day.id, "flyer")}
                                        className={`flex-1 py-2 px-1 text-center transition focus:outline-none border-x border-[#C5A059]/25 ${currentMode === "flyer"
                                            ? "bg-[#800020] text-white"
                                            : "bg-[#FAF9F6] text-stone-600 hover:text-[#800020]"
                                            }`}
                                    >
                                        FLYER
                                    </button>
                                    <button
                                        onClick={() => handleBookingTabClick(day.id)}
                                        className={`flex-1 py-2 px-1 text-center transition focus:outline-none ${currentMode === "booking"
                                            ? "bg-[#800020] text-white"
                                            : "bg-[#FAF9F6] text-stone-600 hover:text-[#800020]"
                                            }`}
                                    >
                                        RESERVAR Y CONSULTAR
                                    </button>
                                </div>

                                {/* Video or Summary Image or Flyer or Booking Box */}
                                <div className="relative aspect-video rounded-md overflow-hidden bg-stone-100 border border-stone-200 shadow-sm">
                                    {currentMode === "summary" ? (
                                        effectiveVideoSrc ? (
                                            <div className="w-full h-full bg-[#1C1C1C] relative aspect-video">
                                                <video
                                                    key={effectiveVideoSrc}
                                                    src={effectiveVideoSrc}
                                                    poster={(() => {
                                                        const slot = getMediaSlot(day.id);
                                                        return slot ? `/videos/itinerario-${slot}-poster.jpg` : undefined;
                                                    })()}
                                                    controls
                                                    playsInline
                                                    preload="metadata"
                                                    muted={false}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        const target = e.currentTarget;
                                                        const fallback = getVideoPath(day.id);
                                                        if (fallback && target.src && !target.src.endsWith(fallback)) {
                                                            target.src = fallback;
                                                            target.load();
                                                        }
                                                    }}
                                                />
                                            </div>
                                        ) : (
                                            /* SUMMARY IMAGE WITH INTERPRETER-STYLE OVERLAY */
                                            <div
                                                onClick={() => setMode(day.id, "flyer")}
                                                className="relative w-full h-full cursor-pointer group"
                                                title="Haz clic para ver el flyer"
                                            >
                                                <img
                                                    src={thumb.src}
                                                    alt={thumb.caption}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                                />
                                                <div className="absolute inset-0 bg-black/45 group-hover:bg-[#800020]/65 transition-all duration-300 flex flex-col items-center justify-center p-6 text-center text-white">
                                                    <h5 className="text-[17px] sm:text-[19px] font-bold text-white tracking-wide leading-snug drop-shadow-sm">
                                                        {DAY_OVERLAY_DETAILS[day.id].title}
                                                    </h5>
                                                    <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] text-[#E9C168] mt-1.5 uppercase">
                                                        {DAY_OVERLAY_DETAILS[day.id].category}
                                                    </span>
                                                    <p className="text-[12px] sm:text-[13px] italic text-[#FAF9F6]/90 mt-2 font-serif font-light max-w-[280px]">
                                                        {DAY_OVERLAY_DETAILS[day.id].description}
                                                    </p>
                                                    <span className="text-[10px] text-stone-300 font-sans tracking-wider mt-2.5 opacity-85">
                                                        {DAY_OVERLAY_DETAILS[day.id].date}
                                                    </span>
                                                </div>
                                            </div>
                                        )
                                    ) : currentMode === "flyer" ? (
                                        /* FLYER DISPLAY */
                                        (() => {
                                            const baseFlyers = ACTIVITY_FLYERS[day.id] || [];
                                            const dayFlyers = baseFlyers.length > 0
                                                ? baseFlyers
                                                : (resolveMediaUrl(matchingService?.flyerUrl)
                                                    ? [{ title: `${day.dayName} (Flyer General)`, imagePath: resolveMediaUrl(matchingService?.flyerUrl)! }]
                                                    : [{ title: "Flyer", imagePath: "/flyers/yoga.jpeg" }]);
                                            const activeFIdx = activeFlyerIndexes[day.id] || 0;
                                            const currentFlyer = dayFlyers[activeFIdx] || dayFlyers[0] || { title: "Flyer", imagePath: "/flyers/yoga.jpeg" };
                                            return (
                                                <div
                                                    onClick={() => setModalFlyer({ src: currentFlyer.imagePath, title: currentFlyer.title })}
                                                    className="relative w-full h-full cursor-pointer group bg-stone-900 flex items-center justify-center overflow-hidden"
                                                    title="Haz clic para ver el flyer en alta resolución"
                                                >
                                                    <img
                                                        src={currentFlyer.imagePath}
                                                        alt={currentFlyer.title}
                                                        className="w-full h-full object-contain group-hover:scale-105 transition duration-500"
                                                    />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-300 flex items-center justify-center pointer-events-none">
                                                        <span className="opacity-0 group-hover:opacity-100 bg-stone-950/85 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-full backdrop-blur-xs flex items-center gap-1.5 transition-all transform translate-y-2 group-hover:translate-y-0 shadow-lg border border-white/20">
                                                            <Maximize2 className="w-3.5 h-3.5 text-[#E9C168]" /> Ampliar Flyer
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })()
                                    ) : (
                                        /* RESERVAR Y CONSULTAR CARD */
                                        (() => {
                                            const bookingInfo = ACTIVITY_BOOKING_MESSAGES[day.id] || ACTIVITY_BOOKING_MESSAGES[1];
                                            return (
                                                <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 bg-gradient-to-br from-[#FAF9F6] via-white to-[#FAF9F6] border border-[#C5A059]/30 rounded-md">
                                                    <div className="space-y-1.5 text-center">
                                                        <span className="inline-flex items-center gap-1 text-[9px] uppercase font-bold tracking-widest text-[#800020] bg-[#800020]/10 px-2.5 py-0.5 rounded-full border border-[#800020]/20">
                                                            <Sparkles className="w-3 h-3 text-[#C5A059]" />
                                                            Consulta & Reserva Inmediata
                                                        </span>
                                                        <h5 className="font-serif text-base sm:text-lg font-bold text-[#800020] leading-tight">
                                                            {bookingInfo.title}
                                                        </h5>
                                                        <p className="text-[11.5px] text-stone-600 leading-relaxed max-w-sm mx-auto">
                                                            {bookingInfo.subtitle}
                                                        </p>
                                                    </div>

                                                    <div className="space-y-2 pt-2">
                                                        {/* Primary button: VAPI Voice Assistant reservation with activity inquiry */}
                                                        <button
                                                            type="button"
                                                            onClick={() => triggerVapiCall({
                                                                inquiry: `Reserva para ${bookingInfo.title} (Itinerario ${day.id}): ${bookingInfo.queryMessage}`
                                                            })}
                                                            className="w-full py-2.5 px-3 bg-[#800020] hover:bg-[#6b001a] text-white rounded-lg text-xs font-bold uppercase tracking-wider transition shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 border border-[#C5A059]/40"
                                                            title="Llamar con el Asistente de Voz IA (VAPI) para formalizar la reserva"
                                                        >
                                                            <PhoneCall className="w-4 h-4 text-[#E9C168]" />
                                                            <span>Reservar por Teléfono / Asistente IA (VAPI)</span>
                                                        </button>

                                                        {/* Secondary button: Web text chat */}
                                                        <button
                                                            type="button"
                                                            onClick={() => triggerCrmChat(bookingInfo.queryMessage, true)}
                                                            className="w-full py-2 px-3 bg-white hover:bg-stone-50 text-[#800020] border border-[#800020]/25 rounded-lg text-xs font-semibold uppercase tracking-wider transition shadow-2xs flex items-center justify-center gap-2 cursor-pointer text-center active:scale-98"
                                                        >
                                                            <MessageSquare className="w-3.5 h-3.5" />
                                                            <span>Consultar por Chat Web IA</span>
                                                        </button>

                                                        {/* WhatsApp button: Gated by feature flag for when YCloud administrative issues are resolved */}
                                                        {isPorWassapEnabled() && (
                                                            <a
                                                                href={`https://wa.me/34695172625?text=${encodeURIComponent(bookingInfo.queryMessage)}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="w-full py-2 px-3 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-lg text-xs font-bold uppercase tracking-wider transition shadow-xs flex items-center justify-center gap-2 cursor-pointer text-center active:scale-98"
                                                            >
                                                                <span>WhatsApp Directo (695 172 625)</span>
                                                            </a>
                                                        )}
                                                    </div>

                                                    <p className="text-[9.5px] text-stone-400 text-center pt-1">
                                                        Atención telefónica por voz 24 horas con Asistente IA · Confirmación inmediata
                                                    </p>
                                                </div>
                                            );
                                        })()
                                    )}
                                </div>

                                {/* Multi-video selection buttons (e.g. Video General vs Video Particular) */}
                                {currentMode === "summary" && dayVideos.length > 1 && (
                                    <div className="mt-3 border-t border-stone-100 pt-3 select-none">
                                        <span className="block text-[8.5px] uppercase tracking-wider text-stone-400 font-bold mb-1.5">
                                            Seleccionar Vídeo de la Actividad:
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {dayVideos.map((vd, vIdx) => {
                                                const activeVIdx = activeVideoIndexes[day.id] || 0;
                                                const isCur = activeVIdx === vIdx;
                                                return (
                                                    <button
                                                        key={vIdx}
                                                        type="button"
                                                        onClick={() => setActiveVideoIndexes(prev => ({ ...prev, [day.id]: vIdx }))}
                                                        className={`text-[9.5px] uppercase tracking-wider font-bold py-1 px-2.5 rounded-md transition cursor-pointer ${isCur
                                                            ? "bg-[#800020] text-white shadow-xs"
                                                            : "bg-[#FAF9F6] text-stone-600 hover:bg-[#800020]/10 hover:text-[#800020] border border-stone-200"
                                                            }`}
                                                    >
                                                        {vd.title}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Multi-flyer selection buttons (e.g. for Day 9: intenta, bienestar) */}
                                {currentMode === "flyer" && (ACTIVITY_FLYERS[day.id]?.length || 0) > 1 && (
                                    <div className="mt-3 border-t border-stone-100 pt-3 select-none">
                                        <span className="block text-[8.5px] uppercase tracking-wider text-stone-400 font-bold mb-1.5">
                                            Seleccionar Flyer de la Actividad:
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {ACTIVITY_FLYERS[day.id].map((fl, fIdx) => {
                                                const activeFIdx = activeFlyerIndexes[day.id] || 0;
                                                const isCur = activeFIdx === fIdx;
                                                return (
                                                    <button
                                                        key={fIdx}
                                                        type="button"
                                                        onClick={() => setActiveFlyerIndexes(prev => ({ ...prev, [day.id]: fIdx }))}
                                                        className={`text-[9.5px] uppercase tracking-wider font-bold py-1 px-2.5 rounded-md transition cursor-pointer ${isCur
                                                            ? "bg-[#800020] text-white shadow-xs"
                                                            : "bg-[#FAF9F6] text-stone-600 hover:bg-[#800020]/10 hover:text-[#800020] border border-stone-200"
                                                            }`}
                                                    >
                                                        {fl.title}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Caption at bottom of framed element */}
                                <div className="mt-3 text-center select-none text-[10px] border-t border-[#C5A059]/10 pt-3">
                                    <p className="font-serif italic font-bold text-[#800020] text-[11px]">
                                        "{thumb.caption}"
                                    </p>
                                    <p className="text-[9px] text-stone-400 mt-0.5">
                                        Copyright © Centro de Yoga Fuenlabrada Salvadora Conesa. Todos los derechos reservados.
                                    </p>
                                </div>
                            </div>


                        </div>

                        {day.id === 9 && (
                            <div className="lg:col-span-12 mt-6 pt-8 border-t border-[#C5A059]/25">
                                <div className="max-w-4xl mx-auto space-y-8">
                                    <div className="text-center">
                                        <span className="text-xs uppercase tracking-widest text-[#96680E] font-extrabold block mb-2">
                                            Bienestar Experience · Primer Evento 2026
                                        </span>
                                        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#800020]">
                                            BIENESTAR EXPERIENCE 2026 · MÁS ALLÁ DEL TUMOR
                                        </h2>
                                        <p className="text-base sm:text-lg text-[#C5A059] font-serif italic mt-2 max-w-2xl mx-auto font-medium">
                                            Una mirada integrativa sobre el cáncer
                                        </p>
                                    </div>

                                    {/* Card principal con texto del evento y detalles */}
                                    <div className="bg-white p-6 sm:p-10 rounded-2xl border border-[#C5A059]/25 shadow-sm space-y-6 text-stone-700 leading-relaxed font-sans text-sm sm:text-base">
                                        <div className="space-y-4">
                                            <p className="font-medium text-stone-900 text-base sm:text-lg leading-relaxed">
                                                Una tarde para mirar la salud de una manera más amplia y poner a la persona en el centro.
                                            </p>
                                            <p>
                                                Bienestar Experience 2026 propone una mirada integrativa sobre el cáncer, relacionando diferentes dimensiones que influyen en nuestro bienestar: lo que comemos, cómo descansamos, lo que sentimos, lo que pensamos y la forma en la que vivimos.
                                            </p>
                                            <p>
                                                A menudo observamos por separado aspectos de nuestra vida que están profundamente relacionados.
                                            </p>
                                            <p>
                                                Durante este encuentro iremos uniendo esas piezas para acercarnos al bienestar desde una perspectiva más global y consciente.
                                            </p>
                                            <p className="font-medium text-stone-800">
                                                No se trata únicamente de hablar de enfermedad. Se trata de hablar de personas, de salud y de vida.
                                            </p>
                                            <p>
                                                A lo largo de la tarde diferentes profesionales compartirán conocimientos, reflexiones y experiencias para ayudarnos a comprender la importancia del cuidado integral.
                                            </p>
                                        </div>

                                        {/* Fila de detalles: Fecha, Horario, Lugar, Precio */}
                                        <div className="pt-6 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                            <div className="flex items-start gap-3 bg-[#FAF9F6] p-4 rounded-xl border border-stone-200/70">
                                                <Calendar className="w-5 h-5 text-[#800020] shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="block text-[11px] uppercase tracking-wider text-stone-500 font-bold">
                                                        Fecha
                                                    </span>
                                                    <span className="text-xs sm:text-sm font-semibold text-stone-800">
                                                        Viernes 13 de noviembre de 2026
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3 bg-[#FAF9F6] p-4 rounded-xl border border-stone-200/70">
                                                <Clock className="w-5 h-5 text-[#800020] shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="block text-[11px] uppercase tracking-wider text-stone-500 font-bold">
                                                        Horario
                                                    </span>
                                                    <span className="text-xs sm:text-sm font-semibold text-stone-800">
                                                        16:30 a 21:30 h
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3 bg-[#FAF9F6] p-4 rounded-xl border border-stone-200/70">
                                                <MapPin className="w-5 h-5 text-[#800020] shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="block text-[11px] uppercase tracking-wider text-stone-500 font-bold">
                                                        Lugar
                                                    </span>
                                                    <span className="text-xs sm:text-sm font-semibold text-stone-800">
                                                        Impact Hub Gobernador
                                                    </span>
                                                    <span className="block text-[11px] text-stone-500">
                                                        C/ del Gobernador, 26, Madrid (Metro Antón Martín)
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3 bg-[#FAF9F6] p-4 rounded-xl border border-stone-200/70">
                                                <Sparkles className="w-5 h-5 text-[#800020] shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="block text-[11px] uppercase tracking-wider text-stone-500 font-bold">
                                                        Precio Entrada
                                                    </span>
                                                    <span className="text-sm sm:text-base font-extrabold text-[#800020]">
                                                        19,99 €
                                                    </span>
                                                    <span className="block text-[11px] text-stone-500">
                                                        Aforo limitado
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Botones de Acción */}
                                        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                                            <a
                                                href="https://txikisoto.com/bienestarexperience/"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#800020] hover:bg-[#800020]/90 text-white text-xs sm:text-sm font-bold uppercase tracking-wider rounded-xl shadow-md shadow-[#800020]/15 hover:scale-102 active:scale-98 transition duration-200 cursor-pointer text-center"
                                            >
                                                <span>RESERVAR ENTRADA</span>
                                                <ArrowUpRight className="w-4 h-4" />
                                            </a>
                                            <Link
                                                href="/bienestar-experience/mas-alla-del-tumor"
                                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white hover:bg-[#FAF9F6] text-[#800020] border-2 border-[#800020]/30 hover:border-[#800020] text-xs sm:text-sm font-bold uppercase tracking-wider rounded-xl transition duration-200 cursor-pointer text-center"
                                            >
                                                <span>Ver Dossier Completo del Evento</span>
                                                <span>→</span>
                                            </Link>
                                        </div>
                                    </div>

                                    {/* Bloque Visual de Participantes */}
                                    <div className="space-y-4">
                                        <div className="text-center">
                                            <span className="text-xs uppercase tracking-widest text-[#96680E] font-extrabold block mb-1">
                                                Ponentes y Profesionales
                                            </span>
                                            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#800020]">
                                                Participantes
                                            </h3>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {/* Txiki Soto */}
                                            <div className="bg-white p-6 rounded-2xl border border-[#C5A059]/25 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                                                <div className="space-y-3">
                                                    <div className="w-12 h-12 rounded-full bg-[#800020]/10 text-[#800020] flex items-center justify-center font-serif text-xl font-bold">
                                                        TS
                                                    </div>
                                                    <div>
                                                        <h4 className="font-serif text-xl font-bold text-stone-900">
                                                            Txiki Soto
                                                        </h4>
                                                        <span className="block text-xs uppercase tracking-wider text-[#96680E] font-extrabold mt-0.5">
                                                            Más allá del tumor · Una mirada integrativa sobre el cáncer
                                                        </span>
                                                    </div>
                                                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-sans">
                                                        Una aproximación a la salud que invita a ampliar la mirada y comprender a la persona más allá de un diagnóstico.
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Giulliana Gabaldoni */}
                                            <div className="bg-white p-6 rounded-2xl border border-[#C5A059]/25 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                                                <div className="space-y-3">
                                                    <div className="w-12 h-12 rounded-full bg-[#800020]/10 text-[#800020] flex items-center justify-center font-serif text-xl font-bold">
                                                        GG
                                                    </div>
                                                    <div>
                                                        <h4 className="font-serif text-xl font-bold text-stone-900">
                                                            Giulliana Gabaldoni
                                                        </h4>
                                                        <span className="block text-xs uppercase tracking-wider text-[#96680E] font-extrabold mt-0.5">
                                                            Diseña tu vida
                                                        </span>
                                                    </div>
                                                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-sans">
                                                        Una invitación a reflexionar sobre nuestras decisiones, nuestra forma de vivir y la posibilidad de participar de manera más consciente en la construcción de nuestra propia vida.
                                                    </p>
                                                </div>
                                            </div>

                                            {/* María Salvadora Conesa */}
                                            <div className="bg-white p-6 rounded-2xl border border-[#C5A059]/25 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                                                <div className="space-y-3">
                                                    <div className="w-12 h-12 rounded-full bg-[#800020]/10 text-[#800020] flex items-center justify-center font-serif text-xl font-bold">
                                                        SC
                                                    </div>
                                                    <div>
                                                        <h4 className="font-serif text-xl font-bold text-stone-900">
                                                            María Salvadora Conesa
                                                        </h4>
                                                        <span className="block text-xs uppercase tracking-wider text-[#96680E] font-extrabold mt-0.5">
                                                            Baño de Gong
                                                        </span>
                                                    </div>
                                                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-sans">
                                                        María Salvadora Conesa cerrará la jornada con un{" "}
                                                        <button
                                                            type="button"
                                                            onClick={() => setActiveDay(3)}
                                                            className="text-[#800020] font-bold underline hover:text-[#96680E] cursor-pointer"
                                                        >
                                                            Baño de Gong
                                                        </button>
                                                        , una experiencia sonora orientada a favorecer la relajación, la pausa, la escucha y la conexión con uno mismo.
                                                    </p>
                                                </div>
                                                <div className="pt-3 border-t border-stone-100 mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveDay(3)}
                                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#800020] hover:underline cursor-pointer"
                                                    >
                                                        <span>Ver actividad Baños de Gong en el centro</span>
                                                        <span>→</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Flyer Particular y Vídeo Promocional del evento */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                                        {/* Flyer Particular */}
                                        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#C5A059]/25 shadow-md flex flex-col justify-between">
                                            <div
                                                onClick={() => setModalFlyer({ src: "/flyers/flyer13nov2026vivemasparticular.jpeg", title: "Bienestar Experience 2026 · Flyer Particular" })}
                                                className="relative aspect-[3/4] rounded-xl overflow-hidden bg-stone-900 border border-stone-200 cursor-pointer group flex items-center justify-center"
                                                title="Haz clic para ampliar el flyer particular"
                                            >
                                                <img
                                                    src="/flyers/flyer13nov2026vivemasparticular.jpeg"
                                                    alt="Flyer Particular Bienestar Experience 2026 Más allá del tumor"
                                                    className="w-full h-full object-contain group-hover:scale-103 transition duration-500"
                                                />
                                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-300 flex items-center justify-center pointer-events-none">
                                                    <span className="opacity-0 group-hover:opacity-100 bg-stone-950/85 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-full backdrop-blur-xs flex items-center gap-1.5 transition-all shadow-lg border border-white/20">
                                                        <Maximize2 className="w-3.5 h-3.5 text-[#E9C168]" /> Ampliar Flyer Particular
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="mt-3 text-center">
                                                <p className="font-serif italic font-bold text-[#800020] text-sm">
                                                    Flyer Particular del Encuentro
                                                </p>
                                                <p className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold mt-0.5">
                                                    13 de Noviembre 2026 · Impact Hub Gobernador
                                                </p>
                                            </div>
                                        </div>

                                        {/* Vídeo promocional del evento */}
                                        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#C5A059]/25 shadow-md flex flex-col justify-between">
                                            <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-black border border-stone-200 flex items-center justify-center">
                                                <video
                                                    src="/videos/Promo_Bienestar-Experience-2026_1920x1080.mp4"
                                                    poster="/videos/Promo_Bienestar-Experience-2026_1920x1080-poster.jpg"
                                                    controls
                                                    playsInline
                                                    preload="metadata"
                                                    className="w-full h-full object-contain bg-black"
                                                />
                                            </div>
                                            <div className="mt-3 text-center">
                                                <p className="font-serif italic font-bold text-[#800020] text-sm">
                                                    &ldquo;Bienestar Experience 2026 · Más allá del tumor&rdquo;
                                                </p>
                                                <p className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold mt-0.5">
                                                    Vídeo Promocional Oficial
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        </div>
                    </div>
                );
            })}

            {/* Modal Lightbox for Video Viewing */}
            {modalVideo && (
                <div
                    className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex flex-col items-center justify-center p-3 sm:p-6 animate-in fade-in"
                    onClick={() => setModalVideo(null)}
                >
                    <div
                        className="relative max-w-4xl w-full max-h-[92vh] bg-stone-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col border border-white/20"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-4 py-3 bg-[#800020] text-white">
                            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider truncate pr-3">{modalVideo.title}</span>
                            <button
                                type="button"
                                onClick={() => setModalVideo(null)}
                                aria-label="Cerrar vídeo"
                                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer transition shrink-0"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-2 sm:p-4 bg-stone-950 flex items-center justify-center">
                            <video
                                key={modalVideo.src}
                                src={modalVideo.src}
                                poster={modalVideo.poster}
                                controls
                                autoPlay
                                playsInline
                                className="w-full max-h-[80vh] rounded-lg bg-black shadow-md"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Lightbox for Flyer High-Resolution Viewing */}
            {modalFlyer && (
                <div
                    className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex flex-col items-center justify-center p-3 sm:p-6 animate-in fade-in"
                    onClick={() => setModalFlyer(null)}
                >
                    <div
                        className="relative max-w-4xl w-full max-h-[92vh] bg-stone-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col border border-white/20"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-4 py-3 bg-[#800020] text-white">
                            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">{modalFlyer.title}</span>
                            <button
                                type="button"
                                onClick={() => setModalFlyer(null)}
                                aria-label="Cerrar vista previa"
                                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="overflow-auto max-h-[calc(92vh-60px)] p-2 sm:p-4 bg-stone-950 flex items-center justify-center">
                            <img
                                src={modalFlyer.src}
                                alt={modalFlyer.title}
                                className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-md"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
