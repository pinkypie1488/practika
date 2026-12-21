import { createContext, useContext, useEffect, useMemo, useState } from "react";
import defaultContent from "../../data/default-content.json";
import { validateContentShape } from "../../shared/validation.js";
import { apiGetContent, apiSaveContent } from "../lib/api";

const STORAGE_KEY = "sp-content-v1";
const CLINIC_KEY = "sp-active-clinic";
const ContentContext = createContext(null);

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocal(content) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  } catch {
    /* ignore */
  }
}

function readClinic() {
  try {
    return localStorage.getItem(CLINIC_KEY) || "all";
  } catch {
    return "all";
  }
}

function writeClinic(value) {
  try {
    localStorage.setItem(CLINIC_KEY, value);
  } catch {
    /* ignore */
  }
}

function normalize(data) {
  if (!data || typeof data !== "object" || !data.site) return defaultContent;
  const sourceDoctors = data.doctors?.items?.length
    ? data.doctors.items
    : defaultContent.doctors.items;
  return {
    ...defaultContent,
    ...data,
    site: {
      ...defaultContent.site,
      ...data.site,
      clinics:
        Array.isArray(data.site.clinics) && data.site.clinics.length
          ? data.site.clinics
          : defaultContent.site.clinics,
    },
    directions: {
      ...defaultContent.directions,
      ...(data.directions || {}),
      items: (data.directions?.items || defaultContent.directions.items).map((item) => ({
        ...item,
        clinic: item.clinic || "psi",
      })),
    },
    doctors: {
      ...defaultContent.doctors,
      ...(data.doctors || {}),
      items: sourceDoctors.map((doctor, index) => ({
        ...doctor,
        id: doctor.id || `doctor-${index + 1}`,
        clinics:
          Array.isArray(doctor.clinics) && doctor.clinics.length
            ? doctor.clinics
            : ["psi"],
        tags: Array.isArray(doctor.tags) ? doctor.tags : [],
        specializations: Array.isArray(doctor.specializations)
          ? doctor.specializations
          : [],
        locations: Array.isArray(doctor.locations) ? doctor.locations : [],
        slots: Array.isArray(doctor.slots) ? doctor.slots : [],
      })),
    },
    layout: {
      ...defaultContent.layout,
      ...(data.layout || {}),
      sections:
        Array.isArray(data.layout?.sections) && data.layout.sections.length
          ? data.layout.sections
          : defaultContent.layout.sections,
    },
    customSections: Array.isArray(data.customSections) ? data.customSections : [],
    booking: { ...defaultContent.booking, ...(data.booking || {}) },
    chat: { ...defaultContent.chat, ...(data.chat || {}) },
  };
}

const initialContent = normalize(readLocal());

export function ContentProvider({ children }) {
  const [content, setContent] = useState(initialContent);
  const [source, setSource] = useState("default");
  const [loading, setLoading] = useState(true);
  const [activeClinic, setActiveClinicState] = useState(readClinic);

  useEffect(() => {
    let alive = true;
    apiGetContent()
      .then((data) => {
        if (!alive || !data?.site) return;
        const next = normalize(data);
        setContent(next);
        setSource("server");
        writeLocal(next);
      })
      .catch(() => {
        if (!alive) return;
        setSource(readLocal() ? "local" : "default");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const exists =
      activeClinic === "all" ||
      (content.site.clinics || []).some((clinic) => clinic.id === activeClinic);
    if (!exists) setActiveClinicState("all");
  }, [activeClinic, content.site.clinics]);

  const setActiveClinic = (value) => {
    const next = value || "all";
    setActiveClinicState(next);
    writeClinic(next);
  };

  const save = async (next) => {
    const normalized = normalize(next);
    validateContentShape(normalized);
    try {
      await apiSaveContent(normalized);
      setContent(normalized);
      setSource("server");
      writeLocal(normalized);
      return "server";
    } catch (error) {
      if (error.status === 401 || (error.status >= 400 && error.status < 500)) {
        throw error;
      }
      setContent(normalized);
      setSource("local");
      writeLocal(normalized);
      return "local";
    }
  };

  const refresh = async () => {
    try {
      const data = await apiGetContent();
      if (!data?.site) return content;
      const next = normalize(data);
      setContent(next);
      setSource("server");
      writeLocal(next);
      return next;
    } catch {
      return content;
    }
  };

  const reset = async () => {
    return save(defaultContent);
  };

  const clinics = content.site.clinics || [];
  const activeClinicData =
    activeClinic === "all"
      ? null
      : clinics.find((clinic) => clinic.id === activeClinic) || null;

  const value = useMemo(
    () => ({
      content,
      setContent,
      save,
      refresh,
      reset,
      source,
      loading,
      defaults: defaultContent,
      clinics,
      activeClinic,
      activeClinicData,
      setActiveClinic,
    }),
    [content, source, loading, clinics, activeClinic, activeClinicData]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const context = useContext(ContentContext);
  if (!context) throw new Error("useContent must be used inside ContentProvider");
  return context;
}
