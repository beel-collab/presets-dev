export interface PhoneCountry {
  /** Two letters, such as "DE". */
  code: string;
  name: string;
  /** The country code without the plus, such as "49". */
  dial: string;
  /** How the number is grouped, with # for each digit. With more than one, the first that is long enough is used. */
  formats: string[];
  /** The fewest and the most digits after the country code. */
  digits: [min: number, max: number];
  /** What people dial first inside the country, such as 0. It is not part of the international number. */
  trunk?: string;
  /** Used first when more than one country has the same code, such as +1. */
  main?: boolean;
}

/**
 * Common countries, with the grouping of their mobile numbers. It is not complete: numbers from other
 * countries still work with a plus in front, but without grouping. Add what your customers need.
 */
export const phoneCountries: PhoneCountry[] = [
  { code: "AR", name: "Argentina", dial: "54", formats: ["## ####-####"], digits: [10, 11], trunk: "0" },
  { code: "AU", name: "Australia", dial: "61", formats: ["### ### ###"], digits: [9, 9], trunk: "0" },
  { code: "AT", name: "Austria", dial: "43", formats: ["### #######"], digits: [7, 13], trunk: "0" },
  { code: "BD", name: "Bangladesh", dial: "880", formats: ["#### ######"], digits: [8, 10], trunk: "0" },
  { code: "BE", name: "Belgium", dial: "32", formats: ["### ## ## ##"], digits: [8, 9], trunk: "0" },
  { code: "BR", name: "Brazil", dial: "55", formats: ["(##) ####-####", "(##) #####-####"], digits: [10, 11], trunk: "0" },
  { code: "CA", name: "Canada", dial: "1", formats: ["(###) ###-####"], digits: [10, 10], trunk: "1" },
  { code: "CL", name: "Chile", dial: "56", formats: ["# #### ####"], digits: [9, 9] },
  { code: "CN", name: "China", dial: "86", formats: ["### #### ####"], digits: [9, 11], trunk: "0" },
  { code: "CO", name: "Colombia", dial: "57", formats: ["### ### ####"], digits: [10, 10] },
  { code: "CZ", name: "Czechia", dial: "420", formats: ["### ### ###"], digits: [9, 9] },
  { code: "DK", name: "Denmark", dial: "45", formats: ["## ## ## ##"], digits: [8, 8] },
  { code: "EG", name: "Egypt", dial: "20", formats: ["### ### ####"], digits: [8, 10], trunk: "0" },
  { code: "FI", name: "Finland", dial: "358", formats: ["## ### ####"], digits: [6, 11], trunk: "0" },
  { code: "FR", name: "France", dial: "33", formats: ["# ## ## ## ##"], digits: [9, 9], trunk: "0" },
  { code: "DE", name: "Germany", dial: "49", formats: ["### ########"], digits: [6, 11], trunk: "0" },
  { code: "GH", name: "Ghana", dial: "233", formats: ["## ### ####"], digits: [9, 9], trunk: "0" },
  { code: "GR", name: "Greece", dial: "30", formats: ["### ### ####"], digits: [10, 10] },
  { code: "HK", name: "Hong Kong", dial: "852", formats: ["#### ####"], digits: [8, 8] },
  { code: "HU", name: "Hungary", dial: "36", formats: ["## ### ####"], digits: [8, 9], trunk: "06" },
  { code: "IN", name: "India", dial: "91", formats: ["##### #####"], digits: [10, 10], trunk: "0" },
  { code: "ID", name: "Indonesia", dial: "62", formats: ["### #### ####"], digits: [8, 12], trunk: "0" },
  { code: "IE", name: "Ireland", dial: "353", formats: ["## ### ####"], digits: [7, 9], trunk: "0" },
  { code: "IL", name: "Israel", dial: "972", formats: ["## ### ####"], digits: [8, 9], trunk: "0" },
  { code: "IT", name: "Italy", dial: "39", formats: ["### ### ####"], digits: [6, 11] },
  { code: "JP", name: "Japan", dial: "81", formats: ["## #### ####"], digits: [9, 10], trunk: "0" },
  { code: "KE", name: "Kenya", dial: "254", formats: ["### ######"], digits: [9, 9], trunk: "0" },
  { code: "MY", name: "Malaysia", dial: "60", formats: ["## ### ####"], digits: [8, 10], trunk: "0" },
  { code: "MX", name: "Mexico", dial: "52", formats: ["## #### ####"], digits: [10, 10] },
  { code: "MA", name: "Morocco", dial: "212", formats: ["# ## ## ## ##"], digits: [9, 9], trunk: "0" },
  { code: "NL", name: "Netherlands", dial: "31", formats: ["# ########"], digits: [9, 9], trunk: "0" },
  { code: "NZ", name: "New Zealand", dial: "64", formats: ["## ### ####"], digits: [8, 10], trunk: "0" },
  { code: "NG", name: "Nigeria", dial: "234", formats: ["### ### ####"], digits: [8, 10], trunk: "0" },
  { code: "NO", name: "Norway", dial: "47", formats: ["### ## ###"], digits: [8, 8] },
  { code: "PK", name: "Pakistan", dial: "92", formats: ["### #######"], digits: [9, 10], trunk: "0" },
  { code: "PE", name: "Peru", dial: "51", formats: ["### ### ###"], digits: [8, 9], trunk: "0" },
  { code: "PH", name: "Philippines", dial: "63", formats: ["### ### ####"], digits: [8, 10], trunk: "0" },
  { code: "PL", name: "Poland", dial: "48", formats: ["### ### ###"], digits: [9, 9] },
  { code: "PT", name: "Portugal", dial: "351", formats: ["### ### ###"], digits: [9, 9] },
  { code: "RO", name: "Romania", dial: "40", formats: ["### ### ###"], digits: [9, 9], trunk: "0" },
  { code: "RU", name: "Russia", dial: "7", formats: ["### ###-##-##"], digits: [10, 10], trunk: "8" },
  { code: "SA", name: "Saudi Arabia", dial: "966", formats: ["## ### ####"], digits: [9, 9], trunk: "0" },
  { code: "SG", name: "Singapore", dial: "65", formats: ["#### ####"], digits: [8, 8] },
  { code: "ZA", name: "South Africa", dial: "27", formats: ["## ### ####"], digits: [9, 9], trunk: "0" },
  { code: "KR", name: "South Korea", dial: "82", formats: ["## #### ####"], digits: [8, 10], trunk: "0" },
  { code: "ES", name: "Spain", dial: "34", formats: ["### ### ###"], digits: [9, 9] },
  { code: "LK", name: "Sri Lanka", dial: "94", formats: ["## ### ####"], digits: [9, 9], trunk: "0" },
  { code: "SE", name: "Sweden", dial: "46", formats: ["## ### ## ##"], digits: [7, 9], trunk: "0" },
  { code: "CH", name: "Switzerland", dial: "41", formats: ["## ### ## ##"], digits: [9, 9], trunk: "0" },
  { code: "TW", name: "Taiwan", dial: "886", formats: ["### ### ###"], digits: [8, 9], trunk: "0" },
  { code: "TH", name: "Thailand", dial: "66", formats: ["## ### ####"], digits: [8, 9], trunk: "0" },
  { code: "TR", name: "Turkey", dial: "90", formats: ["### ### ## ##"], digits: [10, 10], trunk: "0" },
  { code: "UA", name: "Ukraine", dial: "380", formats: ["## ### ## ##"], digits: [9, 9], trunk: "0" },
  { code: "AE", name: "United Arab Emirates", dial: "971", formats: ["## ### ####"], digits: [8, 9], trunk: "0" },
  { code: "GB", name: "United Kingdom", dial: "44", formats: ["#### ######"], digits: [9, 10], trunk: "0" },
  { code: "US", name: "United States", dial: "1", formats: ["(###) ###-####"], digits: [10, 10], trunk: "1", main: true },
  { code: "VN", name: "Vietnam", dial: "84", formats: ["## ### ## ##"], digits: [9, 10], trunk: "0" },
];

/** "DE" becomes the flag of Germany. Letters that are not a country code stay as they are. */
export function flagOf(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  return String.fromCodePoint(...[...code].map((letter) => letter.charCodeAt(0) + 0x1f1a5));
}
