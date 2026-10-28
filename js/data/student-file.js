/**
 * Act 4 · The student file.
 *
 * Each field is one way NAEP describes a student when it reports results, written in plain
 * language. `writtenBy` says who supplied it, which is the point of the act:
 *   "you"     the student answered it on the questionnaire
 *   "school"  the school supplied it from its records
 *   "program" NAEP derives or defines it (sampling data, census data, its own indexes)
 *   "blank"   defined in NAEP's catalog but returns no values
 * `step` is the scroll step (0-based) at which the field appears in the file.
 *
 * Source: NAEP Data Service reporting-variable lists for every subject, grade and year,
 * swept 2026-10-22. The NAEP variable codes behind each field are listed in the
 * methodology table in index.html.
 */
export const FILE_FIELDS = [
  { step: 0, name: "Sex", value: "Male / Female, from school records", writtenBy: "school" },
  { step: 1, name: "Race / ethnicity, as reported", value: "chosen by your school (2002 on)", writtenBy: "school" },
  { step: 1, name: "Race / ethnicity, your own answer", value: "kept, not used in reports", writtenBy: "you" },
  { step: 2, name: "School lunch eligibility", value: "eligible / not / information not available", writtenBy: "school" },
  { step: 2, name: "Economically disadvantaged", value: "from school records", writtenBy: "school" },
  { step: 2, name: "Socioeconomic index (2024)", value: "NAEP's own composite", writtenBy: "program" },
  { step: 3, name: "Parents' education", value: "what you said, “unknown” allowed", writtenBy: "you" },
  { step: 3, name: "Age for grade", value: "younger / usual / older", writtenBy: "program" },
  { step: 4, name: "Disability status", value: "two versions: with and without 504 plans", writtenBy: "school" },
  { step: 4, name: "English learner status", value: "yes / formerly / no", writtenBy: "school" },
  { step: 4, name: "Tested with accommodations", value: "yes / no", writtenBy: "school" },
  { step: 5, name: "School type", value: "public, Catholic, Lutheran, ...", writtenBy: "program" },
  { step: 5, name: "Charter school", value: "from sampling records and school answers", writtenBy: "school" },
  { step: 5, name: "School location", value: "city / suburb / town / rural, Census-based", writtenBy: "program" },
  { step: 5, name: "Classmates by race", value: "in ranges: 0, 1–5%, 6–25%, ...", writtenBy: "program" },
  { step: 5, name: "School enrollment, teachers", value: "school's own answers, in ranges", writtenBy: "school" },
  { step: 6, name: "Pandemic-era questions", value: "your answers", writtenBy: "you" },
];

/** The step at which the finished file is shown. */
export const FILE_SUMMARY_STEP = 7;

/** Labels for the "who wrote it" column and the tally. */
export const WRITERS = {
  you: "you",
  school: "school",
  program: "program",
  blank: "blank",
};

/**
 * The race boxes each era offered (Act 4, "Your race"). Readers place themselves in each.
 * Nothing they pick is saved anywhere, not even in their own browser.
 * Source: NAEP variables RACE/ETH (student-reported, used before 2002), SDRACE (school-reported,
 * used since 2002) and SRACE10 (2011 OMB guidelines).
 */
export const RACE_ERAS = [
  { era: "Before 2002", answeredBy: "you", label: "You answered",
    boxes: ["White", "Black", "Hispanic", "Asian / Pacific Islander", "American Indian / Alaska Native", "Unclassified"] },
  { era: "2002 to 2010", answeredBy: "school", label: "Your school answered",
    boxes: ["White", "Black", "Hispanic", "Asian / Pacific Islander", "American Indian / Alaska Native", "Unclassified"] },
  { era: "2011 on", answeredBy: "school", label: "Your school answered",
    boxes: ["White", "Black", "Hispanic", "Asian", "American Indian / Alaska Native", "Native Hawaiian / Pacific Islander", "Two or more races"] },
];
