## Inštalácia a spustenie

1. **Naklonujte repozitár z GitLabu:**

```bash
git clone https://git.kpi.fei.tuke.sk/python/2026/roman-nesterovych.git
cd roman-nesterovych
```

2. **Vytvorte virtuálne prostredie:**

```bash
python -m venv venv
```

3. **Aktivujte virtuálne prostredie:**

```bash
venv\Scripts\activate
```

4. **Nainštalujte závislosti:**

```bash
pip install -r requirements.txt
```

5. **Nastavenie frontend:**

Frontend je v priečinku `frontend/` a je postavený na Vite, Reacte a TypeScripte. Potrebujete **Node.js 20 alebo novší** (kontrola: `node -v`).

```bash
cd src/frontend
npm install
npm run build
cd ../../
```

6. **Vytvorte konfiguračný súbor `.env` zo vzoru `.env.example`:**

```bash
cd src/backend
copy .env.example .env
```

Potom otvorte súbor `.env` v textovom editore a doplňte vlastné hodnoty (vrátane údajov na pripojenie k databáze MongoDB).

```bash
cd ../../
```

7. **Naplňte databázu produktmi:**

Spustite parser, ktorý stiahne dáta o produktoch zo stránok výrobcov a uloží ich do kolekcie produktov v databáze MongoDB. Príkaz spúšťajte z koreňového adresára projektu, pričom databáza MongoDB musí byť dostupná a súbor `.env` správne vyplnený. Bez tohto kroku bude katalóg produktov prázdny.

```bash
python src/backend/parsers/activate-parser.py
```

8. **Spustite webový server:**

```bash
cd ../
uvicorn backend.main:app --reload
```

## Spustenie testov

Testy slúžia na overenie správnej funkčnosti jednotlivých častí aplikácie, najmä registrácie, prihlasovania, správy používateľov a práce s objednávkami.
Pred spustením testov sa uistite, že:

1.Virtuálne prostredie je aktivované.

2.Všetky potrebné závislosti sú nainštalované (pip install -r requirements.txt).

3.MongoDB databáza je dostupná a konfiguračný súbor .env obsahuje správne údaje na pripojenie.

Dôležité: Testy je potrebné spúšťať z koreňového adresára projektu (roman-nesterovych), aby Python správne našiel všetky moduly a konfiguráciu projektu.

Spustenie všetkých testov:

```bash
pytest -s -v
```
