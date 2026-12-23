import type { Faq } from "./types";

const q = (group: string, en: [string, string], es?: [string, string], see?: string[]): Faq => ({
  group,
  q: { en: en[0], ...(es ? { es: es[0] } : {}) },
  a: { en: en[1], ...(es ? { es: es[1] } : {}) },
  ...(see ? { see } : {}),
});

export const WORKER_FAQS: Faq[] = [
  q("signin", ["Do I need an email?", "No. You can use a PIN or a QR badge. Email is always optional."], ["¿Necesito un email?", "No. Puedes usar un PIN o un gafete QR. El email siempre es opcional."], ["sign-in-pin", "sign-in-qr"]),
  q("signin", ["Do I need to download an app?", "No. It works in the web browser on any phone, tablet or computer."], ["¿Tengo que descargar una app?", "No. Funciona en el navegador de cualquier teléfono, tableta o computadora."]),
  q("signin", ["What's my username?", "Usually your first and last name with a dot, like maria.lopez. If two people share a name, one has a number at the end. Your manager can tell you yours."], ["¿Cuál es mi usuario?", "Casi siempre tu nombre y apellido con un punto, como maria.lopez. Si dos personas se llaman igual, una tiene un número al final. Tu gerente te lo puede decir."], ["sign-in-pin"]),
  q("signin", ["I forgot my PIN. Can you send it to me?", "We can't show or send an old PIN. Your manager can give you a new one in a few seconds."], ["Olvidé mi PIN. ¿Me lo pueden enviar?", "No podemos mostrar ni enviar un PIN anterior. Tu gerente te da uno nuevo en segundos."], ["forgot-pin"]),
  q("signin", ["Why am I locked out?", "After 5 wrong PINs, sign-in locks for 15 minutes to protect you. Wait, or ask your manager to unlock you."], ["¿Por qué estoy bloqueado?", "Después de 5 PIN equivocados, se bloquea 15 minutos para protegerte. Espera o pide a tu gerente que te desbloquee."], ["forgot-pin"]),
  q("courses", ["How long are courses?", "Most take 5 to 8 minutes. A few state courses run 30 minutes to 2 hours, because the law sets the time."], ["¿Cuánto duran los cursos?", "La mayoría dura de 5 a 8 minutos. Algunos cursos estatales duran de 30 minutos a 2 horas porque la ley fija el tiempo."], ["take-a-course"]),
  q("courses", ["Can I stop in the middle?", "Yes. Your place is saved. Sign in on the same device or another one and pick up where you left off."], ["¿Puedo parar a la mitad?", "Sí. Tu lugar queda guardado. Entra en el mismo dispositivo o en otro y sigue donde te quedaste."], ["take-a-course"]),
  q("courses", ["Are courses in Spanish?", "Yes, all of them. Use the EN | ES switch in the course, or set your language in Settings."], ["¿Los cursos están en español?", "Sí, todos. Usa EN | ES en el curso o elige tu idioma en Ajustes."], ["change-language"]),
  q("courses", ["I finished this course before. Why is it back?", "Some training repeats every year or two, often by law. Your manager can also ask for a retake. Your old certificate is still saved."], ["Ya terminé este curso. ¿Por qué volvió?", "Algunos cursos se repiten cada uno o dos años, muchas veces por ley. Tu gerente también puede pedir que lo repitas. Tu certificado anterior sigue guardado."], ["home-page"]),
  q("courses", ["What if I miss the due date?", "You can still take it. It shows as overdue to your manager until you finish."], ["¿Qué pasa si se pasa la fecha?", "Todavía puedes tomarlo. Tu gerente lo ve como atrasado hasta que termines."]),
  q("courses", ["What if I don't pass?", "Try again. If your team limits tries and you run out, your manager can give you more."], ["¿Y si no paso?", "Inténtalo otra vez. Si tu equipo limita los intentos y se acaban, tu gerente te da más."], ["try-again"]),
  q("courses", ["A course is stuck or won't load. What do I do?", "Check your internet, close the course and open it again. Still stuck? [Send us a message](/contact) and tell us which course."], ["Un curso se traba o no abre. ¿Qué hago?", "Revisa tu internet, cierra el curso y ábrelo otra vez. ¿Sigue igual? [Envíanos un mensaje](/contact) y dinos qué curso."], ["get-help"]),
  q("rewards", ["Where's my certificate?", "On your home page under Already finished, and in Settings under My certificates."], ["¿Dónde está mi certificado?", "En tu página principal, en Ya terminados, y en Ajustes, en Mis certificados."], ["get-certificate"]),
  q("rewards", ["Is XP worth anything?", "It's for fun and motivation. It never changes your score, your certificate or whether you passed."], ["¿Para qué sirve el XP?", "Es por diversión y motivación. No cambia tu calificación, tu certificado ni si pasaste."], ["xp-pearls"]),
  q("account", ["Who can see my results?", "Your managers can see your progress, scores, certificates and XP. Other workers can't. Read more in the [Privacy Policy](/privacy)."], ["¿Quién ve mis resultados?", "Tus gerentes ven tu avance, calificaciones, certificados y XP. Otros trabajadores no. Lee más en la [Política de privacidad](/privacy)."]),
  q("account", ["My name or job is wrong. Can I fix it?", "Ask your manager. They can change it in a minute."], ["Mi nombre o puesto está mal. ¿Lo puedo cambiar?", "Pídeselo a tu gerente. Lo cambia en un minuto."]),
  q("account", ["I'm leaving my job. Can I keep my certificates?", "Print them or save them as PDFs before your last day, because you may not be able to sign in after."], ["Voy a dejar mi trabajo. ¿Puedo quedarme con mis certificados?", "Imprímelos o guárdalos en PDF antes de tu último día, porque quizá ya no puedas entrar."], ["get-certificate"]),
];

export const MANAGER_FAQS: Faq[] = [
  q("start", ["What's the fastest way to set up a new team?", "Add roles and locations, paste your list of people, print welcome slips, then assign a pack by role. Most teams can do it in one sitting."], undefined, ["roles-locations", "add-a-list", "print-welcome-slips", "assign-a-pack"]),
  q("start", ["What's the difference between a manager, an admin and an owner?", "Managers add people, assign training and run reports. Admins can also change team settings and managers. Owners can do everything, and only an owner can remove another owner."], undefined, ["add-manager"]),
  q("start", ["Can I change my own manager password?", "Yes. Click **My account** at the top of the console. Forgot the old one? Sign in with **Email me a link** first, and you won't need it."], undefined, ["change-password", "manager-sign-in"]),
  q("start", ["Is the manager console in Spanish?", "Not yet. The console is in English. Everything workers use after they sign in, including every course, is in English and Spanish."]),
  q("people", ["Do my workers need email addresses?", "No. A PIN or QR badge is enough. Email adds two extras: reminder emails and email sign-in."], undefined, ["add-a-list", "print-badges"]),
  q("people", ["I didn't write down the PINs. Now what?", "Open the person and reset the PIN, or print QR badges for everyone. Badges don't need a PIN."], undefined, ["reset-pin", "print-badges"]),
  q("people", ["We're out of seats. What can I do?", "Turn off people who left, which frees their seats. If you need more, [contact us](/contact)."], undefined, ["turn-off-person"]),
  q("people", ["Someone came back. Do they start over?", "No. Turn them back on and all their records are there. Print a new badge, because the old one was shut off."], undefined, ["turn-off-person"]),
  q("people", ["Two workers have the same name. What happens?", "The second one gets a number, like maria.lopez2. You can change it on their page."], undefined, ["edit-person"]),
  q("training", ["Do new hires get training automatically?", "Yes, if you assign by role, by location or to everyone. Their due date counts from their start date, or from the day you add them if you leave it blank. If you pick **On a date**, everyone gets that same date."], undefined, ["assign-a-pack"]),
  q("training", ["What's the difference between required and optional?", "Required courses have due dates, reminders and count in reports. Optional ones are there to explore and never count against anyone."], undefined, ["add-optional-courses"]),
  q("training", ["Someone changed roles. What happens to their training?", "They pick up the new role's courses. Unfinished courses from the old role leave their list. Anything they finished stays on record."], undefined, ["edit-person"]),
  q("training", ["I don't see a pack I need. How do I get it?", "Your plan decides which packs are switched on. [Contact us](/contact) to add one."], undefined, ["assign-a-pack"]),
  q("training", ["What happens when a course gets updated?", "New people get the new version. Everyone who finished an older version keeps their record and certificate, and it still counts."]),
  q("track", ["What do the statuses mean?", "**To do**: assigned and not late. **Overdue**: past the due date and any grace days. **Done**: finished and current. **Retrain soon**: finished, but due again soon. **Retrain overdue**: the retraining date has passed."], undefined, ["see-whos-behind"]),
  q("track", ["How do I prove training to an inspector?", "Download **Training records** from Reports. It has dates, scores, course versions and a link that proves each certificate is real."], undefined, ["audit-records"]),
  q("track", ["How long are records kept?", "Records are never deleted automatically, even for people you turn off."], undefined, ["records-and-reports"]),
  q("rules", ["Why didn't someone get a reminder?", "Check three things: they have an email on their page, reminders aren't set to 0, and the email isn't in spam. **Recently sent** shows what went out."], undefined, ["set-reminders"]),
  q("rules", ["Does this keep us compliant with the law?", "It helps you assign, track and prove training. It isn't legal advice, and some laws need more than a course, such as a written plan. Check with your state agency or a lawyer."], undefined, ["state-rules", "upload-policies"]),
  q("settings", ["Can workers see each other's scores?", "No. Only managers can. The XP leaderboard is for managers too, and it's off until you turn it on."], undefined, ["choose-dashboard-panels"]),
  q("settings", ["We already have our own HR training system. Can we use your courses there?", "Yes. We can set your courses up to run inside it. [Contact us](/contact) and we'll walk you through it."]),
  q("settings", ["How do I reach STRATLEARN?", "Use [Contact us](/contact). We answer within one business day."]),
];
