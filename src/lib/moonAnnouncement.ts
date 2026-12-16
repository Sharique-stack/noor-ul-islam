// The monthly moon-sighting announcement shown on the home page and the Announcements page.
// To update it each month, change only the text between the quotation marks below.
// Keep the quotation marks and the commas. Set moonSighted to true or false (lowercase, no quotes).

export const MOON_ANNOUNCEMENT = {
  // Big title at the top of the card, e.g. 'RAJAB 1448'.
  monthTitle: 'RAJAB 1448',

  // true shows "MOON WAS SIGHTED"; false shows "MOON WAS NOT SIGHTED".
  moonSighted: false,

  // First paragraph: when the moon was looked for and what the committees found.
  lookedFor:
    'The crescent moon to commence the month of Rajab 1448 AH was looked for after the sunset on Wednesday, 9th December 2026. Reports from committees confirm that the moon was not sighted.',

  // Paragraph after the committee name: the decision and the first day of the month.
  decision:
    'has accepted these reports and has declared that the month of Jumada-al-Thani 1448 AH will complete 30 days. Therefore, the 1st day of Rajab 1448 AH will be on Friday, 11th December, 2026.',

  // Optional extra paragraph (for example Eid dates). Use '' to leave it out.
  extra: '',

  // The one-line message that scrolls in the red UPDATE banner at the top of every page.
  bannerText:
    '🌙 RAJAB 1448: MOON WAS NOT SIGHTED. Jumada al-Thani completes 30 days, so the 1st day of Rajab 1448 AH is Friday, 11th December 2026.',
};
