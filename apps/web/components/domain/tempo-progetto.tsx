import { ETICHETTE_STATO_MONTE_ORE, formattaOre } from "@telaio/core";
import { elencaTempo, getDb } from "@telaio/db";
import Link from "next/link";
import { BarraOre } from "@/components/domain/barra-ore";
import { MonteOreModal } from "@/components/domain/monte-ore-modal";
import { TempoModal } from "@/components/domain/tempo-modal";
import { AvviaTimerTicket } from "@/components/domain/timer-ticket";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { formatData, oggi } from "@/lib/date";
import { contrattiDelProgetto, elencaEmittenti } from "@/lib/tempo-opzioni";

/**
 * Monte ore e tempo di un progetto: i contratti che valgono lì (dedicati al progetto o generali del
 * cliente), il modo di aggiungerne uno e di dichiarare tempo, e le ultime voci registrate.
 */
export async function TempoProgetto({
  progetto,
}: {
  progetto: { id: string; nome: string; clienteRefId: string | null; cliente: string | null };
}) {
  const db = getDb();
  const dataOggi = oggi();
  if (!progetto.clienteRefId)
    return (
      <Card>
        <CardHeader title="Monte ore e tempo" />
        <p className="text-sm text-fg-2">
          Assegna un cliente al progetto per usare monte ore e registrare tempo.
        </p>
      </Card>
    );
  const [contratti, emittenti, voci] = await Promise.all([
    contrattiDelProgetto(db, dataOggi, progetto),
    elencaEmittenti(db),
    elencaTempo(db, { progettoId: progetto.id, limite: 8 }),
  ]);
  const attivi = contratti.filter((c) => c.contratto.stato === "attivo");
  const contrattiUsabili = attivi.map((c) => ({ id: c.contratto.id, nome: c.contratto.nome }));
  return (
    <Card>
      <CardHeader
        title="Monte ore e tempo"
        description={
          contratti.length === 0 && voci.length === 0
            ? "Aggiungi un monte ore per contare le ore di questo progetto"
            : undefined
        }
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <MonteOreModal
              emittenti={emittenti}
              clienti={[{ id: progetto.clienteRefId, nome: progetto.cliente ?? "Cliente" }]}
              clienteRefId={progetto.clienteRefId}
              progetto={{ id: progetto.id, nome: progetto.nome }}
              triggerTesto="Nuovo monte ore"
            />
            <TempoModal
              opzioni={{ clienti: [], contratti: contrattiUsabili }}
              progettoId={progetto.id}
              clienteFisso={progetto.clienteRefId}
              triggerVariant="secondary"
            />
            <AvviaTimerTicket progettoId={progetto.id} contratti={contrattiUsabili} />
          </div>
        }
      />
      {contratti.length > 0 && (
        <ul className="mb-4 flex flex-col gap-4">
          {contratti.map(({ contratto: m, corrente }) => (
            <li key={m.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/monte-ore/${m.id}`}
                  className="min-w-0 truncate font-medium hover:underline"
                >
                  {m.nome}
                </Link>
                <span className="flex shrink-0 gap-1.5">
                  <Badge variant="neutral">{m.progettoId ? "Del progetto" : "Del cliente"}</Badge>
                  {m.stato !== "attivo" && (
                    <Badge variant="neutral" dot>
                      {ETICHETTE_STATO_MONTE_ORE[m.stato]}
                    </Badge>
                  )}
                </span>
              </div>
              {corrente ? (
                <BarraOre saldo={corrente} />
              ) : (
                <p className="text-sm text-fg-2">
                  Inizia il {formatData(m.dataInizio)} · {formattaOre(m.minutiIncluse)} per periodo
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {voci.length > 0 && (
        <div className="border-t border-line pt-3">
          <p className="mb-1 text-xs text-fg-3">Ultime voci di tempo</p>
          <ul className="divide-y divide-line text-sm">
            {voci.map(({ v, ticketNumero, contratto }) => (
              <li key={v.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate">
                  <span className="tabular-nums text-fg-3">{formatData(v.data)}</span>{" "}
                  {ticketNumero ? <span className="text-fg-3">#{ticketNumero} </span> : null}
                  {v.descrizione ?? "—"}
                  {contratto ? <span className="text-fg-3"> · {contratto}</span> : null}
                </span>
                <span className="font-medium tabular-nums">{formattaOre(v.minuti)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
