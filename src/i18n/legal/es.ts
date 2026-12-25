import type { LegalTexts } from './types';

export const es: LegalTexts = {
  todo: 'por completar',
  updated: 'Última actualización:',
  legalNotice: {
    title: 'Aviso legal',
    description: 'Editor, alojamiento y datos de contacto del sitio web de Driver Services.',
    sections: [
      { h: 'Editor del sitio', p: [
        'Este sitio web lo publica Driver Services, servicio de chófer privado (VTC) en París.',
        '- Denominación: {legalName}', '- Forma jurídica: {legalForm}', '- Domicilio social: {address}', '- SIRET: {siret}',
        '- IVA: {vat}', '- Número en el registro VTC: {vtc}', '- Responsable de la publicación: {publisher}',
        '- E-mail: {email}', '- Teléfono y WhatsApp: {phone}',
      ] },
      { h: 'Alojamiento', p: ['El sitio está alojado por Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, Estados Unidos (vercel.com).'] },
      { h: 'Actividad regulada', p: ['El transporte de personas en vehículo con conductor (VTC) es una actividad regulada en Francia por el Código de Transportes (Code des transports). Todos los trayectos se reservan con antelación.'] },
      { h: 'Propiedad intelectual', p: ['Los textos, las fotos, el logotipo y el diseño de este sitio no pueden reproducirse sin autorización escrita. Las marcas y los nombres de lugares citados pertenecen a sus titulares; Driver Services es una empresa independiente, sin vinculación con ellos.'] },
      { h: 'Mediación de consumo', p: ['Si una reclamación enviada por escrito no se ha resuelto, puede acudir gratuitamente a nuestro mediador de consumo: {mediator}'] },
    ],
  },
  terms: {
    title: 'Condiciones generales',
    description: 'Reserva, precio, pago, cancelación y espera: las condiciones de los trayectos de Driver Services.',
    sections: [
      { h: '1. Ámbito de aplicación', p: ['Estas condiciones se aplican a todos los trayectos reservados con Driver Services en el sitio web, por WhatsApp, por e-mail o por teléfono. Reservar un trayecto implica aceptarlas.'] },
      { h: '2. Reserva', p: ['El formulario del sitio nos envía una solicitud. La reserva es firme cuando se la confirmamos. Lo ideal es reservar con 24 horas de antelación; las solicitudes posteriores dependen de la disponibilidad.', 'Usted es responsable de los datos que nos facilita: fecha, hora, direcciones, número de vuelo o de tren, número de pasajeros y equipaje. Avísenos en cuanto cambie alguno.'] },
      { h: '3. Precio', p: ['El precio es fijo por vehículo y se muestra en euros, impuestos incluidos. Incluye los peajes, el equipaje y las sillas infantiles bajo petición. No hay suplemento nocturno ni de fin de semana.', 'Por horas, la tarifa es de {hourlyRate} € por hora, con un mínimo de 3 horas. Los trayectos de larga distancia se presupuestan aparte. Un cambio de ruta o una parada adicional a petición del pasajero puede modificar el precio; se lo indicamos antes.'] },
      { h: '4. Pago', p: ['Se paga al chófer en efectivo o con tarjeta. Por defecto no se pide ningún depósito. Se puede acordar un depósito online para obtener el descuento de ida y vuelta. Se entrega factura a petición.'] },
      { h: '5. Cambios y cancelación', p: ['Puede cambiar o cancelar sin coste hasta 24 horas antes de la recogida, por WhatsApp o e-mail. Pasado ese plazo, contáctenos: estudiamos cada caso con usted.', 'Según la legislación francesa de consumo, el derecho de desistimiento de 14 días no se aplica al transporte de pasajeros.'] },
      { h: '6. Espera y retrasos', p: ['En el aeropuerto seguimos su vuelo y la espera es gratuita hasta 60 minutos después del aterrizaje. En las estaciones de tren es gratuita hasta 30 minutos.', 'Si no encuentra a su chófer, llámenos o escríbanos antes de abandonar el punto de encuentro.'] },
      { h: '7. A bordo', p: ['El cinturón es obligatorio y los niños viajan en una silla adecuada: indique su edad al reservar. En los vehículos no se fuma ni se vapea. El número de pasajeros y el equipaje deben ajustarse al vehículo reservado. El pasajero responde de los daños que cause.'] },
      { h: '8. Responsabilidad', p: ['Hacemos todo lo posible por llegar a tiempo, pero no respondemos de los retrasos debidos a causas ajenas: tráfico, accidentes, carreteras cortadas, huelgas o mal tiempo. Nada en estas condiciones limita los derechos que la ley concede a los consumidores.'] },
      { h: '9. Objetos olvidados', p: ['Si ha olvidado algo en el vehículo, contáctenos cuanto antes y organizaremos la devolución con usted.'] },
      { h: '10. Reclamaciones y ley aplicable', p: ['Envíe cualquier reclamación a {email}. Si no llegamos a un acuerdo, puede acudir gratuitamente al mediador de consumo: {mediator}', 'Estas condiciones se rigen por la ley francesa. El consumidor puede acudir a los tribunales que determine la ley. Si las traducciones difieren, prevalece la versión francesa.'] },
    ],
  },
  privacy: {
    title: 'Política de privacidad',
    description: 'Qué datos personales recoge Driver Services, para qué, cuánto tiempo los conserva y cuáles son sus derechos.',
    sections: [
      { h: 'Responsable del tratamiento', p: ['Driver Services ({legalName}), {address}, es responsable de sus datos personales. Para cualquier pregunta: {email}.'] },
      { h: 'Qué recogemos y para qué', p: [
        '- Reserva: nombre, e-mail, teléfono, direcciones, fecha, hora, número de vuelo o de tren, pasajeros, sillas infantiles y mensaje, para preparar y realizar su trayecto (contrato).',
        '- Formulario de contacto: nombre, e-mail, idioma y mensaje, para responderle (gestiones a petición suya o nuestro interés legítimo en responder).',
        '- Datos técnicos: su dirección IP se usa brevemente para evitar el abuso de los formularios y proteger el sitio (interés legítimo).',
        '- Medición publicitaria: solo si la acepta en el aviso de cookies (consentimiento).',
        'No vendemos sus datos ni tomamos decisiones automatizadas sobre usted.',
      ] },
      { h: 'Quién los recibe', p: [
        'Su chófer y los proveedores que hacen funcionar el servicio para nosotros:',
        '- Vercel (alojamiento del sitio)', '- Supabase (base de datos de reservas)', '- Resend (envío de e-mails)', '- Google (nuestro correo y la medición publicitaria si la acepta)', '- WhatsApp, si decide contactarnos por ahí',
        'Algunos pueden tratar datos fuera de la Unión Europea, en particular en Estados Unidos. Esas transferencias se apoyan en las garantías que prevé el RGPD, como una decisión de adecuación o cláusulas contractuales tipo.',
      ] },
      { h: 'Cuánto tiempo los conservamos', p: ['Las solicitudes y reservas se conservan hasta 3 años después del último contacto. Las facturas y los documentos contables se conservan 10 años, como exige la ley.'] },
      { h: 'Cookies', p: [
        'El sitio recuerda su idioma y su elección de cookies en su navegador. Es necesario para que funcione y no requiere consentimiento.',
        'Google Tag Manager y Google Ads, que nos indican si un anuncio dio lugar a una reserva, solo se cargan si usted acepta. Rechazarlos no cambia nada en el sitio. Guardamos su elección 6 meses y puede cambiarla cuando quiera con el enlace «Cookies» al final de cada página.',
      ] },
      { h: 'Sus derechos', p: ['Puede solicitar el acceso, la rectificación, la supresión o la portabilidad de sus datos, limitar su uso u oponerse a él, y retirar su consentimiento en cualquier momento. Escriba a {email}; respondemos en el plazo de un mes.', 'También puede reclamar ante la autoridad francesa de protección de datos, la CNIL (cnil.fr).'] },
    ],
  },
};
