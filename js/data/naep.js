/**
 * NAEP data used across the story.
 *
 * Every number in this file is real. Nothing is simulated or estimated by this project.
 * Sources are noted on each constant; see PROCESS.md for how and when they were retrieved.
 *
 * Shorthand used below:
 *   NAEP Data Service = the public NAEP API (https://www.nationsreportcard.gov/api_documentation.aspx)
 *   R3 = the reporting sample in which testing accommodations are permitted (all years from 1996 on)
 */

/* ------------------------------------------------------------------ */
/* Act 1 · Which subjects were assessed, and when                      */
/* ------------------------------------------------------------------ */

/**
 * Every main NAEP assessment year between 1990 and 2024.
 * Source: NAEP Data Service, checked year by year for every subject and grade, 2026-10-22.
 */
export const ASSESSMENT_YEARS = [
  1990, 1992, 1994, 1996, 1998, 2000, 2001, 2002, 2003, 2005, 2006, 2007, 2008,
  2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2022, 2024,
];

/**
 * The ten main NAEP subjects and the years each grade was assessed.
 * An empty list means the grade has never been assessed in that subject
 * (the API rejects it outright for economics, music and technology & engineering).
 * Source: NAEP Data Service, 2026-10-22.
 */
export const SUBJECTS = [
  { id: "reading", name: "Reading", yearsByGrade: {
    4: [1992, 1994, 1998, 2000, 2002, 2003, 2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019, 2022, 2024],
    8: [1992, 1994, 1998, 2002, 2003, 2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019, 2022, 2024],
    12: [1992, 1994, 1998, 2002, 2005, 2009, 2013, 2015, 2019, 2024] } },
  { id: "math", name: "Math", yearsByGrade: {
    4: [1990, 1992, 1996, 2000, 2003, 2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019, 2022, 2024],
    8: [1990, 1992, 1996, 2000, 2003, 2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019, 2022, 2024],
    12: [2005, 2009, 2013, 2015, 2019, 2024] } },
  { id: "science", name: "Science", yearsByGrade: {
    4: [2009, 2015, 2019], 8: [2009, 2011, 2015, 2019, 2024], 12: [2009, 2015, 2019] } },
  { id: "writing", name: "Writing", yearsByGrade: {
    4: [1998, 2002], 8: [2011], 12: [2011] } },
  { id: "civics", name: "Civics", yearsByGrade: {
    4: [1998, 2006, 2010], 8: [1998, 2006, 2010, 2014, 2018, 2022], 12: [1998, 2006, 2010] } },
  { id: "geography", name: "Geography", yearsByGrade: {
    4: [1994, 2001, 2010], 8: [1994, 2001, 2010, 2014, 2018], 12: [1994, 2001, 2010] } },
  { id: "history", name: "U.S. History", yearsByGrade: {
    4: [1994, 2001, 2006, 2010], 8: [1994, 2001, 2006, 2010, 2014, 2018, 2022], 12: [1994, 2001, 2006, 2010] } },
  { id: "economics", name: "Economics", yearsByGrade: { 4: [], 8: [], 12: [2006, 2012] } },
  { id: "music", name: "Music", yearsByGrade: { 4: [], 8: [2008, 2016], 12: [] } },
  { id: "tel", name: "Tech & Engineering", yearsByGrade: { 4: [], 8: [2014, 2018], 12: [] } },
];

/** Look up a subject's display name by id. */
export const subjectName = id => SUBJECTS.find(subject => subject.id === id)?.name ?? id;

/* ------------------------------------------------------------------ */
/* Act 2 and Act 8 · Places                                            */
/* ------------------------------------------------------------------ */

/** The 50 states and the District of Columbia: [postal code, name]. */
export const STATES = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
  ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"],
  ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"],
  ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"],
  ["ME", "Maine"], ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"],
  ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
  ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"], ["OR", "Oregon"],
  ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
  ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"],
  ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
];

/** Look up a state's name by postal code. */
export const stateName = code => STATES.find(([c]) => c === code)?.[1] ?? code;

/**
 * The 28 large-city districts NAEP measures on their own (Trial Urban District Assessment),
 * grouped by state. Each also has a "state excluding district" result.
 * Source: NAEP Data Service geography resolver, 2026-10-22.
 */
export const DISTRICTS_BY_STATE = {
  CA: ["Fresno", "Los Angeles", "San Diego"],
  CO: ["Denver"],
  DC: ["D.C. Public Schools"],
  FL: ["Duval County", "Hillsborough County", "Miami-Dade", "Orange County"],
  GA: ["Atlanta"],
  IL: ["Chicago"],
  KY: ["Jefferson County"],
  MA: ["Boston"],
  MD: ["Baltimore City"],
  MI: ["Detroit"],
  NC: ["Charlotte", "Guilford County"],
  NM: ["Albuquerque"],
  NV: ["Clark County"],
  NY: ["New York City"],
  OH: ["Cleveland"],
  PA: ["Philadelphia"],
  TN: ["Shelby County"],
  TX: ["Austin", "Dallas", "Fort Worth", "Houston"],
  WI: ["Milwaukee"],
};

/* ------------------------------------------------------------------ */
/* Act 3 · Who was in the room                                         */
/* ------------------------------------------------------------------ */

/**
 * Students identified as having a disability and/or learning English, out of every 100 sampled
 * 4th graders in mathematics, and how many of them were left out (excluded).
 * Source: NCES, Appendix Tables for the 2022 Mathematics Report Card
 * (https://www.nationsreportcard.gov/mathematics/supportive_files/2022_technical_appendix_math.pdf).
 * 1992 is the accommodations-not-permitted table; later years are accommodations permitted.
 * Detroit: inclusion rate of identified students with disabilities, grade 4 math, 2022 (69 of 100).
 */
export const EXCLUSION_STEPS = [
  { label: "1992", identified: 9, excluded: 6, caption: "1992: 9 identified, 6 left out" },
  { label: "1996", identified: 15, excluded: 4, caption: "1996, accommodations allowed: 15 identified, 4 left out" },
  { label: "2003", identified: 21, excluded: 4, caption: "2003: 21 identified, 4 left out" },
  { label: "2022", identified: 27, excluded: 2, caption: "2022: 27 identified, 2 left out" },
  { label: "Detroit 2022", identified: 100, excluded: 31, detroit: true,
    caption: "Detroit, 2022: 100 students with a disability, 31 not included" },
];

/** The real answer to the Act 3 guess: 4th graders left out of the 1992 math test, per 100. */
export const EXCLUDED_1992 = 6;

/* ------------------------------------------------------------------ */
/* Act 5 · The national score distribution                             */
/* ------------------------------------------------------------------ */

/**
 * 2024, grade 4 mathematics, national, all students.
 * NAEP publishes reference points, not every student's score. Each pair is
 * [score, percent of students scoring below it], from percentiles (PC:P1 to PC:P9)
 * and achievement-level shares (ALC:AB, ALC:AP, ALC:AD).
 * Source: NAEP Data Service, retrieved 2026-10-24.
 */
export const NATIONAL_GRADE4_MATH_2024 = {
  mean: 237.49,
  referencePoints: [
    [190.97, 10],    // 10th percentile
    [214, 23.99],    // Basic cut score: 76.01% at or above
    [215.29, 25],    // 25th percentile
    [240.04, 50],    // median
    [249, 60.52],    // Proficient cut score: 39.48% at or above
    [261.80, 75],    // 75th percentile
    [279.71, 90],    // 90th percentile
    [282, 91.32],    // Advanced cut score: 8.68% at or above
  ],
  achievementLevels: [
    { name: "Basic", cut: 214, percentAtOrAbove: 76.0 },
    { name: "Proficient", cut: 249, percentAtOrAbove: 39.5 },
    { name: "Advanced", cut: 282, percentAtOrAbove: 8.7 },
  ],
};

/* ------------------------------------------------------------------ */
/* Act 6 and Act 7 · Economic status (NAEP variable ECONDIS)           */
/* ------------------------------------------------------------------ */

/**
 * 2024, grade 4 mathematics, national, by economically disadvantaged status (school records).
 * percentiles: 10th, 25th, 50th, 75th, 90th (PC:P1, P2, P5, P7, P9).
 * mean and standardError: MN:MN. percentProficient: ALC:AP.
 * cssColor names the design token each group is drawn in.
 * Source: NAEP Data Service, retrieved 2026-10-24.
 */
export const ECONOMIC_GROUPS = [
  { name: "Economically disadvantaged", cssColor: "--program",
    percentiles: [181.49, 203.91, 227.85, 249.38, 266.90], mean: 225.90, standardError: 0.354, percentProficient: 25.4 },
  { name: "Information not available", cssColor: "--blank",
    percentiles: [197.99, 219.46, 240.87, 261.17, 277.49], mean: 238.87, standardError: 1.501, percentProficient: 39.8 },
  { name: "Not economically disadvantaged", cssColor: "--school",
    percentiles: [209.38, 232.41, 253.75, 272.69, 288.85], mean: 251.12, standardError: 0.314, percentProficient: 56.3 },
];

/* ------------------------------------------------------------------ */
/* Act 8 · Which groups are reported, by state                         */
/* ------------------------------------------------------------------ */

/** The seven race categories schools report under 2011 guidelines (NAEP variable SRACE10). */
export const RACE_GROUPS = [
  { name: "White", short: "Wht" },
  { name: "Black", short: "Blk" },
  { name: "Hispanic", short: "Hsp" },
  { name: "Asian", short: "Asn" },
  { name: "American Indian / Alaska Native", short: "AI/AN" },
  { name: "Native Hawaiian / Pacific Islander", short: "NH/PI" },
  { name: "Two or more races", short: "2+" },
];

/**
 * Whether NAEP published a result for each race group in each state,
 * 2024, grade 4 mathematics. One character per group, in RACE_GROUPS order:
 * "1" = result published, "0" = reporting standards not met (fewer than 62 students,
 * or students from too few sampling areas).
 * Only publication status is kept here; scores are deliberately not used in Act 8.
 * Source: NAEP Data Service, MN:MN by SRACE10, flag "reporting_standard_not_met", retrieved 2026-10-24.
 */
export const RACE_REPORTED = {
  AK: "1011111", AL: "1110000", AR: "1110001", AZ: "1111101", CA: "1111001", CO: "1111001",
  CT: "1111001", DC: "1110001", DE: "1111001", FL: "1111001", GA: "1111001", HI: "1011011",
  IA: "1110001", ID: "1010001", IL: "1111001", IN: "1110001", KS: "1110001", KY: "1110001",
  LA: "1110001", MA: "1111001", MD: "1111001", ME: "1100001", MI: "1110001", MN: "1111101",
  MO: "1110001", MS: "1110001", MT: "1010101", NC: "1111101", ND: "1110101", NE: "1110101",
  NH: "1011000", NJ: "1111001", NM: "1010100", NV: "1111001", NY: "1111001", OH: "1111001",
  OK: "1110101", OR: "1011001", PA: "1111001", RI: "1110001", SC: "1110001", SD: "1010101",
  TN: "1110001", TX: "1111001", UT: "1010101", VA: "1111001", VT: "1000001", WA: "1111101",
  WI: "1111101", WV: "1100001", WY: "1010101",
};
