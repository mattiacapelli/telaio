"use client";

import { Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { avviaTimerAction } from "@/app/(app)/tempo/actions";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";

/**
 * Avvia il timer su un ticket o su un progetto: il cliente è quello del progetto. Se ci sono
 * contratti a ore che valgono lì, si sceglie su quale contare il tempo (il primo è già selezionato).
 */
export function AvviaTimerTicket({
  ticketId,
  progettoId,
  contratti = [],
}: {
  ticketId?: string;
  progettoId?: string;
  contratti?: { id: string; nome: string }[];
}) {
  const router = useRouter();
  const [inCorso, avvia] = useTransition();
  const [errore, setErrore] = useState<string | null>(null);
  const [contratto, setContratto] = useState(contratti[0]?.id ?? "");
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        {contratti.length > 0 && (
          <Select
            aria-label="Contratto a ore su cui contare il tempo"
            value={contratto}
            onChange={(e) => setContratto(e.target.value)}
            className="h-8 max-w-48 text-xs"
          >
            {contratti.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
            <option value="">Nessun contratto</option>
          </Select>
        )}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={inCorso}
          onClick={() => {
            setErrore(null);
            const dati = new FormData();
            if (ticketId) dati.set("ticketId", ticketId);
            if (progettoId) dati.set("progettoId", progettoId);
            if (contratto) dati.set("monteOreId", contratto);
            avvia(async () => {
              const esito = await avviaTimerAction({ ok: false }, dati);
              if (!esito.ok) {
                setErrore(esito.message ?? "Timer non avviato");
                return;
              }
              toast(
                ticketId ? "Timer avviato su questo ticket" : "Timer avviato su questo progetto",
              );
              router.refresh();
            });
          }}
        >
          <Play /> Avvia timer
        </Button>
      </div>
      {errore && (
        <p role="alert" className="max-w-64 text-right text-xs text-bad">
          {errore}
        </p>
      )}
    </div>
  );
}
