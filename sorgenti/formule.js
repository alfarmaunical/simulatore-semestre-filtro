// Formulario: [titolo gruppo, [[voce, formula o dato, nota]]]
const FORM={
chem:[
["Atomo e legami",[
["Neutroni","N = A − Z","Gli elettroni di uno ione: Z − carica (Fe³⁺: 26 − 3 = 23)"],
["Elettroni per livello","2n²","Orbitali in un sottolivello: 2l + 1 (s 1, p 3, d 5, f 7)"],
["Numeri quantici","l da 0 a n − 1; mₗ da −l a +l; mₛ = ±½","3f non esiste: per n = 3 l arriva a 2"],
["Geometrie VSEPR","2 lineare 180° · 3 trigonale 120° · 4 tetraedrica 109,5°","Con doppietti liberi: NH₃ piramidale ≈107°, H₂O angolare ≈104,5°"]]],
["Gas e termodinamica",[
["Gas ideali","pV = nRT","R = 0,082 L·atm/(mol·K) = 8,31 J/(mol·K); T sempre in kelvin"],
["Volume molare","22,4 L/mol a 0 °C e 1 atm","Massa molare di un gas: M = densità × 22,4 (stesse condizioni)"],
["Pressioni parziali","p₁ = x₁ · p(tot)","x₁ = moli del gas / moli totali"],
["Entalpia di reazione","ΔH = Σ ΔHf(prodotti) − Σ ΔHf(reagenti)","Con le energie di legame: legami rotti − legami formati"],
["Energia libera","ΔG = ΔH − TΔS","ΔG < 0 spontanea. ΔS in kJ se ΔH è in kJ"],
["ΔG° e costante","ΔG° = −RT ln K","ΔG° < 0 ↔ K > 1"]]],
["Soluzioni",[
["Moli","n = m / M","1 mol = 6,022·10²³ particelle"],
["Molarità e molalità","M = mol / L soluzione · m = mol / kg solvente",""],
["Diluizione","C₁V₁ = C₂V₂","V₂ è il volume finale, non l'acqua aggiunta"],
["Da % in massa a M","M = 10 · % · d / PM","d in g/mL"],
["Pressione osmotica","π = i·M·R·T","i = numero di particelle: glucosio 1, NaCl 2, CaCl₂ 3"],
["Crioscopia ed ebullioscopia","ΔT = i·K·m","Il punto di congelamento scende, quello di ebollizione sale"]]],
["Cinetica ed equilibrio",[
["Legge cinetica","v = k[A]ᵃ[B]ᵇ","Gli ordini si ricavano dagli esperimenti, non dai coefficienti"],
["Primo ordine","t½ = 0,693 / k","Frazione rimasta dopo n emivite: (1/2)ⁿ"],
["Costante di equilibrio","K = [prodotti]/[reagenti], elevati ai coefficienti","Solidi e liquidi puri esclusi"],
["Verso della reazione","Q < K → prodotti · Q > K → reagenti",""],
["Operazioni su K","Reazione inversa: 1/K · coefficienti ×n: Kⁿ","K cambia solo con la temperatura"]]],
["Acidi, basi, redox",[
["pH","pH = −log[H⁺] · pH + pOH = 14","A 25 °C, Kw = 10⁻¹⁴"],
["Acido debole","[H⁺] = √(Ka · C)","Vale se la dissociazione è piccola"],
["Tampone","pH = pKa + log([A⁻]/[HA])","Rapporto 1 → pH = pKa; rapporto 10 → pKa + 1"],
["Neutralizzazione","equivalenti di acido = equivalenti di base","H₂SO₄ vale 2 H⁺, Ba(OH)₂ vale 2 OH⁻"],
["F.e.m. di una pila","E° = E°(catodo) − E°(anodo)","Al catodo avviene la riduzione"]]],
["Organica e biomolecole",[
["Formule generali","Alcani CₙH₂ₙ₊₂ · alcheni e cicloalcani CₙH₂ₙ · alchini CₙH₂ₙ₋₂",""],
["Gradi di insaturazione","(2C + 2 + N − H − X) / 2","Benzene: 4"],
["Stereoisomeri","al massimo 2ⁿ (n centri chirali)","Meno, se esiste una forma meso (acido tartarico: 3)"],
["Ossidazioni","alcol 1° → aldeide → acido · alcol 2° → chetone · alcol 3° no",""],
["Punto isoelettrico","media dei due pKa intorno alla forma neutra","Acidi: i due pKa più bassi. Basici: i due più alti"],
["Peptidi","legami = residui − 1","Ogni legame elimina una H₂O (18 g/mol)"]]]],
fis:[
["Grandezze e vettori",[
["Conversioni","km/h ÷ 3,6 = m/s · 1 L = 10⁻³ m³ · 1 cm² = 10⁻⁴ m²",""],
["Somma di vettori","|a + b| = √(a² + b² + 2ab cos θ)",""],
["Prodotto scalare e vettoriale","a·b = ab cos θ · |a × b| = ab sen θ","Perpendicolari: scalare nullo"],
["Errori relativi","in prodotti e potenze si sommano","Lato ±2% → volume ±6%"]]],
["Meccanica",[
["Moto accelerato","v = v₀ + at · s = v₀t + ½at² · v² = v₀² + 2as",""],
["Caduta libera","t = √(2h/g) · v = √(2gh)","g ≈ 9,8 m/s² (spesso 10)"],
["Forze","F = ma · attrito = μN · peso = mg","Piano inclinato: a = g(sen θ − μ cos θ)"],
["Moto circolare","a = v²/r = ω²r · f = 1/T",""],
["Lavoro ed energia","L = Fs cos θ · K = ½mv² · U = mgh · molla ½kx²","L totale = ΔK"],
["Potenza","P = L/t = Fv","1 kWh = 3,6·10⁶ J"],
["Quantità di moto","p = mv · FΔt = Δp","Si conserva in tutti gli urti; K solo negli elastici"],
["Momento","M = F · braccio","Equilibrio: somma delle forze e dei momenti nulla"]]],
["Fluidi",[
["Pressione","p = F/S · idrostatica ρgh","1 atm = 1,013·10⁵ Pa = 760 mmHg; 10 m d'acqua ≈ 1 atm"],
["Archimede","spinta = ρ(liquido) · V(immerso) · g","Frazione immersa = ρ corpo / ρ liquido"],
["Continuità","Q = S·v costante",""],
["Bernoulli","p + ½ρv² + ρgh costante","Torricelli: v = √(2gh)"],
["Poiseuille","Q = πr⁴Δp / (8ηL)","Raggio dimezzato → portata 1/16"],
["Laplace","sfera Δp = 2τ/r · cilindro Δp = τ/r","Bolla con due superfici: 4τ/r"]]],
["Onde e suono",[
["Onda","v = λf · T = 1/f","Cambiando mezzo la frequenza resta uguale"],
["Livello sonoro","β = 10 log(I/I₀), I₀ = 10⁻¹² W/m²","×2 → +3 dB, ×10 → +10 dB"],
["Sorgente puntiforme","I = P/(4πr²)","Distanza doppia → −6 dB"],
["Corda e tubo aperto","f₁ = v/2L, tutte le armoniche","Tubo chiuso: f₁ = v/4L, solo dispari"],
["Doppler","f' = f (v ± v oss)/(v ∓ v sorg)","Segni sopra: avvicinamento"]]],
["Termodinamica",[
["Temperatura","T(K) = T(°C) + 273",""],
["Calore","Q = mcΔT · passaggi di stato Q = mL","Acqua: 1 cal/(g·°C); fusione 80 cal/g"],
["Primo principio","ΔU = Q − L · L = pΔV (isobara)","Isocora L = 0, adiabatica Q = 0, isoterma ΔU = 0"],
["Gas monoatomico","Cv = 3/2 R · Cp = 5/2 R","Biatomico: 5/2 R e 7/2 R"],
["Rendimento","η = L/Q assorbito · Carnot 1 − Tf/Tc","Temperature in kelvin"],
["Entropia e irraggiamento","ΔS = Q/T · P ∝ T⁴",""]]],
["Elettricità e magnetismo",[
["Coulomb e campo","F = kq₁q₂/r² · E = F/q = kq/r²","k = 9·10⁹ N·m²/C²"],
["Ohm e potenza","V = RI · R = ρL/S · P = VI = RI² = V²/R",""],
["Resistenze","serie: somma · parallelo: 1/R = Σ 1/Rᵢ","Condensatori: il contrario"],
["Condensatore","Q = CV · E = ½CV² · C = εS/d","Scarica: τ = RC, dopo τ resta il 37%"],
["Forza magnetica","F = qvB sen θ · F = BIL sen θ","Raggio dell'orbita: r = mv/(qB)"],
["Induzione","f.e.m. = −N ΔΦ/Δt",""]]],
["Ottica e fisica moderna",[
["Snell","n₁ sen i = n₂ sen r · n = c/v","Angolo limite: sen θ = n₂/n₁"],
["Lenti","1/p + 1/q = 1/f · G = −q/p","Potere in diottrie = 1/f (metri)"],
["Fotone","E = hf = hc/λ","hc ≈ 1240 eV·nm; fotoelettrico: K = hf − W"],
["Decadimento","N = N₀ (1/2)^(t/T½)","α: A − 4, Z − 2 · β⁻: Z + 1 · β⁺: Z − 1"],
["Assorbimento","A = −log T = εlc","A = 1 → 10% trasmesso, A = 2 → 1%"]]]],
bio:[
["Numeri da sapere",[
["DNA forma B","0,34 nm tra due basi · circa 10 bp per giro","1000 bp = 340 nm"],
["Nucleosoma","≈147 bp attorno a 2 × (H2A, H2B, H3, H4)","H1 sta sul DNA linker"],
["Ribosomi","procarioti 70S = 50S + 30S · eucarioti 80S = 60S + 40S","Mitocondri: simili ai batterici"],
["Codice genetico","64 codoni: 61 per amminoacidi, 3 di stop","Stop: UAA, UAG, UGA · inizio: AUG (Met)"],
["Cromosomi umani","46 = 22 coppie di autosomi + XX o XY","Gameti: 23"],
["Pompa Na⁺/K⁺","3 Na⁺ fuori, 2 K⁺ dentro per ogni ATP",""]]],
["Dal DNA alla proteina",[
["Regola di Chargaff","A = T, G = C nel doppio filamento","A = 20% → G = 30%"],
["Replicazione","semiconservativa, sintesi 5'→3'","Dopo n cicli: 2ⁿ molecole, 2 con un filamento originale"],
["Codone e anticodone","complementari e antiparalleli","Codone 5'-AUG-3' ↔ anticodone 3'-UAC-5'"],
["Lunghezza della proteina","amminoacidi = nucleotidi codificanti/3 − 1","Si toglie il codone di stop"],
["Maturazione dell'mRNA","cappuccio 5', splicing (GU…AG), poli-A (AAUAAA)",""],
["Mutazioni","silente · missenso · non senso · frameshift","Indel non multipli di 3 → frameshift"]]],
["Problemi di genetica",[
["Aa × Aa","1/4 AA · 1/2 Aa · 1/4 aa","Fratello sano di un malato: portatore con probabilità 2/3"],
["AaBb × AaBb","9 : 3 : 3 : 1","Epistasi recessiva 9:3:4, geni complementari 9:7"],
["Tipi di gameti","2ⁿ (n geni eterozigoti)","Genotipi dall'autoincrocio: 3ⁿ"],
["Almeno uno","1 − probabilità di nessuno","Due figli da portatori: 1 − (3/4)² = 7/16"],
["Hardy-Weinberg","p² + 2pq + q² = 1 · p + q = 1","Malattia 1/10 000 → q = 1/100, portatori ≈ 1/50"],
["Ricombinazione","1 cM = 1% di ricombinanti","Massimo osservabile 50%"],
["Legata all'X","padre malato → tutte le figlie ricevono l'allele, nessun maschio",""]]],
["Ciclo cellulare e meiosi",[
["Quantità di DNA","G1 2C → G2 4C → dopo meiosi I 2C → gamete 1C",""],
["Metafase mitotica umana","46 cromosomi, 92 cromatidi","Anafase: 92 cromosomi"],
["Profase I","23 bivalenti, crossing over nel pachitene",""],
["Non disgiunzione","meiosi I: 2 gameti n + 1, 2 n − 1","Meiosi II: 2 normali, 1 n + 1, 1 n − 1"],
["CDK e cicline","D-CDK4/6 (G1) · E-CDK2 (G1/S) · A-CDK2 (S) · B-CDK1 (M)","p53 → p21 blocca in G1"],
["Apoptosi","estrinseca: caspasi 8 · intrinseca: citocromo c, Apaf-1, caspasi 9","Esecutrici: 3, 6, 7"]]],
["Smistamento e segnali",[
["Segnali di destinazione","NLS nucleo · KDEL ritorno al RE · M6P lisosomi · SKL perossisomi",""],
["Rivestimenti","COPII RE→Golgi · COPI Golgi→RE · clatrina membrana e trans-Golgi",""],
["Motori","chinesine verso (+) · dineina verso (−) · miosina su actina",""],
["Proteine G","Gs ↑cAMP → PKA · Gi ↓cAMP · Gq → PLC → IP₃ (Ca²⁺) + DAG (PKC)",""],
["RTK","dimeri → Tyr-P → Grb2/SOS → Ras → Raf → MEK → ERK",""],
["Giunzioni","strette: claudine · aderenti: caderine-actina · desmosomi: caderine-filamenti intermedi · gap: connessine","Emidesmosomi: integrine-filamenti intermedi"]]]]
};
