import "server-only";
import { buscarCasos } from "@/lib/casos";
import { listarDistritos } from "@/lib/distritos";
import {
  listarFocosPorDistritoNombre,
  listarFocosPorUbigeo,
  listarHistorial,
  listarReportesDeFoco,
  urlFirmada,
} from "@/server/repositorios/autoridad";
import { obtenerFoco } from "@/server/repositorios/focos";
import { asegurarSemillasAutoridad } from "@/server/servicios/semillasDemo";
import type { FocoRow } from "@/server/repositorios/memoria";

function inicioSemana(): Date {
  const d = new Date();
  const day = d.getDay(); // 0 domingo
  const diff = day === 0 ? 6 : day - 1;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - diff);
  return d;
}

export async function listarFocosAutoridad(args: {
  ubigeo?: string;
  departamento?: string;
  provincia?: string;
  distrito?: string;
}) {
  let focos: FocoRow[] = [];
  let meta = {
    ubigeo: args.ubigeo ?? "",
    departamento: args.departamento ?? "",
    provincia: args.provincia ?? "",
    distrito: args.distrito ?? "",
  };

  if (args.ubigeo) {
    const geo = listarDistritos().find((d) => d.ubigeo === args.ubigeo);
    if (geo) {
      meta = {
        ubigeo: geo.ubigeo,
        departamento: geo.departamento,
        provincia: geo.provincia,
        distrito: geo.distrito,
      };
    }
    await asegurarSemillasAutoridad(meta);
    focos = await listarFocosPorUbigeo(args.ubigeo);
  } else if (args.departamento && args.provincia && args.distrito) {
    const geo = listarDistritos().find(
      (d) =>
        d.departamento.toUpperCase() === args.departamento!.toUpperCase() &&
        d.provincia.toUpperCase() === args.provincia!.toUpperCase() &&
        d.distrito.toUpperCase() === args.distrito!.toUpperCase(),
    );
    meta = {
      ubigeo: geo?.ubigeo ?? "",
      departamento: args.departamento,
      provincia: args.provincia,
      distrito: args.distrito,
    };
    if (meta.ubigeo) await asegurarSemillasAutoridad(meta);
    focos = await listarFocosPorDistritoNombre({
      departamento: args.departamento,
      provincia: args.provincia,
      distrito: args.distrito,
    });
  } else {
    throw Object.assign(
      new Error("Elige un distrito (ubigeo o nombres)."),
      { codigo: "SIN_JURISDICCION", status: 400 },
    );
  }

  const desde = inicioSemana().toISOString();
  const kpi = {
    pendientes: focos.filter((f) => f.estado === "pendiente").length,
    en_intervencion: focos.filter((f) => f.estado === "en_intervencion").length,
    resueltos_semana: focos.filter(
      (f) => f.estado === "resuelto" && f.actualizado_en >= desde,
    ).length,
  };

  const casos = buscarCasos(
    meta.departamento,
    meta.provincia,
    meta.distrito,
  );

  const conFotos = await Promise.all(
    focos.map(async (f) => {
      const reportes = await listarReportesDeFoco(f.id);
      const fotoPaths = reportes
        .map((r) => r.foto_path)
        .filter(Boolean) as string[];
      const fotos = (
        await Promise.all(fotoPaths.map((p) => urlFirmada(p)))
      ).filter(Boolean) as string[];
      return {
        ...f,
        es_vivienda: f.espacio === "casa",
        fotos_firmadas: fotos,
      };
    }),
  );

  return {
    jurisdiccion: meta,
    kpi,
    casos: casos
      ? {
          casos: casos.casos,
          incidencia: casos.incidencia_x100mil,
          fallecidos: casos.fallecidos,
          fecha_corte: casos.fecha_corte,
        }
      : { casos: 0, incidencia: null, fallecidos: 0, fecha_corte: null },
    focos: conFotos,
  };
}

export async function detalleFocoAutoridad(id: string) {
  const foco = await obtenerFoco(id);
  if (!foco) {
    throw Object.assign(new Error("No encontramos ese foco."), {
      codigo: "FOCO_NO_ENCONTRADO",
      status: 404,
    });
  }
  const reportes = await listarReportesDeFoco(id);
  const historial = await listarHistorial(id);
  const fotos = (
    await Promise.all(
      reportes
        .map((r) => r.foto_path)
        .filter(Boolean)
        .map((p) => urlFirmada(p as string)),
    )
  ).filter(Boolean) as string[];
  const fotoDespues = await urlFirmada(foco.foto_despues_path);

  return {
    foco: {
      ...foco,
      es_vivienda: foco.espacio === "casa",
      fotos_firmadas: fotos,
      foto_despues_firmada: fotoDespues,
    },
    reportes: reportes.map((r) => ({
      id: r.id,
      creado_en: r.creado_en,
      analisis: r.analisis,
      consentimiento: r.consentimiento,
    })),
    historial,
  };
}
