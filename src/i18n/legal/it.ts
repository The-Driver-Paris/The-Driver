import type { LegalTexts } from './types';

export const it: LegalTexts = {
  todo: 'da completare',
  updated: 'Ultimo aggiornamento:',
  legalNotice: {
    title: 'Note legali',
    description: 'Editore, hosting e contatti del sito Driver Services.',
    sections: [
      { h: 'Editore del sito', p: [
        'Questo sito è pubblicato da Driver Services, servizio di autista privato (VTC) a Parigi.',
        '- Denominazione: {legalName}', '- Forma giuridica: {legalForm}', '- Sede legale: {address}', '- SIRET: {siret}',
        '- IVA: {vat}', '- Numero nel registro VTC: {vtc}', '- Responsabile della pubblicazione: {publisher}',
        '- E-mail: {email}', '- Telefono e WhatsApp: {phone}',
      ] },
      { h: 'Hosting', p: ['Il sito è ospitato da Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, Stati Uniti (vercel.com).'] },
      { h: 'Attività regolamentata', p: ['Il trasporto di persone in auto con autista (VTC) è un’attività regolamentata in Francia dal Codice dei trasporti (Code des transports). Ogni corsa viene prenotata in anticipo.'] },
      { h: 'Proprietà intellettuale', p: ['I testi, le foto, il logo e la grafica di questo sito non possono essere riprodotti senza autorizzazione scritta. I marchi e i nomi dei luoghi citati appartengono ai rispettivi titolari; Driver Services è un’impresa indipendente, senza legami con loro.'] },
      { h: 'Mediazione dei consumatori', p: ['Se un reclamo inviato per iscritto non è stato risolto, può rivolgersi gratuitamente al nostro mediatore dei consumatori: {mediator}'] },
    ],
  },
  terms: {
    title: 'Condizioni generali',
    description: 'Prenotazione, prezzo, pagamento, cancellazione e attesa: le condizioni delle corse Driver Services.',
    sections: [
      { h: '1. Ambito di applicazione', p: ['Queste condizioni si applicano a ogni corsa prenotata con Driver Services sul sito, via WhatsApp, e-mail o telefono. Prenotare una corsa significa accettarle.'] },
      { h: '2. Prenotazione', p: ['Il modulo del sito ci invia una richiesta. La prenotazione è definitiva quando gliela confermiamo. L’ideale è prenotare 24 ore prima; le richieste successive dipendono dalla disponibilità.', 'Lei è responsabile dei dati che ci fornisce: data, ora, indirizzi, numero del volo o del treno, numero di passeggeri e bagagli. Ci avvisi appena uno di questi cambia.'] },
      { h: '3. Prezzo', p: ['Il prezzo è fisso per veicolo e indicato in euro, tasse incluse. Comprende i pedaggi, i bagagli e i seggiolini per bambini su richiesta. Non ci sono supplementi notturni o nel fine settimana.', 'A ore, la tariffa è di {hourlyRate} € all’ora, con un minimo di 3 ore. Le lunghe distanze sono oggetto di preventivo. Un cambio di percorso o una fermata in più richiesti dal passeggero possono modificare il prezzo; glielo comunichiamo prima.'] },
      { h: '4. Pagamento', p: ['Si paga l’autista in contanti o con carta. Di norma non è richiesto alcun acconto. Si può concordare un acconto online per ottenere lo sconto andata e ritorno. La fattura è disponibile su richiesta.'] },
      { h: '5. Modifiche e cancellazione', p: ['Può modificare o cancellare gratuitamente fino a 24 ore prima della partenza, via WhatsApp o e-mail. Dopo questo termine, ci contatti: valutiamo ogni situazione insieme a lei.', 'Secondo il diritto francese dei consumatori, il diritto di recesso di 14 giorni non si applica al trasporto di passeggeri.'] },
      { h: '6. Attesa e ritardi', p: ['In aeroporto seguiamo il suo volo e l’attesa è gratuita fino a 60 minuti dopo l’atterraggio. In stazione è gratuita fino a 30 minuti.', 'Se non trova l’autista, ci chiami o ci scriva prima di lasciare il punto d’incontro.'] },
      { h: '7. A bordo', p: ['La cintura è obbligatoria e i bambini viaggiano in un seggiolino adatto: indichi la loro età al momento della prenotazione. Nei veicoli non si fuma e non si svapa. Il numero di passeggeri e i bagagli devono essere adatti al veicolo prenotato. Il passeggero risponde dei danni che provoca.'] },
      { h: '8. Responsabilità', p: ['Facciamo il possibile per arrivare in orario, ma non rispondiamo dei ritardi dovuti a cause esterne: traffico, incidenti, strade chiuse, scioperi o maltempo. Nulla in queste condizioni limita i diritti che la legge riconosce ai consumatori.'] },
      { h: '9. Oggetti dimenticati', p: ['Se ha dimenticato qualcosa nel veicolo, ci contatti subito e organizzeremo la restituzione insieme a lei.'] },
      { h: '10. Reclami e legge applicabile', p: ['Invii ogni reclamo a {email}. In mancanza di accordo, può rivolgersi gratuitamente al mediatore dei consumatori: {mediator}', 'Queste condizioni sono regolate dal diritto francese. Il consumatore può rivolgersi ai tribunali indicati dalla legge. Se le traduzioni differiscono, prevale la versione francese.'] },
    ],
  },
  privacy: {
    title: 'Informativa sulla privacy',
    description: 'Quali dati personali raccoglie Driver Services, perché, per quanto tempo li conserva e quali sono i suoi diritti.',
    sections: [
      { h: 'Titolare del trattamento', p: ['Driver Services ({legalName}), {address}, è titolare del trattamento dei suoi dati personali. Per qualsiasi domanda: {email}.'] },
      { h: 'Che cosa raccogliamo e perché', p: [
        '- Prenotazione: nome, e-mail, telefono, indirizzi, data, ora, numero del volo o del treno, passeggeri, seggiolini e messaggio, per preparare ed effettuare la corsa (contratto).',
        '- Modulo di contatto: nome, e-mail, lingua e messaggio, per risponderle (attività su sua richiesta o nostro legittimo interesse a rispondere).',
        '- Dati tecnici: il suo indirizzo IP è usato brevemente per impedire l’abuso dei moduli e proteggere il sito (legittimo interesse).',
        '- Misurazione pubblicitaria: solo se la accetta nel banner dei cookie (consenso).',
        'Non vendiamo i suoi dati e non prendiamo decisioni automatizzate che la riguardano.',
      ] },
      { h: 'Chi li riceve', p: [
        'Il suo autista e i fornitori che fanno funzionare il servizio per noi:',
        '- Vercel (hosting del sito)', '- Supabase (database delle prenotazioni)', '- Resend (invio delle e-mail)', '- Google (la nostra posta e la misurazione pubblicitaria, se la accetta)', '- WhatsApp, se sceglie di contattarci lì',
        'Alcuni possono trattare dati fuori dall’Unione europea, in particolare negli Stati Uniti. Questi trasferimenti si basano sulle garanzie previste dal GDPR, come una decisione di adeguatezza o clausole contrattuali tipo.',
      ] },
      { h: 'Per quanto tempo li conserviamo', p: ['Le richieste e le prenotazioni sono conservate fino a 3 anni dopo l’ultimo contatto. Le fatture e i documenti contabili sono conservati 10 anni, come richiede la legge.'] },
      { h: 'Cookie', p: [
        'Il sito ricorda la lingua e la sua scelta sui cookie nel browser. È necessario al funzionamento e non richiede consenso.',
        'Google Tag Manager e Google Ads, che ci dicono se un annuncio ha portato a una prenotazione, si caricano solo se accetta. Rifiutare non cambia nulla sul sito. Conserviamo la sua scelta per 6 mesi e può modificarla in ogni momento con il link «Cookie» in fondo a ogni pagina.',
      ] },
      { h: 'I suoi diritti', p: ['Può chiedere l’accesso, la rettifica, la cancellazione o la portabilità dei suoi dati, limitarne l’uso o opporvisi, e revocare il consenso in ogni momento. Scriva a {email}; rispondiamo entro un mese.', 'Può anche presentare reclamo all’autorità francese per la protezione dei dati, la CNIL (cnil.fr).'] },
    ],
  },
};
