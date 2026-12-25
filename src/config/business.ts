// The company's official details. This is the ONLY place to fill them in: the
// footer and the three legal pages (4 languages) read from here.
// Leave a value empty until you have the real one: the pages then show
// "[to be completed]". Never put an invented number here.
export const BUSINESS = {
  /** Registered name of the company, or first name + surname for a sole trader. */
  legalName: '',
  /** Legal form and share capital, e.g. "SASU au capital de 1 000 €". */
  legalForm: '',
  /** Registered office. */
  address: '',
  /** 14 digits. */
  siret: '',
  /** Intra-community VAT number, or "TVA non applicable, art. 293 B du CGI". */
  vat: '',
  /** Number in the national VTC register (EVTC…). */
  vtc: '',
  /** Person responsible for what the site publishes. */
  publisher: '',
  /** Consumer mediator: name, postal address and website. */
  mediator: '',
} as const;

export const CONTACT = {
  email: 'thedriver.france@gmail.com',
  phone: '+33 6 34 30 12 92',
} as const;

/** Date shown on the legal pages: change it whenever their text changes. */
export const LEGAL_UPDATED = '2026-12-25';
