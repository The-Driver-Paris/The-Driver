import type { LegalTexts } from './types';

export const en: LegalTexts = {
  todo: 'to be completed',
  updated: 'Last updated:',
  legalNotice: {
    title: 'Legal notice',
    description: 'Publisher, host and contact details of the Driver Services website.',
    sections: [
      { h: 'Publisher', p: [
        'This website is published by Driver Services, a private chauffeur service (VTC) in Paris.',
        '- Registered name: {legalName}', '- Legal form: {legalForm}', '- Registered office: {address}', '- SIRET: {siret}',
        '- VAT: {vat}', '- VTC register number: {vtc}', '- Publication director: {publisher}',
        '- E-mail: {email}', '- Phone and WhatsApp: {phone}',
      ] },
      { h: 'Hosting', p: ['The website is hosted by Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, United States (vercel.com).'] },
      { h: 'Regulated activity', p: ['Passenger transport by chauffeur-driven car (VTC) is a regulated activity in France, governed by the Transport Code (Code des transports). Every trip is booked in advance.'] },
      { h: 'Intellectual property', p: ['The texts, photos, logo and design of this website may not be reproduced without written permission. Brands and names of places mentioned belong to their owners; Driver Services is an independent company and is not affiliated with them.'] },
      { h: 'Consumer mediation', p: ['If a complaint sent to us in writing is not resolved, you can refer it free of charge to our consumer mediator: {mediator}'] },
    ],
  },
  terms: {
    title: 'Terms and conditions',
    description: 'Booking, price, payment, cancellation and waiting time: the conditions of Driver Services rides.',
    sections: [
      { h: '1. Scope', p: ['These terms apply to every ride booked with Driver Services through the website, WhatsApp, e-mail or phone. Booking a ride means you accept them.'] },
      { h: '2. Booking', p: ['The form on the website sends us a request. The booking is firm once we have confirmed it to you. Ideally book 24 hours ahead; later requests depend on availability.', 'You are responsible for the details you give us: date, time, addresses, flight or train number, number of passengers and luggage. Tell us as soon as one of them changes.'] },
      { h: '3. Price', p: ['The price is fixed per vehicle and shown in euros, taxes included. It covers tolls, luggage, and child seats on request. There is no night or weekend surcharge.', 'By the hour, the price is {hourlyRate} € per hour with a 3-hour minimum. Long-distance trips are quoted individually. A change of route or an extra stop requested by the passenger may change the price; we tell you beforehand.'] },
      { h: '4. Payment', p: ['You pay the driver in cash or by card. No deposit is required by default. An online deposit may be agreed to secure the round-trip discount. An invoice is available on request.'] },
      { h: '5. Changes and cancellation', p: ['You can change or cancel free of charge up to 24 hours before pick-up, by WhatsApp or e-mail. After that, contact us: we look at each situation with you.', 'Under French consumer law, the 14-day right of withdrawal does not apply to passenger transport.'] },
      { h: '6. Waiting time and delays', p: ['At airports, we track your flight and wait free of charge for up to 60 minutes after landing. At train stations, waiting is free for up to 30 minutes.', 'If you cannot find your driver, call or message us before leaving the meeting point.'] },
      { h: '7. On board', p: ['Seat belts are compulsory, and children travel in a suitable seat. Tell us their ages when booking. The vehicles are non-smoking, vaping included. The number of passengers and the luggage must fit the vehicle booked. The passenger pays for damage they cause.'] },
      { h: '8. Liability', p: ['We do our best to reach the destination on time, but cannot be held liable for delays caused by events outside our control, such as traffic, accidents, road closures, strikes or weather. Nothing in these terms limits the rights the law gives consumers.'] },
      { h: '9. Lost property', p: ['If you left something in the vehicle, contact us quickly and we will arrange its return with you.'] },
      { h: '10. Complaints and applicable law', p: ['Send any complaint to {email}. If we cannot settle it together, you can refer it free of charge to the consumer mediator: {mediator}', 'These terms are governed by French law. Consumers may bring a case before the courts the law designates. The French version prevails if translations differ.'] },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    description: 'Which personal data Driver Services collects, why, how long it is kept, and your rights.',
    sections: [
      { h: 'Who is responsible', p: ['Driver Services ({legalName}), {address}, is responsible for your personal data. For any question: {email}.'] },
      { h: 'What we collect and why', p: [
        '- Booking: name, e-mail, phone, addresses, date, time, flight or train number, passengers, child seats and your message, to prepare and carry out your ride (contract).',
        '- Contact form: name, e-mail, language and message, to answer you (steps at your request, or our legitimate interest in replying).',
        '- Technical data: your IP address is used briefly to stop form abuse and keep the website secure (legitimate interest).',
        '- Advertising measurement: only if you accept it in the cookie banner (consent).',
        'We do not sell your data and make no automated decisions about you.',
      ] },
      { h: 'Who receives it', p: [
        'Your driver, and the providers that run the service for us:',
        '- Vercel (website hosting)', '- Supabase (booking database)', '- Resend (sending e-mails)', '- Google (our mailbox, and advertising measurement if you accept it)', '- WhatsApp, if you choose to contact us there',
        'Some of them may process data outside the European Union, notably in the United States. Such transfers rely on the safeguards the GDPR provides for, such as an adequacy decision or standard contractual clauses.',
      ] },
      { h: 'How long we keep it', p: ['Requests and bookings are kept for up to 3 years after our last contact. Invoices and accounting records are kept for 10 years, as the law requires.'] },
      { h: 'Cookies', p: [
        'The website remembers your language and your cookie choice in your browser. This is necessary for it to work and needs no consent.',
        'Google Tag Manager and Google Ads, which tell us whether an advert led to a booking, load only if you accept. Refusing changes nothing on the website. We keep your choice for 6 months, and you can change it at any time with the “Cookies” link at the bottom of every page.',
      ] },
      { h: 'Your rights', p: ['You can ask to access, correct, delete or receive your data, restrict or object to its use, and withdraw your consent at any time. Write to {email}; we answer within one month.', 'You can also file a complaint with the French data protection authority, the CNIL (cnil.fr).'] },
    ],
  },
};
