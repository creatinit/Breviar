import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calculator, Copy, FileText, Sigma } from "lucide-react";

function formatNumber(value: number, digits = 2) {
  if (!Number.isFinite(value)) return "-";
  return new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value);
}

function safeNumber(value: string, fallback = 0) {
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? parsed : fallback;
}

export default function AplicatieBreviarCalculRezervor() {
  const [denumire, setDenumire] = useState("Rezervor GPL / manta cilindrică");
  const [diametruExterior, setDiametruExterior] = useState("2235");
  const [presiuneBar, setPresiuneBar] = useState("27");
  const [grosimeNominala, setGrosimeNominala] = useState("10");
  const [material, setMaterial] = useState("P460NJ2");
  const [limitaCurgere, setLimitaCurgere] = useState("460");
  const [coefSudura, setCoefSudura] = useState("1");
  const [coefAdmisibil, setCoefAdmisibil] = useState("0.67");
  const [adaosCoroziune, setAdaosCoroziune] = useState("0");
  const [tolerantaFabricatie, setTolerantaFabricatie] = useState("0");
  const [observatii, setObservatii] = useState(
    "Calcul preliminar/orientativ pentru manta cilindrică sub presiune internă."
  );
  const [copied, setCopied] = useState(false);

  const rezultate = useMemo(() => {
    const De = safeNumber(diametruExterior);
    const Pbar = safeNumber(presiuneBar);
    const sNom = safeNumber(grosimeNominala);
    const Re = safeNumber(limitaCurgere);
    const z = safeNumber(coefSudura);
    const k = safeNumber(coefAdmisibil, 0.67);
    const c = safeNumber(adaosCoroziune);
    const t = safeNumber(tolerantaFabricatie);

    const P = Pbar * 0.1; // 1 bar = 0.1 N/mm²
    const f = k * Re;
    const sMin = (2 * z * f + P) > 0 ? (P * De) / (2 * z * f + P) : 0;
    const sNecesarTotal = sMin + c + t;
    const Di = De - 2 * sNom;
    const rezerva = sNom - sNecesarTotal;
    const esteAcceptat = sNom >= sNecesarTotal;

    return {
      De,
      Pbar,
      P,
      sNom,
      Re,
      z,
      k,
      c,
      t,
      f,
      sMin,
      sNecesarTotal,
      Di,
      rezerva,
      esteAcceptat,
    };
  }, [
    diametruExterior,
    presiuneBar,
    grosimeNominala,
    limitaCurgere,
    coefSudura,
    coefAdmisibil,
    adaosCoroziune,
    tolerantaFabricatie,
  ]);

  const memoriu = useMemo(() => {
    const r = rezultate;
    return `MEMORIU TEHNIC\nCalcul preliminar pentru determinarea grosimii mantalei cilindrice\n\n1. Obiect\nPrezentul memoriu are ca obiect verificarea preliminară a grosimii mantalei cilindrice pentru: ${denumire}.\n\n2. Date de intrare\n- Diametru exterior mantă, De = ${formatNumber(r.De, 2)} mm\n- Presiune de calcul, P = ${formatNumber(r.Pbar, 2)} bar\n- Grosime nominală analizată, s = ${formatNumber(r.sNom, 2)} mm\n- Material = ${material}\n- Limita minimă de curgere, Re = ${formatNumber(r.Re, 2)} N/mm²\n- Coeficient eficiență sudură, z = ${formatNumber(r.z, 3)}\n- Coeficient efort admisibil, k = ${formatNumber(r.k, 3)}\n- Adaos de coroziune = ${formatNumber(r.c, 2)} mm\n- Toleranță de fabricație = ${formatNumber(r.t, 2)} mm\n\n3. Ipoteze de calcul\n${observatii}\n\n4. Relații de calcul\n- Conversia presiunii: 1 bar = 0,1 N/mm²\n- Presiune convertită: ${formatNumber(r.P, 3)} N/mm²\n- Efort admisibil: f = k · Re = ${formatNumber(r.f, 2)} N/mm²\n- Formula utilizată: s = (P · De) / (2 · z · f + P)\n\n5. Rezultate\n- Grosime minimă de calcul: s_min = ${formatNumber(r.sMin, 2)} mm\n- Grosime necesară totală: s_total = s_min + c + t = ${formatNumber(r.sNecesarTotal, 2)} mm\n- Diametru interior: Di = De - 2 · s = ${formatNumber(r.Di, 2)} mm\n- Rezervă de grosime: ${formatNumber(r.rezerva, 2)} mm\n\n6. Concluzie\nGrosimea nominală introdusă de ${formatNumber(r.sNom, 2)} mm este ${r.esteAcceptat ? "ACCEPTABILĂ" : "NEACCEPTABILĂ"} în raport cu grosimea necesară totală de ${formatNumber(r.sNecesarTotal, 2)} mm.\n\nNotă: prezentul calcul are caracter preliminar și trebuie confirmat prin verificarea conform standardului aplicabil și a tuturor condițiilor reale de proiectare.`;
  }, [rezultate, denumire, material, observatii]);

  const copyMemoriu = async () => {
    try {
      await navigator.clipboard.writeText(memoriu);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">Aplicație breviar de calcul</h1>
            <p className="text-sm text-slate-600">
              Introdu datele tehnice și aplicația calculează grosimea minimă, grosimea totală necesară,
              diametrul interior și generează automat un memoriu tehnic editabil.
            </p>
          </div>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Calculator className="h-5 w-5" /> Date de intrare
              </CardTitle>
              <CardDescription>Poți modifica orice valoare și rezultatele se actualizează instant.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="denumire">Denumire proiect / echipament</Label>
                  <Input id="denumire" value={denumire} onChange={(e) => setDenumire(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="De">Diametru exterior De (mm)</Label>
                  <Input id="De" value={diametruExterior} onChange={(e) => setDiametruExterior(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="Pbar">Presiune de calcul (bar)</Label>
                  <Input id="Pbar" value={presiuneBar} onChange={(e) => setPresiuneBar(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sNom">Grosime nominală analizată (mm)</Label>
                  <Input id="sNom" value={grosimeNominala} onChange={(e) => setGrosimeNominala(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="material">Material</Label>
                  <Input id="material" value={material} onChange={(e) => setMaterial(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="Re">Limita de curgere Re (N/mm²)</Label>
                  <Input id="Re" value={limitaCurgere} onChange={(e) => setLimitaCurgere(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="z">Coeficient eficiență sudură z</Label>
                  <Input id="z" value={coefSudura} onChange={(e) => setCoefSudura(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="k">Coeficient efort admisibil k</Label>
                  <Input id="k" value={coefAdmisibil} onChange={(e) => setCoefAdmisibil(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="c">Adaos de coroziune c (mm)</Label>
                  <Input id="c" value={adaosCoroziune} onChange={(e) => setAdaosCoroziune(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="t">Toleranță fabricație t (mm)</Label>
                  <Input id="t" value={tolerantaFabricatie} onChange={(e) => setTolerantaFabricatie(e.target.value)} />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="obs">Observații / ipoteze de calcul</Label>
                  <Textarea
                    id="obs"
                    value={observatii}
                    onChange={(e) => setObservatii(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <FileText className="h-5 w-5" /> Memoriu tehnic generat automat
              </CardTitle>
              <CardDescription>
                Textul se actualizează din valorile introduse și poate fi copiat pentru documentație.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea value={memoriu} readOnly rows={20} className="font-mono text-xs" />
              <Button onClick={copyMemoriu} className="rounded-2xl">
                <Copy className="mr-2 h-4 w-4" />
                {copied ? "Copiat" : "Copiază memoriul"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Sigma className="h-5 w-5" /> Rezultate
              </CardTitle>
              <CardDescription>Rezultate calculate automat pe baza formulei introduse.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-2xl border p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Presiune convertită</p>
                  <p className="text-2xl font-semibold">{formatNumber(rezultate.P, 3)} N/mm²</p>
                </div>

                <div className="rounded-2xl border p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Efort admisibil f</p>
                  <p className="text-2xl font-semibold">{formatNumber(rezultate.f, 2)} N/mm²</p>
                </div>

                <div className="rounded-2xl border p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Grosime minimă s_min</p>
                  <p className="text-2xl font-semibold">{formatNumber(rezultate.sMin, 2)} mm</p>
                </div>

                <div className="rounded-2xl border p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Grosime necesară totală</p>
                  <p className="text-2xl font-semibold">{formatNumber(rezultate.sNecesarTotal, 2)} mm</p>
                </div>

                <div className="rounded-2xl border p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Diametru interior Di</p>
                  <p className="text-2xl font-semibold">{formatNumber(rezultate.Di, 2)} mm</p>
                </div>

                <div className="rounded-2xl border p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Rezervă de grosime</p>
                  <p className="text-2xl font-semibold">{formatNumber(rezultate.rezerva, 2)} mm</p>
                </div>

                <div className={`rounded-2xl border p-4 ${rezultate.esteAcceptat ? "bg-white" : "bg-slate-100"}`}>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Verdict preliminar</p>
                  <p className="text-2xl font-semibold">
                    {rezultate.esteAcceptat ? "Acceptabil" : "Neacceptabil"}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Compară grosimea nominală introdusă cu grosimea totală necesară calculată.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">Formula utilizată</CardTitle>
              <CardDescription>Model preliminar pentru manta cilindrică sub presiune internă.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <p><strong>s = (P · De) / (2 · z · f + P)</strong></p>
              <p>unde <strong>f = k · Re</strong></p>
              <p>Diametrul interior se calculează cu: <strong>Di = De - 2 · s</strong></p>
              <p className="text-xs text-slate-500">
                Aplicația are rol orientativ și nu înlocuiește verificarea completă conform standardului aplicabil.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
