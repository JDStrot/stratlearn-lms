import type { Guide } from "./types";

const t = (en: string, es: string) => ({ en, es });
/** A step, and an optional note under it (the note is not read out in the video). */
const s = (en: string, es: string, noteEn?: string, noteEs?: string) => ({
  text: { en, es },
  ...(noteEn ? { note: { en: noteEn, es: noteEs! } } : {}),
});

export const WORKER_GROUPS: Record<string, { en: string; es: string }> = {
  signin: t("Signing in", "Entrar"),
  courses: t("Taking courses", "Tomar cursos"),
  rewards: t("Certificates, badges and XP", "Certificados, insignias y XP"),
  account: t("Your settings and help", "Tus ajustes y ayuda"),
};

export const WORKER_GUIDES: Guide[] = [
  // ---------------------------------------------------------------- Signing in
  {
    slug: "sign-in-pin",
    group: "signin",
    title: t("Sign in with your PIN", "Entrar con tu PIN"),
    intro: t(
      "Use your team code, username and PIN. No email needed. All three are on the welcome slip from your manager.",
      "Usa el código de tu equipo, tu usuario y tu PIN. No necesitas email. Los tres están en la hoja que te dio tu gerente.",
    ),
    steps: [
      s("Go to **learn.stratlearn.co** and tap **PIN**.", "Ve a **learn.stratlearn.co** y toca **PIN**."),
      s("Type your **team code**.", "Escribe el código de tu equipo en **Team code**."),
      s(
        "Type your **username**. It's usually your first name, a dot, and your last name.",
        "Escribe tu usuario en **Username**. Casi siempre es tu nombre, un punto y tu apellido.",
        "Like maria.lopez. Capital letters, spaces and accents don't matter.",
        "Por ejemplo, maria.lopez. No importan las mayúsculas, los espacios ni los acentos.",
      ),
      s("Type your **PIN**, then tap **Start learning**.", "Escribe tu **PIN** y toca **Start learning**."),
      s("You're in. Your courses are right here.", "¡Listo! Aquí están tus cursos."),
    ],
    tips: [
      t(
        "On your own phone, leave **Keep me signed in** checked. You'll stay signed in for 30 days.",
        "En tu propio teléfono, deja marcado **Keep me signed in**. Tu sesión queda abierta 30 días.",
      ),
      t("On a phone or tablet you share, uncheck it.", "En un teléfono o tableta que compartes, quita la marca."),
    ],
    see: ["forgot-pin", "sign-in-qr", "sign-in-face-id"],
    words: "login log in username team code password contraseña acceso",
  },
  {
    slug: "sign-in-qr",
    group: "signin",
    title: t("Sign in with your QR badge", "Entrar con tu gafete QR"),
    intro: t("The fastest way in. Scan your badge and there's nothing to type.", "La forma más rápida. Escanea tu gafete y no escribes nada."),
    steps: [
      s("Open the **camera** on your phone.", "Abre la **cámara** de tu teléfono."),
      s("Point it at the **QR code** on your badge.", "Apunta al **código QR** de tu gafete."),
      s("Tap the link that pops up. Your courses open.", "Toca el enlace que aparece. Se abren tus cursos."),
    ],
    tips: [
      t("Your badge works like a key. Don't share it or post a photo of it.", "Tu gafete es como una llave. No lo prestes ni publiques una foto."),
      t(
        "Lost it? Tell your manager right away. They can make a new one, and the old one stops working.",
        "¿Lo perdiste? Avisa a tu gerente enseguida. Puede hacerte uno nuevo y el anterior deja de funcionar.",
      ),
      t("Not scanning? Lay the badge flat, wipe it clean and find better light.", "¿No lo lee? Ponlo plano, límpialo y busca mejor luz."),
    ],
    see: ["sign-in-pin", "sign-in-face-id"],
    words: "login log in scan code card tarjeta escanear",
  },
  {
    slug: "sign-in-email",
    group: "signin",
    title: t("Sign in with an email link", "Entrar con un enlace por email"),
    intro: t(
      "We email you a link. Tap it and you're in, with no password. This works when your manager has your email on file.",
      "Te enviamos un enlace por email. Lo tocas y entras, sin contraseña. Funciona si tu gerente tiene tu email.",
    ),
    steps: [
      s("Go to **learn.stratlearn.co**. The **Email** tab is already open.", "Ve a **learn.stratlearn.co**. La pestaña **Email** ya está abierta."),
      s("Type your email, then tap **Email me a link**.", "Escribe tu email y toca **Email me a link**."),
      s("Check your inbox. The email comes from STRATLEARN Training.", "Revisa tu correo. El mensaje llega de STRATLEARN Training."),
      s("Tap the link in the email, and your courses open.", "Toca el enlace del mensaje y se abren tus cursos."),
    ],
    tips: [
      t("No email after a few minutes? Check your spam or junk folder.", "¿No llega en unos minutos? Revisa la carpeta de spam."),
      t(
        "Still nothing? Your manager may have a different email for you. Ask them to check.",
        "¿Sigue sin llegar? Quizá tu gerente tiene otro email tuyo. Pídele que lo revise.",
      ),
      t("Each link works once. If it says it expired, send a new one.", "Cada enlace sirve una vez. Si dice que venció, pide otro."),
    ],
    see: ["email-password", "sign-in-pin"],
    words: "login log in magic link correo",
  },
  {
    slug: "sign-in-face-id",
    group: "signin",
    title: t("Use Face ID or your fingerprint", "Usar Face ID o tu huella"),
    intro: t("Set it up once on your own phone. After that, one touch signs you in.", "Actívalo una vez en tu propio teléfono. Después entras con un toque."),
    steps: [
      s("Sign in, then tap the **gear** at the top to open Settings.", "Entra y toca el **engrane** de arriba para abrir Ajustes."),
      s("Find **Face ID or fingerprint** and tap **Turn on for this phone**.", "Busca **Face ID o huella** y toca **Activar en este teléfono**."),
      s("Your phone asks for your face or finger. Say yes.", "Tu teléfono te pide tu cara o tu huella. Acepta."),
      s(
        "Next time, tap **Face ID or fingerprint** on the sign-in page.",
        "La próxima vez, toca **Face ID or fingerprint** en la página para entrar.",
      ),
    ],
    tips: [
      t(
        "We never see your face or fingerprint. Your phone checks it and just tells us yes or no.",
        "Nunca vemos tu cara ni tu huella. Tu teléfono la revisa y solo nos dice sí o no.",
      ),
      t("New phone? Turn it on again there. You can remove the old one in Settings.", "¿Teléfono nuevo? Actívalo ahí también. Puedes quitar el anterior en Ajustes."),
    ],
    see: ["sign-in-pin"],
    words: "passkey touch id biometric huella cara",
  },
  {
    slug: "shared-tablet",
    group: "signin",
    title: t("Use the shared tablet at work", "Usar la tableta compartida"),
    intro: t("If your team has a break-room tablet, all you need is your name and PIN.", "Si tu equipo tiene una tableta compartida, solo necesitas tu nombre y tu PIN."),
    steps: [
      s("Tap **your name**.", "Toca **tu nombre**."),
      s("Type your **PIN**, then tap **Go**.", "Escribe tu **PIN** y toca **Go**."),
      s("Take your courses. Everything saves to you.", "Toma tus cursos. Todo se guarda a tu nombre."),
      s("When you finish, tap **I'm done** so the next person can sign in.", "Al terminar, toca **Terminé** para que entre la siguiente persona."),
    ],
    tips: [
      t("If you walk away, the tablet signs you out after 5 quiet minutes.", "Si te vas, la tableta cierra tu sesión después de 5 minutos sin uso."),
      t("Don't see your name? Ask your manager to add you.", "¿No ves tu nombre? Pídele a tu gerente que te agregue."),
    ],
    see: ["forgot-pin", "take-a-course"],
    words: "ipad kiosk break room",
  },
  {
    slug: "forgot-pin",
    group: "signin",
    title: t("Fix a sign-in that won't work", "Arreglar problemas para entrar"),
    intro: t("Forgot your PIN, or locked out? Here's how to get back in.", "¿Olvidaste tu PIN o estás bloqueado? Así vuelves a entrar."),
    steps: [
      s("If you see \"That didn't match\", check your team code and username first.", "Si ves \"That didn't match\", revisa primero el código de equipo y tu usuario."),
      s("After 5 wrong PINs, sign-in locks for 15 minutes. The message tells you how long to wait.", "Después de 5 PIN equivocados, se bloquea 15 minutos. El mensaje te dice cuánto esperar."),
      s("Forgot your PIN? Your manager can give you a new one in seconds.", "¿Olvidaste tu PIN? Tu gerente te da uno nuevo en segundos."),
      s("Or skip the PIN. Scan your **QR badge**, or use the **Email** tab.", "O entra sin PIN. Escanea tu **gafete QR** o usa la pestaña **Email**."),
    ],
    tips: [
      t(
        "A new PIN from your manager also unlocks you right away.",
        "Un PIN nuevo de tu gerente también te desbloquea de inmediato.",
      ),
      t("We can't show or send your old PIN. That keeps your account safe.", "No podemos mostrar ni enviar tu PIN anterior. Así protegemos tu cuenta."),
    ],
    see: ["sign-in-qr", "sign-in-email", "get-help"],
    words: "locked out reset forgot bloqueado olvidé",
  },

  // ------------------------------------------------------------ Taking courses
  {
    slug: "home-page",
    group: "courses",
    title: t("Find your way around your home page", "Conocer tu página principal"),
    intro: t("Everything is on one page: what's due, what's optional and what you've finished.", "Todo está en una página: lo pendiente, lo opcional y lo que ya terminaste."),
    steps: [
      s("The top tells you how many courses you have to do.", "Arriba ves cuántos cursos tienes por hacer."),
      s("The bar shows how far along you are.", "La barra muestra tu progreso."),
      s("**Your courses** are the ones you need to take. The due date is on each card.", "**Tus cursos** son los que debes tomar. La fecha límite está en cada tarjeta."),
      s("Your **optional library** has extra courses you can take any time.", "Tu **biblioteca opcional** tiene cursos extra para cuando quieras."),
      s("**Already finished** has your completed courses and certificates.", "En **Ya terminados** están tus cursos completos y tus certificados."),
    ],
    tips: [
      t(
        "A card that says **Retraining** is one you finished before that's due again. Some training repeats by law.",
        "Una tarjeta que dice **Repaso** es un curso que ya hiciste y toca otra vez. La ley pide repetir algunos.",
      ),
      t(
        "Work for more than one company that uses STRATLEARN? If both have your email and you signed in with it, all your courses show together.",
        "¿Trabajas en más de una empresa con STRATLEARN? Si ambas tienen tu email y entraste con él, ves todos tus cursos juntos.",
      ),
    ],
    see: ["take-a-course", "optional-courses", "get-certificate"],
    words: "dashboard due overdue pending pendiente vence",
  },
  {
    slug: "take-a-course",
    group: "courses",
    title: t("Take a course", "Tomar un curso"),
    intro: t("Most courses take 5 to 8 minutes. You can stop and come back any time.", "La mayoría dura de 5 a 8 minutos. Puedes parar y volver cuando quieras."),
    steps: [
      s("Find the course on your home page and tap **Start**.", "Busca el curso en tu página principal y toca **Empezar**."),
      s("Want Spanish? Tap **ES** at the top. Tap **EN** for English.", "¿Lo quieres en inglés? Toca **EN** arriba. Toca **ES** para español."),
      s("Tap start, then read, tap and answer as you go.", "Toca para empezar. Lee, toca y responde a tu ritmo."),
      s("Need a break? Just leave. Your place is saved, even on another device.", "¿Necesitas una pausa? Solo sal. Tu lugar se guarda, incluso en otro dispositivo."),
      s("Pass the final check at the end, and you're done. Your certificate saves by itself.", "Pasa la prueba final y listo. Tu certificado se guarda solo."),
    ],
    tips: [
      t(
        "Wait a few seconds after your last answer before you close the course, so it can save.",
        "Espera unos segundos después de tu última respuesta antes de cerrar, para que se guarde.",
      ),
      t(
        "Course won't load? Check your internet, then close it and open it again.",
        "¿No abre el curso? Revisa tu internet, ciérralo y ábrelo otra vez.",
      ),
      t(
        "Some state courses are longer, because the law sets how long they must be.",
        "Algunos cursos estatales son más largos porque la ley fija su duración.",
      ),
    ],
    see: ["try-again", "ask-a-trainer", "get-certificate"],
    words: "start lesson resume save progress quiz empezar continuar",
  },
  {
    slug: "try-again",
    group: "courses",
    title: t("Try again if you don't pass", "Intentar de nuevo si no pasas"),
    intro: t("Missing the passing score is no big deal. You can take it again.", "No pasa nada si no llegas a la calificación. Puedes tomarlo otra vez."),
    steps: [
      s("You'll see your score and the score you need.", "Verás tu calificación y la que necesitas."),
      s("If your team limits tries, it also shows how many are left.", "Si tu equipo limita los intentos, también ves cuántos te quedan."),
      s("Tap **Try again** to start the course fresh.", "Toca **Intentar de nuevo** para empezar el curso otra vez."),
      s("Out of tries? Ask your manager. They can give you more in one tap.", "¿Sin intentos? Habla con tu gerente. Puede darte más con un toque."),
    ],
    tips: [
      t("Only your first answer to each question counts toward your score, so take your time.", "Solo cuenta tu primera respuesta a cada pregunta. Tómate tu tiempo."),
    ],
    see: ["take-a-course", "ask-a-trainer"],
    words: "failed fail score tries attempts reprobé intentos",
  },
  {
    slug: "ask-a-trainer",
    group: "courses",
    title: t("Ask a trainer a question", "Preguntar a un capacitador"),
    intro: t(
      "Some safety and harassment courses let you ask a real person at your company about the training.",
      "En algunos cursos de seguridad y acoso puedes preguntar a una persona real de tu empresa.",
    ),
    steps: [
      s("In the course, tap **Ask** at the top.", "En el curso, toca **Preguntar** arriba.", "On a computer the button says **Ask a trainer**.", "En una computadora el botón dice **Preguntar a un capacitador**."),
      s("Type your question.", "Escribe tu pregunta."),
      s("Tap **Send question**.", "Toca **Enviar pregunta**."),
      s("Your answer shows up in the same place, usually within 2 business days.", "La respuesta aparece en el mismo lugar, normalmente en 2 días hábiles."),
    ],
    tips: [
      t("A small number on the button means you have a new answer.", "Un número pequeño en el botón significa que tienes una respuesta nueva."),
      t("If your manager has your email, you get the answer there too.", "Si tu gerente tiene tu email, también te llega ahí."),
      t("In an emergency, don't wait for an answer. Tell your manager or call 911.", "En una emergencia, no esperes la respuesta. Avisa a tu gerente o llama al 911."),
    ],
    see: ["take-a-course", "get-help"],
    words: "question help safety hr duda pregunta",
  },
  {
    slug: "optional-courses",
    group: "courses",
    title: t("Explore your optional library", "Explorar tu biblioteca opcional"),
    intro: t("Extra courses your company picked for you. Not required, and never late.", "Cursos extra que eligió tu empresa. No son obligatorios y nunca vencen."),
    steps: [
      s("On your home page, scroll to **Your optional library**.", "En tu página principal, baja a **Tu biblioteca opcional**."),
      s("Tap a group to open it.", "Toca un grupo para abrirlo."),
      s("Tap any course to take it.", "Toca cualquier curso para tomarlo."),
    ],
    tips: [
      t("You still earn XP and a certificate.", "También ganas XP y un certificado."),
      t("Don't see a library? Your company hasn't added optional courses yet.", "¿No ves una biblioteca? Tu empresa aún no agrega cursos opcionales."),
    ],
    see: ["take-a-course", "xp-pearls"],
    words: "extra browse more courses más cursos",
  },
  {
    slug: "company-documents",
    group: "courses",
    title: t("Read your company's plans and policies", "Leer los planes y políticas de tu empresa"),
    intro: t("Your company can share its own documents here, like an emergency plan.", "Tu empresa puede compartir aquí sus documentos, como un plan de emergencia."),
    steps: [
      s("On your home page, scroll all the way down.", "En tu página principal, baja hasta el final."),
      s("Find **Your company's plans and policies**, and tap one to open it.", "Busca **Planes y políticas de tu empresa** y toca uno para abrirlo."),
    ],
    tips: [t("Don't see this part? Your company hasn't shared any documents yet.", "¿No ves esta parte? Tu empresa aún no comparte documentos.")],
    see: ["home-page"],
    words: "policy pdf emergency exposure control handbook manual",
  },

  // ------------------------------------------------- Certificates, badges, XP
  {
    slug: "get-certificate",
    group: "rewards",
    title: t("See, print or save a certificate", "Ver, imprimir o guardar un certificado"),
    intro: t("Every course you pass saves a certificate for you. It's there whenever you need it.", "Cada curso que pasas guarda un certificado. Ahí está cuando lo necesites."),
    steps: [
      s("On your home page, scroll to **Already finished**.", "En tu página principal, baja a **Ya terminados**."),
      s("Tap **Certificate** next to the course.", "Toca **Certificado** junto al curso."),
      s("Tap **Print**. To save it, pick PDF as the printer.", "Toca **Print**. Para guardarlo, elige PDF como impresora."),
      s("All your certificates are also in Settings, under **My certificates**.", "Todos tus certificados también están en Ajustes, en **Mis certificados**."),
    ],
    tips: [
      t("Your manager can see your certificates too, so you don't need to send them.", "Tu gerente también los ve, así que no tienes que enviarlos."),
      t("Anyone you give the link to can check that it's real.", "Quien tenga el enlace puede comprobar que es real."),
    ],
    see: ["share-badge", "take-a-course"],
    words: "proof download pdf comprobante descargar",
  },
  {
    slug: "share-badge",
    group: "rewards",
    title: t("Share that you finished a course", "Compartir que terminaste un curso"),
    intro: t("Proud of it? Share it with family, friends or your next boss.", "¿Orgulloso? Compártelo con tu familia, amigos o tu próximo jefe."),
    steps: [
      s("When you finish a course, tap **Share**.", "Al terminar un curso, toca **Compartir**."),
      s("Pick an app, or paste the link anywhere you like.", "Elige una app o pega el enlace donde quieras."),
      s("People see your first name, the course and the date. Never your score.", "La gente ve tu primer nombre, el curso y la fecha. Nunca tu calificación."),
    ],
    tips: [t("You can share your XP pearl too. Tap **Share my pearl** on your home page.", "También puedes compartir tu perla de XP. Toca **Compartir mi perla** en tu página principal.")],
    see: ["xp-pearls", "get-certificate"],
    words: "social media facebook instagram linkedin badge redes",
  },
  {
    slug: "xp-pearls",
    group: "rewards",
    title: t("Earn XP and pearls", "Ganar XP y perlas"),
    intro: t("Right answers and finished lessons earn XP. XP adds up across every course.", "Las respuestas correctas y las lecciones terminadas dan XP. Se suma en todos los cursos."),
    steps: [
      s("Your XP is at the top of your home page.", "Tu XP está arriba en tu página principal."),
      s("The bar shows how close you are to your next pearl.", "La barra muestra cuánto falta para tu próxima perla."),
      s("Learn on back to back days to build a streak.", "Aprende días seguidos para armar una racha."),
      s("Tap **Share my pearl** to show it off.", "Toca **Compartir mi perla** para presumirla."),
    ],
    tips: [
      t(
        "How XP works: 10 for a right answer on the first try, 5 after a miss, 5 extra for 3 or more right in a row, and 10 for each finished lesson.",
        "Cómo funciona: 10 por acertar a la primera, 5 después de fallar, 5 extra por 3 o más seguidas y 10 por cada lección terminada.",
      ),
      t(
        "The pearls: Sand at 100 XP, Silver at 500, Gold at 1,500, Rainbow at 4,000 and Moon at 10,000.",
        "Las perlas: arena con 100 XP, plata con 500, oro con 1,500, arcoíris con 4,000 y lunar con 10,000.",
      ),
      t("XP is just for fun. It never changes your score or certificate.", "El XP es por diversión. No cambia tu calificación ni tu certificado."),
    ],
    see: ["share-badge", "optional-courses"],
    words: "points streak rank level puntos racha nivel",
  },

  // --------------------------------------------------------- Settings and help
  {
    slug: "change-language",
    group: "account",
    title: t("Switch between English and Spanish", "Cambiar entre inglés y español"),
    intro: t("Pick the language you like best. You can switch as often as you want.", "Elige el idioma que prefieras. Puedes cambiarlo cuando quieras."),
    steps: [
      s("Tap the **gear** at the top to open Settings.", "Toca el **engrane** de arriba para abrir Ajustes."),
      s("Under **Language**, tap **English** or **Español**.", "En **Idioma**, toca **English** o **Español**."),
      s("Your pages change right away, and courses open in that language.", "Tus páginas cambian al momento y los cursos abren en ese idioma."),
    ],
    tips: [t("Inside a course, use the **EN | ES** switch at the top to change just that course.", "Dentro de un curso, usa **EN | ES** arriba para cambiar solo ese curso.")],
    see: ["take-a-course"],
    words: "idioma language spanish english",
  },
  {
    slug: "email-password",
    group: "account",
    title: t("Set up an email and password", "Configurar email y contraseña"),
    intro: t("Optional. Handy if you'd rather use a password than a PIN.", "Opcional. Útil si prefieres una contraseña en lugar del PIN."),
    steps: [
      s("Tap the **gear** at the top to open Settings.", "Toca el **engrane** de arriba para abrir Ajustes."),
      s("Scroll to **Email + password**. Type your email and a new password.", "Baja a **Correo y contraseña**. Escribe tu email y una contraseña nueva.", "At least 8 characters.", "Al menos 8 caracteres."),
      s("Tap **Save**.", "Toca **Guardar**."),
      s("Next time, on the **Email** tab, tap **I have a password**.", "La próxima vez, en la pestaña **Email**, toca **I have a password**."),
    ],
    tips: [
      t("Forgot your password? Use **Email me a link**, then set a new one here.", "¿La olvidaste? Usa **Email me a link** y crea una nueva aquí."),
      t("This has to be done on your own device, not the shared tablet.", "Hazlo en tu propio dispositivo, no en la tableta compartida."),
    ],
    see: ["sign-in-email", "sign-in-face-id"],
    words: "reset change password cambiar contraseña correo",
  },
  {
    slug: "get-help",
    group: "account",
    title: t("Get help or send us a message", "Pedir ayuda o enviarnos un mensaje"),
    intro: t(
      "For your PIN, badge or assigned courses, your manager is fastest. For anything else, write to us.",
      "Para tu PIN, gafete o cursos asignados, tu gerente es más rápido. Para lo demás, escríbenos.",
    ),
    steps: [
      s("Tap the **gear**, scroll down, and tap **Contact us**.", "Toca el **engrane**, baja y toca **Contáctanos**."),
      s("Pick what it's about. For a course problem, choose the course too.", "Elige de qué se trata. Si es un curso, elígelo también."),
      s("Tell us what happened. Add your email or phone if you want a reply.", "Cuéntanos qué pasó. Deja tu email o teléfono si quieres respuesta."),
      s("Tap **Send**. We answer within one business day.", "Toca **Enviar**. Respondemos en un día hábil."),
    ],
    tips: [t("Not signed in? The **Contact us** link is at the bottom of every page.", "¿No has entrado? El enlace **Contact us** está al final de cada página.")],
    see: ["forgot-pin", "ask-a-trainer"],
    words: "support contact problem broken soporte contacto problema",
  },
  {
    slug: "sign-out",
    group: "account",
    title: t("Sign out", "Cerrar sesión"),
    intro: t("On your own phone you can stay signed in. On a shared device, always sign out.", "En tu teléfono puedes dejar la sesión abierta. En un dispositivo compartido, ciérrala siempre."),
    steps: [
      s("Tap **Sign out** at the top of any page.", "Toca **Salir** arriba en cualquier página."),
      s("You're back at the sign-in page. Your progress is saved.", "Vuelves a la página para entrar. Tu progreso queda guardado."),
    ],
    see: ["shared-tablet", "sign-in-pin"],
    words: "log out logout exit salir",
  },
];
