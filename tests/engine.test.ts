import { describe, expect, it } from 'vitest';
import { simulate, SOURCES } from '../src/engine/index';
import { computeAlimentation } from '../src/engine/alimentation';
import { computeConsommation } from '../src/engine/consommation';
import { computeLogement } from '../src/engine/logement';
import { computeTransport } from '../src/engine/transport';
import type { SimulatorInputs } from '../src/engine/types';

const baseInputs: SimulatorInputs = {
  transport: {
    hasCar: true,
    carEnergy: 'essence',
    carSize: 'berline',
    kmPerYear: 12000,
    bikeShare: 0,
    transitShare: 0,
    switchToEv: false,
    evPriceEur: 30000,
    evAidEur: 0,
    transitPassEurPerMonth: 75,
    bikeEquipmentEur: 800,
  },
  logement: {
    surfaceM2: 100,
    heatingEnergy: 'gaz',
    annualHeatingKwh: null,
    dpeClass: 'D',
    insulationEffort: 0,
    wallAreaM2: null,
    insulationCostPerM2Eur: 180,
    insulationAidPerM2Eur: 0,
    installHeatPump: false,
    heatPumpCostEur: 14500,
    heatPumpAidEur: 0,
    incomeProfile: 'modeste',
  },
  alimentation: { diet: 'carne_moyen', localFood: false, persons: 1 },
  consommation: { smartphoneYears: 2, laptopYears: 4, jeansPerYear: 2, secondHandShare: 0 },
};

describe('déterminisme', () => {
  it('deux appels avec les mêmes entrées produisent des résultats strictement identiques', () => {
    const a = simulate(baseInputs);
    const b = simulate(JSON.parse(JSON.stringify(baseInputs)));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('ne dépend ni de la date ni du hasard', () => {
    const first = JSON.stringify(simulate(baseInputs));
    for (let i = 0; i < 10; i++) {
      expect(JSON.stringify(simulate(baseInputs))).toBe(first);
    }
  });
});

describe('traçabilité des sources', () => {
  it('chaque formule cite des sources existantes', () => {
    const result = simulate(baseInputs);
    const ids = new Set(SOURCES.map((s) => s.id));
    for (const category of result.categories) {
      expect(category.traces.length).toBeGreaterThan(0);
      for (const trace of category.traces) {
        expect(trace.sourceIds.length).toBeGreaterThan(0);
        for (const id of trace.sourceIds) {
          expect(ids.has(id)).toBe(true);
        }
      }
    }
  });
});

describe('transport — valeurs de référence calculées à la main', () => {
  it('situation actuelle : 12 000 km en essence berline', () => {
    const r = computeTransport(baseInputs.transport);
    // 12 000 × 0,218 × 1,12 = 2 929,92 kgCO2e
    expect(r.currentCo2Kg).toBeCloseTo(2929.92, 6);
    // 12 000 × 0,177 €/km = 2 124 €
    expect(r.currentCostEur).toBeCloseTo(2124, 6);
    expect(r.projectedCo2Kg).toBeCloseTo(r.currentCo2Kg, 6);
    expect(r.investmentEur).toBe(0);
  });

  it('projection : VE + 20 % vélo + 10 % bus', () => {
    const r = computeTransport({
      ...baseInputs.transport,
      bikeShare: 0.2,
      transitShare: 0.1,
      switchToEv: true,
      evAidEur: 4000,
    });
    // km restants : 12 000 × 0,7 = 8 400 ; facteur VE berline : 0,103 × 1,12 = 0,11536
    // voiture : 8 400 × 0,11536 = 969,024 ; bus : 1 200 × 0,132 = 158,4 ; vélo : 0
    expect(r.projectedCo2Kg).toBeCloseTo(969.024 + 158.4, 6);
    // coût projeté : 8 400 × 0,069 + 75 × 12 = 579,6 + 900 = 1 479,6 €
    expect(r.projectedCostEur).toBeCloseTo(1479.6, 6);
    expect(r.annualSavingsEur).toBeCloseTo(2124 - 1479.6, 6);
    // investissement : 800 (vélo) + 30 000 (VE) ; aides : 4 000
    expect(r.investmentEur).toBe(30800);
    expect(r.aidsEur).toBe(4000);
    expect(r.paybackYears).toBeCloseTo(26800 / 644.4, 4);
  });

  it('100 % des km reportés au vélo : plus aucune émission', () => {
    const r = computeTransport({ ...baseInputs.transport, bikeShare: 1, transitShare: 0 });
    expect(r.projectedCo2Kg).toBeCloseTo(0, 6);
  });

  it('au-delà de 100 % de reports, les parts sont normalisées proportionnellement', () => {
    const r = computeTransport({ ...baseInputs.transport, bikeShare: 0.8, transitShare: 0.8 });
    // parts normalisées : 50 % vélo, 50 % bus → 6 000 km en bus × 0,132 = 792 kg
    expect(r.projectedCo2Kg).toBeCloseTo(6000 * 0.132, 6);
  });

  it('sans voiture, pas d’émissions voiture', () => {
    const r = computeTransport({ ...baseInputs.transport, hasCar: false, kmPerYear: 0 });
    expect(r.currentCo2Kg).toBe(0);
    expect(r.projectedCo2Kg).toBe(0);
  });
});

describe('logement — valeurs de référence calculées à la main', () => {
  it('situation actuelle : 100 m² DPE D au gaz', () => {
    const r = computeLogement(baseInputs.logement);
    // besoin : 100 × 250 = 25 000 kWh ; émissions : 25 000 × 0,227 = 5 675 kg
    expect(r.currentCo2Kg).toBeCloseTo(5675, 6);
    // coût : 25 000 × 0,118 = 2 950 €
    expect(r.currentCostEur).toBeCloseTo(2950, 6);
  });

  it('projection : isolation 25 % + PAC (profil modeste)', () => {
    const r = computeLogement({
      ...baseInputs.logement,
      insulationEffort: 0.25,
      insulationAidPerM2Eur: 40,
      installHeatPump: true,
    });
    // besoin résiduel : 25 000 × 0,75 = 18 750 kWh ; élec PAC : 18 750 / 3,5 = 5 357,142857 kWh
    // émissions : 5 357,142857 × 0,056 = 300 kg
    expect(r.projectedCo2Kg).toBeCloseTo(300, 4);
    // coût : 5 357,142857 × 0,26 = 1 392,857 €
    expect(r.projectedCostEur).toBeCloseTo(1392.857142857, 4);
    // isolation : 80 m² × 180 € = 14 400 € ; aide : 80 × 40 = 3 200 €
    // PAC : 14 500 € ; aide MPR profil modeste : 4 000 €
    expect(r.investmentEur).toBeCloseTo(14400 + 14500, 6);
    expect(r.aidsEur).toBeCloseTo(3200 + 4000, 6);
    expect(r.annualSavingsEur).toBeCloseTo(2950 - 1392.857142857, 4);
    expect(r.paybackYears).toBeCloseTo((28900 - 7200) / (2950 - 1392.857142857), 3);
  });

  it('consommation saisie prioritaire sur l’estimation DPE', () => {
    const r = computeLogement({ ...baseInputs.logement, annualHeatingKwh: 10000 });
    expect(r.currentCo2Kg).toBeCloseTo(10000 * 0.227, 6);
  });

  it('effort d’isolation borné à 60 %', () => {
    const r = computeLogement({ ...baseInputs.logement, insulationEffort: 0.95 });
    // besoin résiduel = 25 000 × 0,4 = 10 000 kWh → 10 000 × 0,227 = 2 270 kg
    expect(r.projectedCo2Kg).toBeCloseTo(2270, 6);
  });
});

describe('alimentation — valeurs de référence et volet financier', () => {
  it('régime moyen : 2 100 kgCO2e/an/personne et budget de référence 3 720 €/an', () => {
    const r = computeAlimentation({ diet: 'carne_moyen', localFood: false, persons: 1 });
    expect(r.currentCo2Kg).toBe(2100);
    expect(r.projectedCo2Kg).toBe(2100);
    expect(r.currentCostEur).toBeCloseTo(3720, 6);
    expect(r.projectedCostEur).toBeCloseTo(3720, 6);
    expect(r.annualSavingsEur).toBeCloseTo(0, 6);
  });

  it('végétarien + circuits courts : (2 100 − 1 120) − 170 = 810 kg et économie nette', () => {
    const r = computeAlimentation({ diet: 'vegetarien', localFood: true, persons: 1 });
    expect(r.projectedCo2Kg).toBeCloseTo(810, 6);
    // 3 720 × 0,82 × 1,05 = 3 202,92 € → économie ~517,08 €/an
    expect(r.projectedCostEur).toBeCloseTo(3720 * 0.82 * 1.05, 4);
    expect(r.annualSavingsEur).toBeGreaterThan(500);
  });

  it('le régime végétalien est strictement plus sobre en CO₂ et moins cher que le végétarien', () => {
    const veg = computeAlimentation({ diet: 'vegetarien', localFood: false, persons: 1 });
    const vegan = computeAlimentation({ diet: 'vegetalien', localFood: false, persons: 1 });
    expect(vegan.projectedCo2Kg).toBeLessThan(veg.projectedCo2Kg);
    expect(vegan.projectedCo2Kg).toBeCloseTo(2100 * 0.33, 6);
    expect(vegan.projectedCostEur).toBeLessThan(veg.projectedCostEur);
    expect(vegan.annualSavingsEur).toBeCloseTo(3720 * 0.25, 4);
  });

  it('multiplie émissions et budget par le nombre de personnes', () => {
    const r = computeAlimentation({ diet: 'carne_moyen', localFood: false, persons: 3 });
    expect(r.currentCo2Kg).toBe(6300);
    expect(r.currentCostEur).toBe(3720 * 3);
  });
});

describe('consommation — valeurs de référence et volet financier', () => {
  it('situation actuelle : 70/2 + 200/4 + 2×25 = 135 kg et 590 €/an', () => {
    const r = computeConsommation(baseInputs.consommation);
    expect(r.currentCo2Kg).toBeCloseTo(135, 6);
    expect(r.projectedCo2Kg).toBeCloseTo(135, 6);
    // 500/2 + 800/4 + 2×70 = 590 €
    expect(r.currentCostEur).toBeCloseTo(590, 6);
    expect(r.projectedCostEur).toBeCloseTo(590, 6);
    expect(r.annualSavingsEur).toBeCloseTo(0, 6);
  });

  it('durées de vie allongées + 50 % seconde main réduisent CO₂ et budget', () => {
    const r = computeConsommation({ smartphoneYears: 5, laptopYears: 8, jeansPerYear: 2, secondHandShare: 0.5 });
    // (70/5 + 200/8 + 50) × (0,5 + 0,5×0,3) = 89 × 0,65 = 57,85
    expect(r.projectedCo2Kg).toBeCloseTo(57.85, 6);
    // (500/5 + 800/8 + 140) × (0,5 + 0,5×0,6) = 340 × 0,8 = 272 €
    expect(r.projectedCostEur).toBeCloseTo(272, 6);
    expect(r.annualSavingsEur).toBeCloseTo(318, 6);
  });
});

describe('agrégation', () => {
  it('les totaux sont la somme des catégories', () => {
    const r = simulate(baseInputs);
    const sumCurrent = r.categories.reduce((acc, c) => acc + c.currentCo2Kg, 0);
    expect(r.totalCurrentCo2Kg).toBeCloseTo(sumCurrent, 6);
    expect(r.categories.map((c) => c.category)).toEqual([
      'Transport',
      'Logement',
      'Alimentation',
      'Consommation',
    ]);
  });
});
