import type { LegalTexts } from './types';

export const fr: LegalTexts = {
  todo: 'à compléter',
  updated: 'Dernière mise à jour :',
  legalNotice: {
    title: 'Mentions légales',
    description: 'Éditeur, hébergeur et coordonnées du site Driver Services.',
    sections: [
      { h: 'Éditeur du site', p: [
        'Ce site est édité par Driver Services, service de voiture de transport avec chauffeur (VTC) à Paris.',
        '- Dénomination : {legalName}', '- Forme juridique : {legalForm}', '- Siège social : {address}', '- SIRET : {siret}',
        '- TVA : {vat}', '- Numéro au registre des VTC : {vtc}', '- Directeur de la publication : {publisher}',
        '- E-mail : {email}', '- Téléphone et WhatsApp : {phone}',
      ] },
      { h: 'Hébergement', p: ['Le site est hébergé par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis (vercel.com).'] },
      { h: 'Activité réglementée', p: ['Le transport de personnes en voiture avec chauffeur (VTC) est une activité réglementée par le Code des transports. Chaque course fait l’objet d’une réservation préalable.'] },
      { h: 'Propriété intellectuelle', p: ['Les textes, photos, logo et éléments graphiques de ce site ne peuvent être reproduits sans autorisation écrite. Les marques et noms de lieux cités appartiennent à leurs propriétaires ; Driver Services est une entreprise indépendante, sans lien avec eux.'] },
      { h: 'Médiation de la consommation', p: ['Si une réclamation adressée par écrit n’a pas été résolue, vous pouvez saisir gratuitement notre médiateur de la consommation : {mediator}'] },
    ],
  },
  terms: {
    title: 'Conditions générales',
    description: 'Réservation, prix, paiement, annulation et temps d’attente : les conditions des courses Driver Services.',
    sections: [
      { h: '1. Champ d’application', p: ['Ces conditions s’appliquent à toute course réservée auprès de Driver Services sur le site, par WhatsApp, par e-mail ou par téléphone. Réserver une course vaut acceptation de ces conditions.'] },
      { h: '2. Réservation', p: ['Le formulaire du site nous transmet une demande. La réservation est ferme dès que nous vous l’avons confirmée. L’idéal est de réserver 24 heures à l’avance ; les demandes plus tardives dépendent des disponibilités.', 'Vous êtes responsable des informations fournies : date, heure, adresses, numéro de vol ou de train, nombre de passagers et bagages. Prévenez-nous dès que l’une d’elles change.'] },
      { h: '3. Prix', p: ['Le prix est fixe, par véhicule, affiché en euros toutes taxes comprises. Il inclut les péages, les bagages et les sièges enfant sur demande. Il n’y a pas de supplément de nuit ou de week-end.', 'À l’heure, le tarif est de {hourlyRate} € par heure, avec un minimum de 3 heures. Les longues distances font l’objet d’un devis. Un changement d’itinéraire ou un arrêt supplémentaire demandé par le passager peut modifier le prix ; nous vous l’indiquons au préalable.'] },
      { h: '4. Paiement', p: ['Vous réglez le chauffeur en espèces ou par carte. Aucun acompte n’est demandé par défaut. Un acompte en ligne peut être convenu pour bénéficier de la remise aller-retour. Une facture est fournie sur demande.'] },
      { h: '5. Modification et annulation', p: ['Vous pouvez modifier ou annuler sans frais jusqu’à 24 heures avant la prise en charge, par WhatsApp ou par e-mail. Passé ce délai, contactez-nous : nous étudions chaque situation avec vous.', 'Conformément au Code de la consommation, le droit de rétractation de 14 jours ne s’applique pas au transport de passagers.'] },
      { h: '6. Attente et retards', p: ['À l’aéroport, nous suivons votre vol et l’attente est gratuite jusqu’à 60 minutes après l’atterrissage. En gare, elle est gratuite jusqu’à 30 minutes.', 'Si vous ne trouvez pas votre chauffeur, appelez-nous ou écrivez-nous avant de quitter le point de rendez-vous.'] },
      { h: '7. À bord', p: ['La ceinture est obligatoire et les enfants voyagent dans un siège adapté : indiquez leur âge à la réservation. Les véhicules sont non-fumeurs, vapotage compris. Le nombre de passagers et les bagages doivent correspondre au véhicule réservé. Le passager répond des dégradations qu’il cause.'] },
      { h: '8. Responsabilité', p: ['Nous faisons le maximum pour arriver à l’heure, mais ne pouvons être tenus responsables des retards dus à des événements extérieurs : circulation, accidents, routes fermées, grèves ou météo. Rien dans ces conditions ne limite les droits que la loi accorde aux consommateurs.'] },
      { h: '9. Objets oubliés', p: ['Si vous avez oublié un objet dans le véhicule, contactez-nous rapidement : nous organiserons sa restitution avec vous.'] },
      { h: '10. Réclamations et droit applicable', p: ['Adressez toute réclamation à {email}. À défaut d’accord, vous pouvez saisir gratuitement le médiateur de la consommation : {mediator}', 'Ces conditions sont soumises au droit français. Le consommateur peut saisir les tribunaux désignés par la loi. En cas de différence entre les traductions, la version française prévaut.'] },
    ],
  },
  privacy: {
    title: 'Politique de confidentialité',
    description: 'Les données personnelles collectées par Driver Services, leur usage, leur durée de conservation et vos droits.',
    sections: [
      { h: 'Responsable du traitement', p: ['Driver Services ({legalName}), {address}, est responsable de vos données personnelles. Pour toute question : {email}.'] },
      { h: 'Ce que nous collectons et pourquoi', p: [
        '- Réservation : nom, e-mail, téléphone, adresses, date, heure, numéro de vol ou de train, passagers, sièges enfant et message, pour préparer et assurer votre course (contrat).',
        '- Formulaire de contact : nom, e-mail, langue et message, pour vous répondre (démarches à votre demande, ou intérêt légitime à vous répondre).',
        '- Données techniques : votre adresse IP sert brièvement à empêcher l’abus des formulaires et à protéger le site (intérêt légitime).',
        '- Mesure publicitaire : uniquement si vous l’acceptez dans le bandeau cookies (consentement).',
        'Nous ne vendons pas vos données et ne prenons aucune décision automatisée à votre sujet.',
      ] },
      { h: 'Qui les reçoit', p: [
        'Votre chauffeur, et les prestataires qui font fonctionner le service pour nous :',
        '- Vercel (hébergement du site)', '- Supabase (base de données des réservations)', '- Resend (envoi des e-mails)', '- Google (notre messagerie, et la mesure publicitaire si vous l’acceptez)', '- WhatsApp, si vous choisissez de nous y contacter',
        'Certains peuvent traiter des données hors de l’Union européenne, notamment aux États-Unis. Ces transferts reposent sur les garanties prévues par le RGPD, comme une décision d’adéquation ou des clauses contractuelles types.',
      ] },
      { h: 'Durée de conservation', p: ['Les demandes et réservations sont conservées jusqu’à 3 ans après notre dernier échange. Les factures et pièces comptables sont conservées 10 ans, comme la loi l’exige.'] },
      { h: 'Cookies', p: [
        'Le site retient votre langue et votre choix de cookies dans votre navigateur. C’est nécessaire à son fonctionnement et ne demande pas de consentement.',
        'Google Tag Manager et Google Ads, qui nous indiquent si une publicité a mené à une réservation, ne se chargent que si vous acceptez. Refuser ne change rien sur le site. Nous gardons votre choix 6 mois, et vous pouvez le modifier à tout moment avec le lien « Cookies » en bas de chaque page.',
      ] },
      { h: 'Vos droits', p: ['Vous pouvez demander l’accès à vos données, leur rectification, leur effacement ou leur portabilité, limiter leur usage ou vous y opposer, et retirer votre consentement à tout moment. Écrivez à {email} ; nous répondons sous un mois.', 'Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr).'] },
    ],
  },
};
