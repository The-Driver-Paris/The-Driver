// `{legalName}`, `{siret}`… are filled from src/config/business.ts.
// A paragraph starting with "- " is shown as a list item.
export interface LegalSection { h: string; p: string[] }
export interface LegalDoc { title: string; description: string; sections: LegalSection[] }
export interface LegalTexts {
  todo: string;
  updated: string;
  legalNotice: LegalDoc;
  terms: LegalDoc;
  privacy: LegalDoc;
}
