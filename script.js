const retireeEarlyFactors = {
  60: 1.00,
  59: 0.95,
  58: 0.90,
  57: 0.85,
  56: 0.80,
  55: 0.75,
  54: 0.70,
  53: 0.65,
  52: 0.60,
  51: 0.55,
  50: 0.50
};

const termineeEarlyFactors = {
  65: 1.00,
  64: 0.92,
  63: 0.85,
  62: 0.79,
  61: 0.73,
  60: 0.67,
  59: 0.63,
  58: 0.58,
  57: 0.54,
  56: 0.50,
  55: 0.47,
  54: 0.44,
  53: 0.41,
  52: 0.38,
  51: 0.36,
  50: 0.34
};

const defaultPaymentOptionFactors = {
  basicFiveYearCertain: 1.00,
  tenYearCertain: 0.989,
  fifteenYearCertain: 0.970,
  jointOnePercent: 0.999,
  jointFiftyPercent: 0.947,
  jointSeventyFivePercent: 0.922,
  jointOneHundredPercent: 0.899
};

const defaultValues = {
  currentAge: 50,
  maritalStatus: "married",
  spouseAge: 48,
  participantLifeExpectancy: 90,
  pensionServiceYears: 25,
  retirementAge: 60,
  pensionStartAge: 60,
  pensionStatus: "auto",
  finalAverageMonthlyPay: 12000,
  estimatedMonthlySocialSecurity: 3000,
  pensionServiceOverride: "",
  benefitServiceYears: 25,
  vestingServiceYears: 25,
  vestingOverride: "auto",
  regularEmployee: true,
  disabilityMode: false,
  usePayProjection: false,
  currentMonthlyPay: 10000,
  annualPayGrowthRate: 3,
  socialSecurityAgeBasis: "fra",
  manualSocialSecurityOffset: "",
  useManualSocialSecurityOffset: false,
  paymentOption: "basicFiveYearCertain",
  qjsaFactor: 0.947,
  spouseLifeExpectancy: 92,
  survivorContinuationPercentage: 0.5,
  guaranteedPeriod: 5,
  inflationMode: "nominal",
  inflationRate: 2.5,
  discountRate: 4,
  federalTaxRate: 22,
  stateTaxRate: 0,
  scenarioName: "Retire at 60"
};

const comparisonAges = [55, 60, 62, 65];
const scenarioStorageKey = "exxon-pension-scenarios-v1";
let latestResults = null;

function getNumber(id, fallback = 0) {
  const element = document.getElementById(id);
  const value = Number.parseFloat(element.value);
  return Number.isFinite(value) ? value : fallback;
}

function getOptionalNumber(id) {
  const value = document.getElementById(id).value;
  if (value === "") return null;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getPaymentOptionFactors() {
  const factors = { ...defaultPaymentOptionFactors };
  document.querySelectorAll("[data-factor-key]").forEach((input) => {
    const value = Number.parseFloat(input.value);
    if (Number.isFinite(value)) {
      factors[input.dataset.factorKey] = value;
    }
  });
  factors.qjsa = getNumber("qjsaFactor", defaultValues.qjsaFactor);
  return factors;
}

function getInputs(overrides = {}) {
  const base = {
    currentAge: getNumber("currentAge", defaultValues.currentAge),
    maritalStatus: document.getElementById("maritalStatus").value,
    spouseAge: getNumber("spouseAge", defaultValues.spouseAge),
    participantLifeExpectancy: getNumber("participantLifeExpectancy", defaultValues.participantLifeExpectancy),
    pensionServiceYears: getNumber("pensionServiceYears", defaultValues.pensionServiceYears),
    retirementAge: getNumber("retirementAge", defaultValues.retirementAge),
    pensionStartAge: getNumber("pensionStartAge", defaultValues.pensionStartAge),
    pensionStatus: document.getElementById("pensionStatus").value,
    finalAverageMonthlyPay: getNumber("finalAverageMonthlyPay", defaultValues.finalAverageMonthlyPay),
    estimatedMonthlySocialSecurity: getNumber("estimatedMonthlySocialSecurity", defaultValues.estimatedMonthlySocialSecurity),
    hireDate: document.getElementById("hireDate").value,
    terminationDate: document.getElementById("terminationDate").value,
    pensionServiceOverride: getOptionalNumber("pensionServiceOverride"),
    benefitServiceYears: getNumber("benefitServiceYears", defaultValues.benefitServiceYears),
    vestingServiceYears: getNumber("vestingServiceYears", defaultValues.vestingServiceYears),
    vestingOverride: document.getElementById("vestingOverride").value,
    regularEmployee: document.getElementById("regularEmployee").checked,
    disabilityMode: document.getElementById("disabilityMode").checked,
    usePayProjection: document.getElementById("usePayProjection").checked,
    currentMonthlyPay: getNumber("currentMonthlyPay", defaultValues.currentMonthlyPay),
    annualPayGrowthRate: getNumber("annualPayGrowthRate", defaultValues.annualPayGrowthRate) / 100,
    socialSecurityAgeBasis: document.getElementById("socialSecurityAgeBasis").value,
    manualSocialSecurityOffset: getOptionalNumber("manualSocialSecurityOffset"),
    useManualSocialSecurityOffset: document.getElementById("useManualSocialSecurityOffset").checked,
    paymentOption: document.getElementById("paymentOption").value,
    paymentOptionFactors: getPaymentOptionFactors(),
    spouseLifeExpectancy: getNumber("spouseLifeExpectancy", defaultValues.spouseLifeExpectancy),
    survivorContinuationPercentage: getNumber("survivorContinuationPercentage", defaultValues.survivorContinuationPercentage),
    guaranteedPeriod: getNumber("guaranteedPeriod", defaultValues.guaranteedPeriod),
    inflationMode: document.getElementById("inflationMode").value,
    inflationRate: getNumber("inflationRate", defaultValues.inflationRate) / 100,
    discountRate: getNumber("discountRate", defaultValues.discountRate) / 100,
    federalTaxRate: getNumber("federalTaxRate", defaultValues.federalTaxRate) / 100,
    stateTaxRate: getNumber("stateTaxRate", defaultValues.stateTaxRate) / 100
  };

  return { ...base, ...overrides };
}

function yearsBetweenDates(start, end) {
  if (!start || !end) return null;
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate <= startDate) {
    return null;
  }
  return (endDate - startDate) / (365.25 * 24 * 60 * 60 * 1000);
}

function getPensionServiceYears(inputs) {
  if (inputs.pensionServiceOverride !== null) return inputs.pensionServiceOverride;
  const datedService = yearsBetweenDates(inputs.hireDate, inputs.terminationDate);
  return datedService !== null ? datedService : inputs.pensionServiceYears;
}

function getProjectedFinalAveragePay(inputs) {
  if (!inputs.usePayProjection) return inputs.finalAverageMonthlyPay;
  const yearsUntilRetirement = Math.max(0, inputs.retirementAge - inputs.currentAge);
  return inputs.currentMonthlyPay * Math.pow(1 + inputs.annualPayGrowthRate, yearsUntilRetirement);
}

function determineVestingStatus(inputs) {
  if (inputs.vestingOverride === "vested") return true;
  if (inputs.vestingOverride === "notVested") return false;
  return inputs.vestingServiceYears >= 5 || inputs.currentAge >= 65;
}

function determineParticipantStatus(inputs) {
  if (inputs.pensionStatus === "retiree") return "retiree";
  if (inputs.pensionStatus === "terminee") return "terminee";
  const isRetiree = inputs.regularEmployee === true && inputs.benefitServiceYears >= 15 && inputs.retirementAge >= 55;
  return isRetiree ? "retiree" : "terminee";
}

function calculateGrossFormulaBenefit(inputs) {
  return 0.016 * getPensionServiceYears(inputs) * getProjectedFinalAveragePay(inputs);
}

function calculateSocialSecurityOffset(inputs) {
  if (inputs.useManualSocialSecurityOffset && inputs.manualSocialSecurityOffset !== null) {
    return inputs.manualSocialSecurityOffset;
  }
  const pensionServiceYears = getPensionServiceYears(inputs);
  const offsetPercentage = Math.min(0.015 * pensionServiceYears, 0.50);
  return inputs.estimatedMonthlySocialSecurity * offsetPercentage;
}

function calculateBasicPension(grossFormulaBenefit, socialSecurityOffset) {
  return Math.max(0, grossFormulaBenefit - socialSecurityOffset);
}

function getEarlyCommencementFactor(status, pensionStartAge, disabilityMode = false) {
  const age = Math.floor(pensionStartAge);

  if (status === "retiree") {
    if (age >= 60) return 1.00;
    if (age < 55 && !disabilityMode) return null;
    return retireeEarlyFactors[age] ?? null;
  }

  if (status === "terminee") {
    if (age >= 65) return 1.00;
    return termineeEarlyFactors[age] ?? null;
  }

  return null;
}

function applyEarlyCommencementFactor(basicPension, factor) {
  return factor === null ? 0 : basicPension * factor;
}

function applyPaymentOptionFactor(monthlyPension, inputs) {
  const factor = inputs.paymentOptionFactors[inputs.paymentOption] ?? 1;
  return monthlyPension * factor;
}

function calculatePreSocialSecurityPension(inputs, status, socialSecurityOffset) {
  if (status === "retiree" && inputs.pensionStartAge < 62) {
    return socialSecurityOffset;
  }
  return 0;
}

function calculateAnnualInflationAdjustedTotal(monthlyPension, years, inflationRate) {
  let total = 0;
  for (let year = 0; year < years; year += 1) {
    total += (monthlyPension * 12) / Math.pow(1 + inflationRate, year);
  }
  return total;
}

function calculateLifetimeIncome(inputs, monthlyPension, preSSPension) {
  const participantYearsReceiving = Math.max(0, inputs.participantLifeExpectancy - inputs.pensionStartAge);
  const preSSYears = inputs.pensionStartAge < 62 ? Math.min(62 - inputs.pensionStartAge, participantYearsReceiving) : 0;
  const postSSYears = Math.max(0, participantYearsReceiving - preSSYears);
  const before62Monthly = monthlyPension + preSSPension;

  if (inputs.inflationMode === "purchasingPower") {
    return calculateAnnualInflationAdjustedTotal(before62Monthly, preSSYears, inputs.inflationRate) +
      calculateAnnualInflationAdjustedTotal(monthlyPension, postSSYears, inputs.inflationRate);
  }

  return before62Monthly * 12 * preSSYears + monthlyPension * 12 * postSSYears;
}

function calculateSurvivorBenefit(inputs, monthlyPension) {
  const participantYearsReceiving = Math.max(0, inputs.participantLifeExpectancy - inputs.pensionStartAge);
  const survivorMonthlyBenefit = monthlyPension * inputs.survivorContinuationPercentage;
  const spouseAgeAtParticipantDeath = inputs.spouseAge + participantYearsReceiving;
  const survivorYearsReceiving = inputs.maritalStatus === "married"
    ? Math.max(0, inputs.spouseLifeExpectancy - spouseAgeAtParticipantDeath)
    : 0;
  const survivorTotal = survivorMonthlyBenefit * 12 * survivorYearsReceiving;

  return {
    survivorMonthlyBenefit,
    survivorYearsReceiving,
    survivorTotal
  };
}

function calculatePresentValue(cashflows, discountRate) {
  return cashflows.reduce((total, cashflow, index) => {
    return total + cashflow / Math.pow(1 + discountRate, index + 1);
  }, 0);
}

function buildParticipantCashflows(inputs, monthlyPension, preSSPension) {
  const years = Math.ceil(Math.max(0, inputs.participantLifeExpectancy - inputs.pensionStartAge));
  return Array.from({ length: years }, (_, index) => {
    const age = inputs.pensionStartAge + index;
    const monthly = age < 62 ? monthlyPension + preSSPension : monthlyPension;
    return monthly * 12;
  });
}

function buildSurvivorCashflows(inputs, survivorMonthlyBenefit) {
  if (inputs.maritalStatus !== "married") return [];
  const participantYearsReceiving = Math.max(0, inputs.participantLifeExpectancy - inputs.pensionStartAge);
  const spouseAgeAtParticipantDeath = inputs.spouseAge + participantYearsReceiving;
  const survivorYearsReceiving = Math.ceil(Math.max(0, inputs.spouseLifeExpectancy - spouseAgeAtParticipantDeath));
  const offsetYears = Math.ceil(participantYearsReceiving);
  const cashflows = Array.from({ length: offsetYears }, () => 0);
  cashflows.push(...Array.from({ length: survivorYearsReceiving }, () => survivorMonthlyBenefit * 12));
  return cashflows;
}

function validateInputs(inputs, status, earlyFactor) {
  const warnings = [];

  if (inputs.currentAge < 18 || inputs.currentAge > 80) {
    warnings.push("Current age must be between 18 and 80.");
  }
  if (inputs.retirementAge < inputs.currentAge) {
    warnings.push("Retirement age must be greater than or equal to current age.");
  }
  if (inputs.pensionStartAge < 50) {
    warnings.push("Pension start age must be at least 50.");
  }
  if (inputs.pensionStartAge < inputs.retirementAge) {
    warnings.push("Pension start age cannot be before retirement age.");
  }
  if (getPensionServiceYears(inputs) < 0) {
    warnings.push("Pension service years cannot be negative.");
  }
  if (getProjectedFinalAveragePay(inputs) < 0) {
    warnings.push("Final average monthly pay cannot be negative.");
  }
  if (inputs.estimatedMonthlySocialSecurity < 0) {
    warnings.push("Estimated Social Security benefit cannot be negative.");
  }
  if (inputs.participantLifeExpectancy <= inputs.pensionStartAge) {
    warnings.push("Life expectancy must be greater than pension start age.");
  }
  if (inputs.maritalStatus === "married" && inputs.spouseLifeExpectancy <= inputs.spouseAge) {
    warnings.push("Spouse life expectancy must be greater than spouse current age.");
  }
  if (!determineVestingStatus(inputs)) {
    warnings.push("Based on these assumptions, the participant may not be vested and may not receive a pension benefit.");
  }
  if (status === "terminee") {
    warnings.push("Based on these assumptions, the participant may be treated as a terminee rather than a retiree. Early commencement reductions may be larger.");
  }
  if (earlyFactor === null) {
    warnings.push("This starting age may not be available under the simplified assumptions in this calculator.");
  }
  if (inputs.paymentOption !== "basicFiveYearCertain") {
    warnings.push("Payment option adjustments are simplified estimates. Actual plan factors may differ.");
  }
  if (inputs.inflationMode === "purchasingPower") {
    warnings.push("Inflation-adjusted purchasing power is a planning illustration only and does not imply the pension receives a COLA.");
  }

  return warnings;
}

function calculatePension(overrides = {}) {
  const inputs = getInputs(overrides);
  const vested = determineVestingStatus(inputs);
  const status = determineParticipantStatus(inputs);
  const earlyFactor = getEarlyCommencementFactor(status, inputs.pensionStartAge, inputs.disabilityMode);
  const grossFormulaBenefit = calculateGrossFormulaBenefit(inputs);
  const socialSecurityOffset = calculateSocialSecurityOffset(inputs);
  const basicPension = vested ? calculateBasicPension(grossFormulaBenefit, socialSecurityOffset) : 0;
  const commencementAdjustedPension = applyEarlyCommencementFactor(basicPension, earlyFactor);
  const paymentOptionFactor = inputs.paymentOptionFactors[inputs.paymentOption] ?? 1;
  const paymentOptionAdjustedPension = applyPaymentOptionFactor(commencementAdjustedPension, inputs);
  const preSocialSecurityPension = calculatePreSocialSecurityPension(inputs, status, socialSecurityOffset);
  const before62Monthly = paymentOptionAdjustedPension + preSocialSecurityPension;
  const annualPension = paymentOptionAdjustedPension * 12;
  const lifetimeIncome = calculateLifetimeIncome(inputs, paymentOptionAdjustedPension, preSocialSecurityPension);
  const survivor = calculateSurvivorBenefit(inputs, paymentOptionAdjustedPension);
  const participantPV = calculatePresentValue(buildParticipantCashflows(inputs, paymentOptionAdjustedPension, preSocialSecurityPension), inputs.discountRate);
  const survivorPV = calculatePresentValue(buildSurvivorCashflows(inputs, survivor.survivorMonthlyBenefit), inputs.discountRate);
  const combinedLifetimeValue = lifetimeIncome + survivor.survivorTotal;
  const taxRate = Math.min(0.95, Math.max(0, inputs.federalTaxRate + inputs.stateTaxRate));
  const afterTaxMonthly = paymentOptionAdjustedPension * (1 - taxRate);
  const warnings = validateInputs(inputs, status, earlyFactor);

  return {
    inputs,
    status,
    earlyFactor,
    grossFormulaBenefit,
    socialSecurityOffset,
    basicPension,
    commencementAdjustedPension,
    paymentOptionFactor,
    paymentOptionAdjustedPension,
    preSocialSecurityPension,
    before62Monthly,
    after62Monthly: paymentOptionAdjustedPension,
    annualPension,
    lifetimeIncome,
    survivor,
    participantPV,
    survivorPV,
    totalPresentValue: participantPV + survivorPV,
    combinedLifetimeValue,
    afterTaxMonthly,
    warnings
  };
}

function updateText(id, value) {
  document.getElementById(id).textContent = value;
}

function updateResults(results) {
  latestResults = results;

  updateText("mainMonthlyPension", formatCurrency(results.paymentOptionAdjustedPension));
  updateText("annualPension", formatCurrency(results.annualPension));
  updateText("statusUsed", capitalize(results.status));
  updateText("earlyFactorUsed", results.earlyFactor === null ? "N/A" : formatPercent(results.earlyFactor));
  updateText("afterTaxMonthly", formatCurrency(results.afterTaxMonthly));
  updateText("basicAge65Pension", formatCurrency(results.basicPension));
  updateText("grossFormulaBenefit", formatCurrency(results.grossFormulaBenefit));
  updateText("socialSecurityOffset", formatCurrency(results.socialSecurityOffset));
  updateText("paymentOptionFactor", formatPercent(results.paymentOptionFactor));
  updateText("timelineStart", `Age ${results.inputs.pensionStartAge}`);
  updateText("timelineEnd", `Age ${results.inputs.participantLifeExpectancy}`);
  updateText("before62Pension", `${formatCurrency(results.before62Monthly)}/mo`);
  updateText("after62Pension", `${formatCurrency(results.after62Monthly)}/mo`);
  updateText("lifetimePension", formatCurrency(results.lifetimeIncome));
  updateText("survivorMonthlyBenefit", formatCurrency(results.survivor.survivorMonthlyBenefit));
  updateText("survivorTotal", formatCurrency(results.survivor.survivorTotal));
  updateText("combinedLifetimeValue", formatCurrency(results.combinedLifetimeValue));
  updateText("totalPresentValue", formatCurrency(results.totalPresentValue));

  const preSSNote = results.preSocialSecurityPension > 0
    ? `From age ${results.inputs.pensionStartAge} to 62: ${formatCurrency(results.before62Monthly)}/month. After age 62: ${formatCurrency(results.after62Monthly)}/month.`
    : "No temporary Pre-Social Security Pension is estimated under these assumptions.";
  updateText("preSocialSecurityNote", preSSNote);

  updateBars(results);
  updateWarnings(results.warnings);
  updateComparisonTable(results.inputs);
}

function updateBars(results) {
  const maxValue = Math.max(results.before62Monthly, results.after62Monthly, 1);
  const pensionWidth = Math.min(100, (results.after62Monthly / maxValue) * 100);
  const preSsWidth = Math.min(100, (results.before62Monthly / maxValue) * 100);

  document.getElementById("pensionBar").style.width = `${pensionWidth}%`;
  document.getElementById("preSsBar").style.width = `${preSsWidth}%`;
  updateText("pensionBarValue", formatCurrency(results.after62Monthly));
  updateText("preSsBarValue", formatCurrency(results.before62Monthly));
  document.getElementById("preSsBarRow").hidden = results.preSocialSecurityPension <= 0;
}

function updateWarnings(warnings) {
  const panel = document.getElementById("warningsPanel");
  const list = document.getElementById("warningsList");
  list.innerHTML = "";

  warnings.forEach((warning) => {
    const item = document.createElement("li");
    item.textContent = warning;
    list.appendChild(item);
  });

  panel.hidden = warnings.length === 0;
}

function updateComparisonTable(baseInputs) {
  const body = document.getElementById("comparisonTableBody");
  body.innerHTML = "";

  comparisonAges.forEach((age) => {
    const inputs = { ...baseInputs, pensionStartAge: age, retirementAge: Math.min(age, baseInputs.retirementAge) };
    const result = calculatePension(inputs);
    const row = document.createElement("tr");
    const values = [
      age,
      capitalize(result.status),
      result.earlyFactor === null ? "N/A" : formatPercent(result.earlyFactor),
      formatCurrency(result.paymentOptionAdjustedPension),
      formatCurrency(result.annualPension),
      formatCurrency(result.preSocialSecurityPension),
      formatCurrency(result.lifetimeIncome)
    ];

    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    body.appendChild(row);
  });
}

function updateScenarioTable() {
  const body = document.getElementById("scenarioTableBody");
  const scenarios = loadScenarios();
  body.innerHTML = "";

  if (scenarios.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 7;
    cell.textContent = "No saved scenarios yet.";
    row.appendChild(cell);
    body.appendChild(row);
    return;
  }

  scenarios.forEach((scenario, index) => {
    const row = document.createElement("tr");
    [
      scenario.name,
      scenario.retirementAge,
      scenario.pensionStartAge,
      formatCurrency(scenario.monthlyPension),
      formatCurrency(scenario.annualPension),
      formatCurrency(scenario.lifetimeTotal)
    ].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const actionCell = document.createElement("td");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "delete";
    button.textContent = "Delete";
    button.addEventListener("click", () => deleteScenario(index));
    actionCell.appendChild(button);
    row.appendChild(actionCell);
    body.appendChild(row);
  });
}

function loadScenarios() {
  try {
    return JSON.parse(localStorage.getItem(scenarioStorageKey)) ?? [];
  } catch (error) {
    return [];
  }
}

function saveScenario() {
  const result = latestResults ?? calculatePension();
  const name = document.getElementById("scenarioName").value.trim() || `Scenario ${loadScenarios().length + 1}`;
  const scenarios = loadScenarios();
  const scenario = {
    name,
    currentAge: result.inputs.currentAge,
    retirementAge: result.inputs.retirementAge,
    pensionStartAge: result.inputs.pensionStartAge,
    pensionServiceYears: getPensionServiceYears(result.inputs),
    finalAverageMonthlyPay: getProjectedFinalAveragePay(result.inputs),
    estimatedMonthlySocialSecurity: result.inputs.estimatedMonthlySocialSecurity,
    maritalStatus: result.inputs.maritalStatus,
    spouseAge: result.inputs.spouseAge,
    participantLifeExpectancy: result.inputs.participantLifeExpectancy,
    spouseLifeExpectancy: result.inputs.spouseLifeExpectancy,
    paymentOption: result.inputs.paymentOption,
    monthlyPension: result.paymentOptionAdjustedPension,
    annualPension: result.annualPension,
    lifetimeTotal: result.lifetimeIncome
  };

  scenarios.unshift(scenario);
  localStorage.setItem(scenarioStorageKey, JSON.stringify(scenarios.slice(0, 12)));
  updateScenarioTable();
}

function deleteScenario(index) {
  const scenarios = loadScenarios();
  scenarios.splice(index, 1);
  localStorage.setItem(scenarioStorageKey, JSON.stringify(scenarios));
  updateScenarioTable();
}

function resetInputs() {
  Object.entries(defaultValues).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (!element) return;
    if (element.type === "checkbox") {
      element.checked = Boolean(value);
    } else {
      element.value = value;
    }
  });

  document.querySelectorAll("[data-factor-key]").forEach((input) => {
    input.value = defaultPaymentOptionFactors[input.dataset.factorKey].toFixed(3);
  });

  document.getElementById("hireDate").value = "";
  document.getElementById("terminationDate").value = "";
  document.getElementById("advancedPanel").open = false;
  handleMaritalStatus();
  runCalculation();
}

function formatCurrency(value) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return safeValue.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
}

function formatPercent(value) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return `${Math.round(safeValue * 100)}%`;
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function handleMaritalStatus() {
  const isMarried = document.getElementById("maritalStatus").value === "married";
  document.querySelectorAll(".spouse-field").forEach((field) => {
    field.hidden = !isMarried;
  });
}

function runCalculation() {
  handleMaritalStatus();
  const results = calculatePension();
  updateResults(results);
}

document.querySelectorAll("input, select").forEach((input) => {
  input.addEventListener("input", runCalculation);
  input.addEventListener("change", runCalculation);
});

document.getElementById("saveScenarioButton").addEventListener("click", saveScenario);
document.getElementById("resetButton").addEventListener("click", resetInputs);

runCalculation();
updateScenarioTable();
