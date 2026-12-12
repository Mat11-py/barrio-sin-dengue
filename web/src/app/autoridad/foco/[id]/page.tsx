import { Suspense } from "react";
import { FichaFoco } from "@/components/autoridad/FichaFoco";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ubigeo?: string }>;
};

async function FichaConParams({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  return <FichaFoco focoId={id} ubigeo={sp.ubigeo} />;
}

export default function FocoAutoridadPage(props: Props) {
  return (
    <Suspense
      fallback={
        <p className="p-8 font-titulo text-xl text-navy">Cargando ficha…</p>
      }
    >
      <FichaConParams {...props} />
    </Suspense>
  );
}
