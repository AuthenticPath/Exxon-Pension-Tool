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
const tooltipStorageKey = "exxon-pension-tooltips-enabled";
const tooltipModeStorageKey = "exxon-pension-tooltip-mode";
let latestResults = null;
let activeTooltipTrigger = null;
let floatingTooltip = null;

const fieldTooltips = {
  currentAge: "Your current age today. The calculator uses this to check whether the retirement age you enter is possible and to estimate how many years remain before retirement.",
  maritalStatus: "Choose married if you want to model survivor income for a spouse or partner. Choose single if no survivor benefit should be estimated.",
  spouseAge: "Your spouse or partner's current age. This matters because survivor benefits may be paid after the participant dies, and the tool needs an age to estimate how long those survivor payments might last.",
  participantLifeExpectancy: "The age through which you want to estimate payments for the participant. For example, age 90 means the tool estimates pension checks from the pension start age through age 90.",
  pensionServiceYears: "The number of years that count toward the pension formula. More pension service usually increases the estimated pension because the formula multiplies pay by years of service.",
  retirementAge: "The age when you expect to stop working for ExxonMobil. This can affect whether the tool treats the person as a retiree or a terminee.",
  pensionStartAge: "The age when pension payments are expected to begin. Starting earlier can reduce the monthly pension because early commencement factors may apply.",
  pensionStatus: "Auto-detect lets the tool decide retiree or terminee treatment from the age and service inputs. Retiree treatment is usually more favorable for early starts. Terminee treatment usually has larger reductions.",
  finalAverageMonthlyPay: "The monthly pay amount used in the pension formula. In this simplified tool, it is the final average pensionable pay before retirement, not total household income.",
  estimatedMonthlySocialSecurity: "Your estimated monthly Social Security retirement benefit. The ExxonMobil pension formula shown here subtracts part of this amount through a Social Security offset.",
  hireDate: "Optional. Enter the original hire date if you want the tool to estimate service from dates instead of relying only on the manual years-of-service field.",
  terminationDate: "Optional. Enter the expected date employment ends. If both hire date and termination date are entered, the tool can estimate service years between those dates.",
  pensionServiceOverride: "Optional. Use this when you know the exact pension service number from plan records. If entered, it overrides the basic service field and date-based estimate.",
  benefitServiceYears: "Benefit service is used here to decide retiree treatment. Under the simplified rule, retiree treatment requires at least 15 years of benefit service and retirement at age 55 or later.",
  vestingServiceYears: "Vesting service helps determine whether a pension benefit may be payable at all. In this tool, 5 or more years means vested under the simplified rule.",
  vestingOverride: "Use Auto-calculate unless you already know the vesting answer. If you choose Not vested, the tool estimates no pension benefit.",
  currentMonthlyPay: "Current monthly pensionable pay before future raises. This is only used when the pay projection checkbox is turned on.",
  annualPayGrowthRate: "The assumed annual raise rate used to project final average pay. For example, 3 means 3 percent per year.",
  socialSecurityAgeBasis: "A note about which Social Security estimate you are entering. This first version does not change the Social Security number automatically by age, but the label helps document the assumption.",
  manualSocialSecurityOffset: "Optional. Use this if an official or advisor-provided Social Security offset is known. This can be different from the simple estimate calculated from the Social Security benefit field.",
  paymentOption: "The form of pension payment. Some options pay only for the participant's life. Some provide continued payments to a survivor. Options with more protection usually reduce the participant's monthly amount.",
  qjsaFactor: "The estimated reduction factor for the Qualified Joint and Survivor Annuity option. A factor of 0.947 means the pension is estimated at 94.7 percent of the basic amount.",
  factorBasic: "The adjustment factor for the basic 5-year certain and life form. A factor of 1.000 means no reduction is applied.",
  factorTen: "The adjustment factor for the 10-year certain and life option. Lower than 1.000 means the monthly pension is reduced to provide the longer guarantee.",
  factorFifteen: "The adjustment factor for the 15-year certain and life option. Lower than 1.000 means the monthly pension is reduced to provide the longer guarantee.",
  factorJointOne: "The adjustment factor for the 1 percent joint annuity option. This is a rough approximation only.",
  factorJointFifty: "The adjustment factor for the 50 percent joint annuity option. This reduces the participant's benefit so a survivor benefit can continue after death.",
  factorJointSeventyFive: "The adjustment factor for the 75 percent joint annuity option. Higher survivor protection usually means a lower participant monthly benefit.",
  factorJointHundred: "The adjustment factor for the 100 percent joint annuity option. This estimates the reduction for continuing the same monthly amount to a survivor.",
  spouseLifeExpectancy: "The age through which you want to estimate survivor payments. This is only used for married scenarios.",
  survivorContinuationPercentage: "The percent of the participant's adjusted monthly pension estimated to continue to the survivor. For example, 50 percent means the survivor benefit is half of the participant amount.",
  guaranteedPeriod: "The period during which payments may continue to a beneficiary if the participant dies early. This field is included for planning context; this simplified model focuses mainly on survivor continuation.",
  inflationMode: "Nominal dollars means future dollars are not adjusted. Inflation-adjusted purchasing power discounts future payments to illustrate what they may feel like after inflation.",
  inflationRate: "The inflation assumption used only for purchasing-power illustrations. It does not mean the pension itself receives cost-of-living increases.",
  discountRate: "The rate used to estimate present value. Present value asks: what is a future stream of pension payments worth today, using this discount rate?",
  federalTaxRate: "The rough federal tax rate used for the after-tax monthly estimate. This is not tax advice and does not replace a tax projection.",
  stateTaxRate: "The rough state tax rate used for the after-tax monthly estimate. Use 0 if no state income tax estimate should be applied.",
  scenarioName: "A name for the assumptions you want to save, such as Retire at 60 or Start pension at 65."
};

const checkboxTooltips = {
  regularEmployee: "Leave this checked when modeling a regular employee. The simplified retiree-status rule requires regular employee status, age 55 or later, and at least 15 years of benefit service.",
  disabilityMode: "Turn this on only when intentionally modeling disability retirement. It allows retiree early-start factors below age 55, which normal retiree modeling usually should not use.",
  usePayProjection: "Turn this on if you want the tool to estimate final average pay from current pay, expected raises, and years until retirement.",
  useManualSocialSecurityOffset: "Turn this on when you want to use the manual offset field instead of the tool's simple Social Security offset calculation."
};

const extendedFieldTooltips = {
  currentAge: "What it means: Your age right now. Why it matters: the calculator checks whether your planned retirement age is realistic and uses this age to figure out how many years are left before retirement. Example: if you are 50 and enter retirement age 60, the tool assumes 10 more years until retirement.",
  maritalStatus: "What it means: Whether the estimate should include a spouse or partner. Why it matters: survivor benefits only make sense when there is another person who may receive payments after the participant dies. Example: choose Married if you want to estimate a 50 percent survivor benefit for a spouse.",
  spouseAge: "What it means: your spouse or partner's age today. Why it matters: survivor income is based partly on how long the spouse may live after the participant dies. Example: if the participant is expected to live to 90 and the spouse is younger, survivor payments may continue for several years after that.",
  participantLifeExpectancy: "What it means: the age you want to use as the participant's ending age for lifetime-income estimates. Why it matters: a pension that starts earlier or lasts longer can have a much larger lifetime total. Example: starting at age 60 and estimating through age 90 means 30 years of pension checks.",
  pensionServiceYears: "What it means: the number of service years counted in the pension formula. Why it matters: this is one of the biggest drivers of the benefit because the formula multiplies pay by service years. Example: 30 years of service creates a larger estimate than 20 years with the same pay.",
  retirementAge: "What it means: the age when the person expects to stop working for ExxonMobil. Why it matters: this helps decide whether the person is modeled as a retiree or a terminee. Retiree treatment can be more favorable. Example: age 55 with 15 years of benefit service may qualify for retiree treatment in this simplified model.",
  pensionStartAge: "What it means: the age when pension checks begin. Why it matters: starting before the normal unreduced age can lower the monthly amount. Example: a retiree starting at 55 uses a 75 percent factor, while starting at 60 uses 100 percent in this simplified model.",
  pensionStatus: "What it means: how the calculator treats the participant for early-start rules. Why it matters: retiree and terminee rules use different reduction tables. Auto-detect is usually best unless you already know the correct treatment. Example: a terminee starting at 60 may receive a much lower factor than a retiree starting at 60.",
  finalAverageMonthlyPay: "What it means: the monthly pay amount used in the pension formula. Why it matters: higher pensionable pay increases the estimated pension. This is not total household income; it is the plan-related pay assumption. Example: entering 12000 means the tool uses $12,000 per month in the formula.",
  estimatedMonthlySocialSecurity: "What it means: an estimate of the monthly Social Security retirement benefit. Why it matters: this formula subtracts a Social Security offset from the gross pension amount. Example: if Social Security is estimated at $3,000 and the offset percentage is 37.5 percent, the offset is $1,125.",
  hireDate: "What it means: the date employment began. Why it matters: if you enter both hire date and termination date, the tool can estimate service years from dates. Example: a hire date in 1995 and retirement date in 2025 is roughly 30 years of service.",
  terminationDate: "What it means: the expected date employment ends. Why it matters: together with hire date, it gives the tool another way to estimate service. Example: if someone expects to retire on December 31, 2030, enter that date to estimate service through that point.",
  pensionServiceOverride: "What it means: a manual override for pension service. Why it matters: official pension service can differ from simple calendar service, so this lets you use a known plan number. Example: if the official benefits site says 28.6 pension service years, enter 28.6 here.",
  benefitServiceYears: "What it means: service used for retiree eligibility in this simplified model. Why it matters: retiree treatment requires at least 15 years of benefit service and retirement at age 55 or later. Example: 14 years may be modeled as terminee treatment, while 15 years may be modeled as retiree treatment.",
  vestingServiceYears: "What it means: service used to decide whether the person has earned a nonforfeitable pension right. Why it matters: if someone is not vested, the tool estimates no pension benefit. Example: 5 years is treated as vested under this simplified rule.",
  vestingOverride: "What it means: a manual choice for vested or not vested. Why it matters: official vesting can be plan-specific, so an advisor may already know the answer. Example: choose Vested if plan records confirm vesting even if the simple auto rule does not capture the situation.",
  currentMonthlyPay: "What it means: current monthly pensionable pay before future raises. Why it matters: this is used only if pay projection is turned on. Example: if current pay is $10,000 per month and raises are assumed at 3 percent for 10 years, final pay is projected upward.",
  annualPayGrowthRate: "What it means: the assumed raise percentage each year. Why it matters: future pay growth can increase projected final average pay and therefore the pension estimate. Example: entering 3 means the tool assumes pay grows 3 percent per year.",
  socialSecurityAgeBasis: "What it means: the age basis for the Social Security number you entered. Why it matters: Social Security can be different at age 62, full retirement age, or age 70. This first version documents the assumption but does not automatically recalculate Social Security by age. Example: choose Age 70 if the entered Social Security estimate is the delayed benefit amount.",
  manualSocialSecurityOffset: "What it means: a custom offset amount entered directly. Why it matters: the official plan offset may differ from this simplified estimate, so this field lets you use a more precise number if you have one. Example: if official paperwork shows a $950 offset, enter 950 and turn on the manual offset checkbox.",
  paymentOption: "What it means: the type of pension payout. Why it matters: options that protect a spouse or guarantee payments usually lower the participant's monthly check. Example: a basic annuity might estimate $3,000 per month, while a 100 percent joint option might estimate less so payments can continue to a survivor.",
  qjsaFactor: "What it means: the rough reduction factor for the QJSA option. Why it matters: QJSA is a spouse-protecting form of payment, and the participant's monthly benefit is usually reduced to pay for that protection. Example: 0.947 turns $3,000 into about $2,841.",
  factorBasic: "What it means: the adjustment factor for the basic annuity. Why it matters: 1.000 means the basic form is treated as the full amount before optional form reductions. Example: $3,000 times 1.000 stays $3,000.",
  factorTen: "What it means: the adjustment factor for a 10-year certain option. Why it matters: a longer guaranteed payment period usually lowers the monthly amount. Example: $3,000 times 0.989 is about $2,967.",
  factorFifteen: "What it means: the adjustment factor for a 15-year certain option. Why it matters: more guarantee generally means a larger reduction. Example: $3,000 times 0.970 is about $2,910.",
  factorJointOne: "What it means: the adjustment factor for a very small survivor continuation option. Why it matters: even small survivor protections can slightly change the monthly payment. Example: $3,000 times 0.999 is about $2,997.",
  factorJointFifty: "What it means: the adjustment factor for a 50 percent joint survivor option. Why it matters: this estimates a lower participant benefit so half can continue to a survivor. Example: $3,000 times 0.947 is about $2,841.",
  factorJointSeventyFive: "What it means: the adjustment factor for a 75 percent joint survivor option. Why it matters: a larger survivor continuation usually means a lower participant check. Example: $3,000 times 0.922 is about $2,766.",
  factorJointHundred: "What it means: the adjustment factor for a 100 percent joint survivor option. Why it matters: this gives the most survivor protection listed here, so it usually has the largest monthly reduction. Example: $3,000 times 0.899 is about $2,697.",
  spouseLifeExpectancy: "What it means: the age through which survivor payments are estimated. Why it matters: a longer spouse life expectancy can increase the estimated survivor total. Example: if the spouse is expected to live to 92 and is younger than the participant, survivor payments may continue after the participant's payments stop.",
  survivorContinuationPercentage: "What it means: the percent of the participant's monthly pension that continues to the survivor. Why it matters: this drives the survivor monthly benefit. Example: if the participant receives $3,000 and the continuation is 50 percent, the survivor benefit is $1,500 per month.",
  guaranteedPeriod: "What it means: the minimum period certain payments may continue if death occurs early. Why it matters: guarantee periods can protect beneficiaries, but this simplified model mainly focuses on survivor continuation. Example: a 10-year certain option may continue payments if the participant dies before 10 years of payments have been made.",
  inflationMode: "What it means: whether totals are shown in nominal dollars or adjusted for purchasing power. Why it matters: a fixed pension check buys less over time if prices rise. Example: $3,000 per month today may feel like less in 20 years if inflation averages 2.5 percent.",
  inflationRate: "What it means: the inflation rate used for purchasing-power illustrations. Why it matters: it reduces the future value of level payments in the planning illustration. This does not mean the pension itself gets annual raises. Example: 2.5 means the tool assumes prices rise 2.5 percent per year.",
  discountRate: "What it means: the rate used to convert future payments into a present value. Why it matters: money paid later is usually worth less than money paid today. Example: a $40,000 payment 10 years from now has a lower present value when discounted at 4 percent.",
  federalTaxRate: "What it means: the rough federal income tax percentage used for the after-tax estimate. Why it matters: taxes reduce spendable pension income. Example: if the pension is $3,000 and federal tax is 22 percent, the rough federal tax impact is $660 per month before state tax.",
  stateTaxRate: "What it means: the rough state income tax percentage used for the after-tax estimate. Why it matters: some states tax pension income and some do not. Example: use 0 if you do not want any state tax estimate included.",
  scenarioName: "What it means: the label for the current set of assumptions. Why it matters: clear names make comparisons easier later. Example: use Retire at 55, Retire at 60, or Start pension at 65."
};

const extendedCheckboxTooltips = {
  regularEmployee: "What it means: whether the person is being modeled as a regular employee. Why it matters: the simplified retiree rule requires regular employee status, age 55 or later, and at least 15 years of benefit service. Example: if this is unchecked, Auto-detect may treat the person as a terminee.",
  disabilityMode: "What it means: a special modeling mode for disability retirement. Why it matters: retiree factors below age 55 are usually not used unless disability retirement applies. Example: leave this off for normal retirement modeling; turn it on only if disability retirement is the scenario being discussed.",
  usePayProjection: "What it means: tells the tool to estimate future final average pay from current pay and expected raises. Why it matters: this can be useful when retirement is years away. Example: current pay of $10,000 with 3 percent growth for 10 years projects to a higher final pay assumption.",
  useManualSocialSecurityOffset: "What it means: use the exact manual offset field instead of the simple offset formula. Why it matters: official plan offsets may differ from simplified estimates. Example: if official paperwork gives a $1,050 offset, turn this on and enter 1050."
};

const textTooltips = [
  ["h2", "Personal", "Basic personal inputs used for age checks, life expectancy estimates, and survivor modeling."],
  ["h2", "Service & Retirement", "Inputs that drive the pension formula and the retiree versus terminee classification."],
  ["h2", "Pay & Social Security", "Inputs used to calculate the gross pension formula amount and the Social Security offset."],
  ["span", "Advanced Assumptions", "Optional inputs for more detailed planning assumptions."],
  ["h3", "Detailed Service", "Optional service details for users who know plan-specific service numbers or want service estimated from dates."],
  ["h3", "Pay Projection", "Optional assumptions for projecting final average pay instead of typing it manually."],
  ["h3", "Social Security Offset", "Optional controls for the offset that reduces the gross pension formula amount."],
  ["h3", "Payment Option Modeling", "Optional controls for estimating how different annuity payment forms change the monthly benefit."],
  ["h3", "Survivor, Inflation & Present Value", "Planning assumptions for survivor benefits, purchasing power illustrations, and present value estimates."],
  ["h3", "Tax Estimate", "Simple tax assumptions used only to estimate an after-tax monthly pension amount."],
  ["h2", "Formula Detail", "Shows the main pieces of the pension formula before and after reductions."],
  ["h2", "Pre-Social Security Pension", "Shows whether a temporary extra amount is estimated before age 62 for eligible retiree scenarios."],
  ["h2", "Lifetime & Survivor", "Shows total estimated dollars paid over the participant's lifetime and, if married, possible survivor payments."],
  ["h2", "Warnings", "Important messages when an assumption may be invalid, unavailable, or likely to change the result."],
  ["h2", "Monthly Income Bar", "A visual comparison of the monthly pension and, when applicable, the temporary pre-Social Security amount."],
  ["h2", "Retirement Age Comparison", "Compares estimated outcomes at common pension start ages so you can see the effect of starting earlier or later."],
  ["h2", "Saved Scenarios", "Stores named assumption sets in this browser so you can compare different retirement ideas later."],
  ["span", "Formula", "The formula starts with 1.6 percent times pension service years times final average monthly pensionable pay."],
  ["span", "Offset cap", "The Social Security offset percentage cannot exceed 50 percent in this simplified model."],
  ["p", "Estimated monthly pension", "The main result. This is the estimated monthly pension after the early commencement factor and selected payment option factor are applied."],
  ["span", "Annual pension", "The estimated monthly pension multiplied by 12 months."],
  ["span", "Status", "Retiree or terminee treatment used by the calculator. This matters because the early-start reductions are different."],
  ["span", "Early factor", "The percentage applied when payments start before the unreduced age. A smaller factor means a smaller monthly pension."],
  ["span", "After-tax estimate", "The estimated monthly pension after the rough federal and state tax assumptions are applied."],
  ["dt", "Estimated basic monthly pension at age 65", "The pension estimate before early-start reductions and before payment-option reductions. Think of this as the base monthly pension under the simplified formula."],
  ["dt", "Gross formula benefit before Social Security offset", "The amount from 1.6 percent times service years times final average monthly pay before subtracting the Social Security offset."],
  ["dt", "Estimated Social Security offset", "The amount subtracted from the gross formula benefit based on the estimated Social Security benefit and service years."],
  ["dt", "Payment option factor", "The percentage used to estimate the reduction for the selected form of payment."],
  ["dt", "Estimated lifetime pension", "The estimated total paid to the participant from pension start age through the entered life expectancy."],
  ["dt", "Monthly survivor benefit", "The estimated monthly amount that would continue to a survivor after the participant dies, based on the survivor percentage selected."],
  ["dt", "Estimated survivor total", "The estimated total survivor payments based on spouse age, spouse life expectancy, and survivor percentage."],
  ["dt", "Combined lifetime value", "The participant lifetime estimate plus the estimated survivor total."],
  ["dt", "Total present value", "A simplified estimate of what the future pension and survivor payments are worth today using the discount rate."],
  ["span", "Pension", "The estimated monthly pension after formula, early-start, and payment-option adjustments."],
  ["span", "Pre-Social Security", "A temporary amount added before age 62 in eligible retiree scenarios. In this simplified model, it equals the Social Security offset."],
  ["th", "Pension start age", "The age when pension payments begin in that comparison row."],
  ["th", "Status used", "Whether retiree or terminee treatment was used for that comparison row."],
  ["th", "Early factor", "The early commencement percentage used for that comparison row."],
  ["th", "Monthly pension", "The estimated monthly pension for that row after applicable reductions."],
  ["th", "Annual pension", "The estimated monthly pension for that row multiplied by 12."],
  ["th", "Pre-Social Security Pension", "The temporary monthly amount estimated before age 62, if applicable."],
  ["th", "Lifetime total", "The estimated total participant pension through the entered life expectancy."],
  ["th", "Scenario name", "The label used for a saved set of assumptions."],
  ["th", "Retirement age", "The age employment is assumed to end for the saved scenario."],
  ["th", "Action", "Controls for managing a saved scenario."],
  ["button", "Save scenario", "Saves the current assumptions and results in this browser's local storage."],
  ["button", "Reset assumptions", "Restores the calculator to the original default assumptions."]
];

const extendedTextTooltips = {
  Personal: "What this section is for: basic age and household information. Why it matters: the calculator needs ages to test assumptions, estimate lifetime payments, and estimate survivor income. Example: changing life expectancy from 85 to 95 does not change the monthly pension, but it can greatly change the lifetime total.",
  "Service & Retirement": "What this section is for: service years and retirement timing. Why it matters: service affects the pension formula, and retirement timing affects whether the person may receive retiree or terminee treatment. Example: retiring at 55 with enough service may produce a better early-start factor than leaving earlier as a terminee.",
  "Pay & Social Security": "What this section is for: the pay and Social Security assumptions used in the core pension formula. Why it matters: the estimate starts with pensionable pay, then subtracts a Social Security offset. Example: higher final average pay increases the gross pension, while a higher Social Security estimate can increase the offset.",
  "Advanced Assumptions": "What it means: a collapsed area with extra controls for more detailed modeling. Why it matters: most quick estimates do not need these fields, but advisors may use them to refine service, vesting, pay growth, survivor, tax, and present-value assumptions. Example: open Advanced when you want to use a manual Social Security offset or compare survivor options.",
  "Detailed Service": "What this section is for: optional plan-service details. Why it matters: official pension service, benefit service, and vesting service can be different from simple years worked. Example: if plan records say 27.4 pension service years, the override lets you use that exact number.",
  "Pay Projection": "What this section is for: estimating final pay when retirement is in the future. Why it matters: the pension formula uses final average pensionable pay, and future raises may change that amount. Example: a 50-year-old retiring at 60 may want to project 10 years of pay growth.",
  "Social Security Offset": "What this section is for: controlling the amount subtracted from the gross pension for Social Security. Why it matters: the offset can materially reduce the monthly pension. Example: with 25 years of service, the simplified offset percentage is 37.5 percent of the entered Social Security benefit.",
  "Payment Option Modeling": "What this section is for: estimating different forms of monthly pension payments. Why it matters: options with guarantees or survivor protection usually lower the participant's check. Example: a 100 percent joint option may pay less to the participant but continue the same amount to a survivor.",
  "Survivor, Inflation & Present Value": "What this section is for: planning beyond the first monthly pension number. Why it matters: clients often need to understand survivor income, how inflation affects buying power, and what a future stream of checks may be worth today. Example: a level $3,000 pension may feel smaller after many years of inflation.",
  "Tax Estimate": "What this section is for: a rough after-tax view of the monthly pension. Why it matters: the amount someone can spend is usually lower than the gross pension. Example: a $3,000 pension with 22 percent federal tax and 5 percent state tax would show about $2,190 after tax.",
  "Formula Detail": "What this section shows: the pieces behind the main result. Why it matters: it helps you see whether the estimate is being driven more by pay, service, Social Security offset, or payment-option reductions. Example: a high gross benefit can still become lower after the offset and early-start factor are applied.",
  "Pre-Social Security Pension": "What this section shows: a temporary extra amount before age 62 when the simplified retiree rule applies. Why it matters: some early retiree scenarios may show a higher amount before age 62 and a lower amount after age 62. Example: from age 60 to 62 the estimate may include the temporary amount, then drop after age 62.",
  "Lifetime & Survivor": "What this section shows: estimated totals over time. Why it matters: the highest monthly pension is not always the best planning answer if survivor needs or life expectancy are important. Example: a smaller joint pension may create more household security if a spouse lives many years after the participant.",
  Warnings: "What this section shows: assumptions that may be invalid, simplified, or important. Why it matters: warnings tell you when the estimate may not be available under the simplified rules or when an input conflicts with another input. Example: pension start age before retirement age creates a warning.",
  "Monthly Income Bar": "What this chart shows: a quick visual comparison of monthly pension amounts. Why it matters: it makes it easier to see the size of the regular pension and any temporary pre-Social Security amount. Example: if the pre-Social Security bar is longer, the pre-62 payment is higher than the post-62 payment.",
  "Retirement Age Comparison": "What this table shows: estimates at common pension start ages. Why it matters: it helps compare the tradeoff between starting early and waiting. Example: starting at 55 may pay sooner but with a reduction, while starting at 65 may pay later but avoid early-start reductions.",
  "Saved Scenarios": "What this section does: saves selected assumptions in this browser. Why it matters: planning conversations often compare multiple paths. Example: save Retire at 55, Retire at 60, and Retire at 65, then compare monthly and lifetime totals.",
  Formula: "What it means: the pension starts with 1.6 percent times service years times final average monthly pay. Why it matters: this is the gross pension before the Social Security offset. Example: 1.6 percent times 25 years times $12,000 equals $4,800 before the offset.",
  "Offset cap": "What it means: the Social Security offset percentage cannot go above 50 percent in this simplified model. Why it matters: service increases the offset percentage, but the cap prevents it from growing forever. Example: 40 years times 1.5 percent would be 60 percent, but the tool caps it at 50 percent.",
  "Estimated monthly pension": "What it means: the main monthly pension estimate after the formula, early-start factor, and payment-option factor. Why it matters: this is the number most clients compare for retirement income. Example: if the basic pension is $4,000 and the early factor is 75 percent, the monthly estimate starts around $3,000 before payment-option changes.",
  "Annual pension": "What it means: the monthly estimate times 12. Why it matters: annual income is often easier to compare with a budget or salary. Example: $3,000 per month equals $36,000 per year.",
  Status: "What it means: whether the tool used retiree or terminee rules. Why it matters: the early-start factor can be much different between the two. Example: a retiree starting at 60 may use 100 percent, while a terminee starting at 60 may use 67 percent in this simplified model.",
  "Early factor": "What it means: the percentage applied for starting pension payments early. Why it matters: lower factors reduce the monthly pension for life in this simplified estimate. Example: a $4,000 basic pension with a 75 percent factor becomes $3,000.",
  "After-tax estimate": "What it means: the rough monthly pension after the federal and state tax assumptions. Why it matters: it is closer to spendable income, though still only a rough estimate. Example: $3,000 with 22 percent federal tax shows about $2,340 before any state tax.",
  "Estimated basic monthly pension at age 65": "What it means: the base pension after the Social Security offset but before early-start and payment-option reductions. Why it matters: it is the cleanest view of the formula result. Example: if gross formula benefit is $4,800 and the offset is $1,125, the basic pension is $3,675.",
  "Gross formula benefit before Social Security offset": "What it means: the pension formula result before subtracting the offset. Why it matters: it shows what service and pay produce before the Social Security adjustment. Example: 25 years and $12,000 pay produces $4,800 before offset.",
  "Estimated Social Security offset": "What it means: the amount subtracted from the gross formula benefit. Why it matters: a larger offset lowers the pension estimate. Example: if the offset is $1,125, that amount is subtracted from the gross formula benefit.",
  "Payment option factor": "What it means: the percentage used for the selected payout option. Why it matters: survivor or guarantee options usually reduce the participant's monthly benefit. Example: a 0.947 factor turns $3,000 into about $2,841.",
  "Estimated lifetime pension": "What it means: total estimated participant payments through the life expectancy age. Why it matters: monthly pension and lifetime value can tell different stories. Example: starting earlier may lower the monthly amount but add more years of checks.",
  "Monthly survivor benefit": "What it means: the estimated monthly amount paid to the survivor after the participant dies. Why it matters: it helps show household income protection. Example: if the participant benefit is $3,000 and survivor percentage is 50 percent, this shows $1,500.",
  "Estimated survivor total": "What it means: the total estimated survivor payments over the survivor period. Why it matters: survivor protection can add meaningful household value even when it lowers the participant's monthly check. Example: $1,500 per month for 10 years equals $180,000.",
  "Combined lifetime value": "What it means: participant lifetime pension plus survivor total. Why it matters: it gives a broader household view. Example: $1,000,000 to the participant plus $200,000 to the survivor equals $1,200,000 combined.",
  "Total present value": "What it means: the future pension stream translated into today's dollars using the discount rate. Why it matters: it helps compare a long stream of payments to a lump-sum-style value. Example: future payments totaling $1,000,000 may have a lower present value because they are paid over many years.",
  Pension: "What it means: the regular monthly pension after formula and reductions. Why it matters: this is the ongoing monthly amount after any temporary pre-Social Security period ends. Example: the pension bar may show $3,675 per month.",
  "Pre-Social Security": "What it means: the temporary monthly amount before age 62 in eligible retiree cases. Why it matters: income may be higher before 62, then drop when the temporary piece ends. Example: $4,800 before 62 and $3,675 after 62.",
  "Pension start age": "What it means: the age pension checks begin in that row or scenario. Why it matters: starting age can change both the monthly amount and the number of years paid. Example: start at 55 means more years of checks but often a lower monthly benefit.",
  "Status used": "What it means: retiree or terminee treatment used for that row. Why it matters: it tells you which early-start factor table was used. Example: Retiree at 60 can be 100 percent, while Terminee at 60 can be 67 percent.",
  "Monthly pension": "What it means: the estimated monthly pension for that row or scenario. Why it matters: this is the easiest number to compare against monthly expenses. Example: compare $2,756 at 55 with $3,675 at 60.",
  "Pre-Social Security Pension": "What it means: the temporary monthly add-on before age 62, if one is estimated. Why it matters: it can make early retirement income look higher for a limited period. Example: if this shows $1,125, that amount is added before age 62 only.",
  "Lifetime total": "What it means: total participant payments through the entered life expectancy. Why it matters: it shows the effect of both monthly amount and how many years payments last. Example: a lower monthly amount starting earlier can sometimes have a high lifetime total because checks start sooner.",
  "Scenario name": "What it means: the label for saved assumptions. Why it matters: clear names prevent confusion when comparing multiple paths. Example: Retire at 55 or Start pension at 65.",
  "Retirement age": "What it means: the age employment is assumed to end for the saved scenario. Why it matters: it can affect retiree status and years until retirement. Example: retirement age 60 may produce different status treatment than age 54.",
  Action: "What it means: the available control for a saved row. Why it matters: Delete removes a saved scenario from this browser. Example: delete an old test scenario after you no longer need it.",
  "Save scenario": "What it means: store the current assumptions and calculated results locally in this browser. Why it matters: it lets you compare multiple retirement ideas without retyping. Example: save one scenario for age 55 and another for age 60.",
  "Reset assumptions": "What it means: return the calculator to its original default values. Why it matters: it gives you a clean starting point after testing many assumptions. Example: click Reset after a client meeting to clear experimental inputs."
};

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
    appendTooltip(
      button,
      "Deletes this saved scenario from this browser. It does not change the current calculator inputs.",
      "What it means: remove this saved scenario row from local browser storage. Why it matters: it keeps the comparison list clean. Example: delete an old Retire at 55 test case after you no longer need it."
    );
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

function getCleanText(element) {
  const clone = element.cloneNode(true);
  clone.querySelectorAll(".tip-trigger").forEach((tip) => tip.remove());
  return clone.textContent.trim().replace(/\s+/g, " ");
}

function getCurrentTooltipMode() {
  const modeSelect = document.getElementById("tooltipMode");
  return modeSelect ? modeSelect.value : "brief";
}

function getTooltipText(trigger) {
  if (!trigger) return "";
  return getCurrentTooltipMode() === "extended"
    ? trigger.dataset.tooltipExtended || trigger.dataset.tooltipBrief
    : trigger.dataset.tooltipBrief;
}

function createTooltip(briefText, extendedText = briefText, focusable = true) {
  const tooltip = document.createElement("span");
  tooltip.className = "tip-trigger";
  if (focusable) {
  tooltip.tabIndex = 0;
  }
  tooltip.dataset.tooltipBrief = briefText;
  tooltip.dataset.tooltipExtended = extendedText;
  tooltip.setAttribute("aria-label", `Help: ${getTooltipText(tooltip)}`);
  tooltip.textContent = "?";
  tooltip.addEventListener("mouseenter", () => showTooltip(tooltip));
  tooltip.addEventListener("mouseleave", hideTooltip);
  tooltip.addEventListener("focus", () => showTooltip(tooltip));
  tooltip.addEventListener("blur", hideTooltip);
  tooltip.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    showTooltip(tooltip);
  });
  return tooltip;
}

function appendTooltip(target, briefText, extendedText = briefText) {
  if (!target || target.querySelector(".tip-trigger")) return;
  const isButton = target.tagName === "BUTTON";
  const tooltip = createTooltip(briefText, extendedText, !isButton);
  target.appendChild(tooltip);

  if (isButton) {
    target.addEventListener("mouseenter", () => showTooltip(tooltip));
    target.addEventListener("mouseleave", hideTooltip);
    target.addEventListener("focus", () => showTooltip(tooltip));
    target.addEventListener("blur", hideTooltip);
  }
}

function addTooltipToField(id, briefText) {
  const label = document.querySelector(`label[for="${id}"]`);
  appendTooltip(label, briefText, extendedFieldTooltips[id] || briefText);
}

function addTooltipToCheckbox(id, briefText) {
  const input = document.getElementById(id);
  const label = input ? input.closest("label") : null;
  const target = label ? label.querySelector("span") || label : null;
  appendTooltip(target, briefText, extendedCheckboxTooltips[id] || briefText);
}

function addTooltipByText(selector, text, briefText) {
  document.querySelectorAll(selector).forEach((element) => {
    if (getCleanText(element) === text) {
      appendTooltip(element, briefText, extendedTextTooltips[text] || briefText);
    }
  });
}

function initTooltips() {
  floatingTooltip = document.createElement("div");
  floatingTooltip.id = "floatingTooltip";
  floatingTooltip.className = "floating-tooltip";
  floatingTooltip.hidden = true;
  document.body.appendChild(floatingTooltip);

  Object.entries(fieldTooltips).forEach(([id, text]) => addTooltipToField(id, text));
  Object.entries(checkboxTooltips).forEach(([id, text]) => addTooltipToCheckbox(id, text));
  textTooltips.forEach(([selector, text, tooltipText]) => addTooltipByText(selector, text, tooltipText));

  const savedMode = localStorage.getItem(tooltipModeStorageKey);
  const modeSelect = document.getElementById("tooltipMode");
  modeSelect.value = savedMode === "extended" ? "extended" : "brief";
  modeSelect.addEventListener("change", updateTooltipMode);
  updateTooltipAriaLabels();

  const enabled = localStorage.getItem(tooltipStorageKey) === "true";
  setTooltipsEnabled(enabled);
}

function setTooltipsEnabled(enabled) {
  document.body.classList.toggle("tooltips-enabled", enabled);
  const toggle = document.getElementById("tooltipToggle");
  const modeField = document.getElementById("tooltipModeField");
  toggle.setAttribute("aria-pressed", String(enabled));
  toggle.textContent = enabled ? "Hide help tips" : "Show help tips";
  modeField.hidden = !enabled;
  localStorage.setItem(tooltipStorageKey, String(enabled));
  hideTooltip();
}

function toggleTooltips() {
  setTooltipsEnabled(!document.body.classList.contains("tooltips-enabled"));
}

function updateTooltipMode() {
  localStorage.setItem(tooltipModeStorageKey, getCurrentTooltipMode());
  updateTooltipAriaLabels();
  if (activeTooltipTrigger) {
    showTooltip(activeTooltipTrigger);
  }
}

function updateTooltipAriaLabels() {
  document.querySelectorAll(".tip-trigger").forEach((trigger) => {
    trigger.setAttribute("aria-label", `Help: ${getTooltipText(trigger)}`);
  });
}

function showTooltip(trigger) {
  if (!document.body.classList.contains("tooltips-enabled") || !floatingTooltip) return;

  const text = getTooltipText(trigger);
  if (!text) return;

  activeTooltipTrigger = trigger;
  floatingTooltip.textContent = text;
  floatingTooltip.classList.toggle("extended", getCurrentTooltipMode() === "extended");
  floatingTooltip.hidden = false;
  positionTooltip(trigger);
}

function hideTooltip() {
  activeTooltipTrigger = null;
  if (floatingTooltip) {
    floatingTooltip.hidden = true;
  }
}

function positionTooltip(trigger) {
  if (!floatingTooltip) return;

  const margin = 12;
  const gap = 10;
  const triggerRect = trigger.getBoundingClientRect();
  const tooltipRect = floatingTooltip.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  let left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
  left = Math.max(margin, Math.min(left, viewportWidth - tooltipRect.width - margin));

  let top = triggerRect.top - tooltipRect.height - gap;
  if (top < margin) {
    top = triggerRect.bottom + gap;
  }
  top = Math.max(margin, Math.min(top, viewportHeight - tooltipRect.height - margin));

  floatingTooltip.style.left = `${left}px`;
  floatingTooltip.style.top = `${top}px`;
}

window.addEventListener("scroll", () => {
  if (activeTooltipTrigger) positionTooltip(activeTooltipTrigger);
}, true);

window.addEventListener("resize", () => {
  if (activeTooltipTrigger) positionTooltip(activeTooltipTrigger);
});

document.querySelectorAll("input, select").forEach((input) => {
  input.addEventListener("input", runCalculation);
  input.addEventListener("change", runCalculation);
});

document.getElementById("saveScenarioButton").addEventListener("click", saveScenario);
document.getElementById("resetButton").addEventListener("click", resetInputs);
document.getElementById("tooltipToggle").addEventListener("click", toggleTooltips);

initTooltips();
runCalculation();
updateScenarioTable();
