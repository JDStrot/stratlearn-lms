// What happens on screen in each worker video: one function per written step, in the same order.
// as: "maria" (signed in, the default) or "nobody". poster: the step used for the preview picture.
import { createRequire } from "node:module";
import { camera, face, inbox, printer, share } from "./cards.mjs";
import { MARIA, sql } from "./film.mjs";

const QR = createRequire(import.meta.url)("qrcode");
const qr = () => QR.toString("https://learn.stratlearn.co", { type: "svg", margin: 0, color: { dark: "#1f1330", light: "#ffffff" } });
const shot = async (f) => (await f.page.screenshot({ type: "jpeg", quality: 85 })).toString("base64");
const course = (f) => (f.frame = f.page.frameLocator("iframe"));
/** The course card with this course's name in its art or link. */
const card = (f, slug) => f.page.locator(`a[href="/play/${slug}"]`).first();
/** Sends the message a course sends when someone reaches the end. */
const finish = async (f, score, done = true) => {
  const frame = f.page.frames().find((x) => x.url().includes("/content"));
  await frame.evaluate(([score, lang, done]) => {
    parent.postMessage({ type: "stratlearn:complete", score, lang }, "*");
    if (done) parent.postMessage({ type: "stratlearn:finished" }, "*");
  }, [score, f.lang, done]);
  await f.settle(900);
};
const gear = (f) => f.css('header a[href="/learn/settings"]');
const h2 = (f, name) => f.root.getByRole("heading", { name, level: 2 }).first();
/** The form empties itself after a miss, so fill it in each time. */
const fillIn = async (f) => {
  await f.field("Team code").fill("RIVER26");
  await f.field("Username").fill("maria.lopez");
  await f.css("#way-pin input[name=pin]").fill("1111");
};
const wrongPin = async (f) => {
  await fillIn(f);
  await f.button("Start learning").click();
  await f.settle(400);
};
const signInPage = { as: "nobody", start: "/" };

export const WORKER_SCENES = {
  "sign-in-pin": {
    ...signInPage,
    poster: 4,
    steps: [
      (f) => f.click(f.tab("PIN")),
      (f) => f.type(f.field("Team code"), "RIVER26"),
      (f) => f.type(f.field("Username"), "maria.lopez"),
      async (f) => {
        await f.type(f.css("#way-pin input[name=pin]"), "4827");
        await f.click(f.button("Start learning"), { settle: 900 });
      },
      (f) => f.see(card(f, "membership-sales-no-pressure"), { align: 0.55 }),
    ],
  },
  "sign-in-qr": {
    as: "nobody",
    start: "/",
    poster: 2,
    steps: [
      async (f) => f.card(camera({ svg: await qr(), name: "Maria Lopez", es: f.es }), f.es ? "Cámara" : "Camera"),
      async (f) => {
        f.hold(0.4, 6);
        await f.card(camera({ svg: await qr(), name: "Maria Lopez", close: true, es: f.es }), f.es ? "Cámara" : "Camera");
        await f.see(f.css("#qr"), { pad: 10 });
      },
      async (f) => {
        f.ring = null;
        await f.card(camera({ svg: await qr(), name: "Maria Lopez", close: true, link: true, es: f.es }), f.es ? "Cámara" : "Camera");
        await f.click(f.css("#link"));
        await f.app.goto(`${f.origin}/q/${sql(`select qr_token from learners where id='${MARIA}'`)}`);
        await f.app.waitForTimeout(900);
        await f.back();
        f.hold(2, 30);
      },
    ],
  },
  "sign-in-email": {
    ...signInPage,
    poster: 2,
    steps: [
      (f) => f.see(f.tab("Email")),
      async (f) => {
        await f.type(f.css("#way-email input[name=email]"), "maria.lopez@example.com");
        await f.click(f.button("Email me a link"), { settle: 700 });
      },
      async (f) => {
        await f.card(inbox({ es: f.es }), "Email");
        await f.see(f.css("#mail"), { pad: 0 });
      },
      async (f) => {
        f.ring = null;
        await f.card(inbox({ open: true, es: f.es }), "Email");
        await f.click(f.css("#go"));
        await f.app.goto(`${f.origin}/auth/callback?next=/learn&m=email_link&token_hash=x&type=email`);
        await f.app.waitForTimeout(900);
        await f.back();
        f.hold(2, 25);
      },
    ],
  },
  "sign-in-face-id": {
    start: "/learn",
    poster: 2,
    before: async (f) => {
      const cdp = await f.context.newCDPSession(f.page);
      await cdp.send("WebAuthn.enable");
      await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
    },
    steps: [
      (f) => f.click(gear(f), { settle: 700 }),
      async (f) => {
        await f.point(f.button(f.es ? "Activar en este teléfono" : "Turn on for this phone"));
        f.add({ kind: "click", frames: 9 });
      },
      async (f) => {
        const still = await shot(f);
        await f.card(face(still, f.es), f.look.url);
        await f.see(f.css("#face"));
        f.ring = null;
        await f.app.getByRole("button", { name: f.es ? "Activar en este teléfono" : "Turn on for this phone" }).click();
        await f.app.waitForTimeout(1500);
        await f.back();
        f.hold(1, 25);
      },
      async (f) => {
        await f.context.clearCookies({ name: "sl_learner" });
        await f.open("/");
        await f.click(f.button("Face ID or fingerprint"), { settle: 1500 });
      },
    ],
  },
  "shared-tablet": {
    as: "nobody",
    kind: "tablet",
    poster: 1,
    before: async (f) => {
      // Set the tablet up the way a manager would, off camera.
      await f.page.goto(`${f.origin}/admin/login`);
      await f.page.getByLabel("Email", { exact: true }).fill("dana.ruiz@example.com");
      await f.page.getByLabel("Password").fill("riverside-2026");
      await f.page.getByRole("button", { name: "Sign in", exact: true }).click();
      await f.page.waitForURL(/\/admin(\?|$)/);
      await f.open("/admin/settings");
      await f.page.getByRole("button", { name: "Make this device" }).click();
      await f.page.waitForURL(/tablet/);
      await f.settle();
      f.dirty = true;
    },
    steps: [
      (f) => f.click(f.button("Maria L.")),
      async (f) => {
        for (const d of "4827") {
          const b = f.button(d, { exact: true });
          await f.point(b);
          f.add({ kind: "click", frames: 6 });
          await b.click();
          await f.snap();
        }
        await f.click(f.button("Go", { exact: true }), { settle: 900 });
      },
      (f) => f.see(card(f, "membership-sales-no-pressure"), { align: 0.6 }),
      (f) => f.click(f.button(f.es ? "Terminé" : "I'm done"), { settle: 900 }),
    ],
  },
  "forgot-pin": {
    ...signInPage,
    poster: 1,
    before: () => sql("update learners set failed_pin_attempts=0, locked_until=null where username='maria.lopez'"),
    steps: [
      async (f) => {
        await f.page.getByRole("tab", { name: "PIN" }).click();
        await wrongPin(f);
        await fillIn(f);
        await f.css("#way-pin").evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 100));
        await f.snap();
        await f.see(f.css("#way-pin [role=alert]"), { align: 0.75 });
        await f.see(f.field("Team code"));
      },
      async (f) => {
        f.ring = null;
        for (let i = 0; i < 6; i++) await wrongPin(f);
        await fillIn(f);
        await f.snap();
        await f.see(f.css("#way-pin [role=alert]"), { align: 0.6 });
      },
      (f) => f.see(f.css("#way-pin input[name=pin]")),
      async (f) => {
        await f.click(f.tab("QR badge"));
        await f.click(f.tab("Email"));
      },
    ],
  },
  "home-page": {
    start: "/learn",
    poster: 3,
    steps: [
      (f) => f.see(f.text(f.es ? /Tienes \d+ cursos? por hacer/ : /You have \d+ courses? to do/)),
      (f) => f.see(f.page.locator(".progress[aria-valuemax='100']").last().locator(".."), { pad: 12 }),
      (f) => f.see(card(f, "membership-sales-no-pressure"), { align: 0.55 }),
      (f) => f.see(h2(f, f.es ? /biblioteca/ : /optional library/), { align: 0.3 }),
      (f) => f.see(h2(f, f.es ? /terminados/ : /finished/), { align: 0.25 }),
    ],
  },
  "take-a-course": {
    start: "/learn",
    poster: 3,
    steps: [
      async (f) => {
        await f.click(card(f, "membership-sales-no-pressure").locator(".btn"), { settle: 1800 });
      },
      async (f) => {
        course(f);
        const pickLang = (name) => f.click(f.root.getByRole("button", { name, exact: true }).first(), { settle: 500 });
        await pickLang(f.es ? "English" : "Español");
        const { pic } = f.now;
        await pickLang(f.es ? "Español" : "English");
        f.now.pic = pic;
      },
      async (f) => {
        await f.click(f.root.locator("#go"), { settle: 1500 });
        f.hold(1, 25);
      },
      async (f) => {
        f.frame = null;
        await f.click(f.css('header a[href="/learn"], a[href="/learn"]'), { settle: 900 });
      },
      async (f) => {
        await f.open("/play/membership-sales-no-pressure");
        await f.page.waitForTimeout(800);
        await finish(f, 100);
        await f.snap();
        await f.see(f.css("#finish-title"));
        await f.see(f.link(f.es ? "Volver a Mis cursos" : "Back to My courses"));
      },
    ],
  },
  "try-again": {
    start: "/play/membership-sales-no-pressure",
    poster: 1,
    before: () => sql("update organizations set quiz_settings='{\"pass_score\":80,\"max_attempts\":2}' where join_code='RIVER26'"),
    steps: [
      async (f) => {
        await finish(f, 60, false);
        await f.snap();
        await f.see(f.css("[role=alert].card p"), { pad: 8 });
      },
      (f) => f.see(f.css("[role=alert].card p"), { pad: 8 }),
      (f) => f.click(f.button(f.es ? "Intentar de nuevo" : "Try again"), { settle: 1500 }),
      async (f) => {
        await finish(f, 70, false);
        await f.snap();
        await f.see(f.css("[role=alert].card p"), { pad: 8 });
      },
    ],
  },
  "ask-a-trainer": {
    start: "/play/harassment-prevention-ca",
    poster: 2,
    steps: [
      (f) => f.click(f.button(f.es ? /Preguntar/ : /^Ask/), { settle: 700 }),
      (f) => f.type(f.css("dialog textarea"), f.es ? "¿Puedo reportar algo que vi, aunque no me pasó a mí?" : "Can I report something I saw, even if it didn't happen to me?"),
      (f) => f.click(f.button(f.es ? "Enviar pregunta" : "Send question"), { settle: 900 }),
      async (f) => {
        const a = f.es ? "Sí. Puedes reportar lo que viste. Habla conmigo o con cualquier gerente." : "Yes. You can report what you saw. Talk to me or any manager.";
        sql(`update trainer_questions set answer='${a}', answered_at=now(), answered_by='Priya Shah', status='answered' where learner_id='${MARIA}'`);
        await f.open("/play/harassment-prevention-ca");
        await f.page.waitForTimeout(700);
        await f.snap();
        await f.click(f.button(f.es ? /Preguntar/ : /^Ask/), { settle: 900 });
        f.now.pic = null;
        await f.see(f.css("dialog article"), { align: 0.6 });
      },
    ],
  },
  "optional-courses": {
    start: "/learn",
    poster: 2,
    steps: [
      (f) => f.see(h2(f, f.es ? /biblioteca/ : /optional library/), { align: 0.25 }),
      (f) => f.click(f.root.locator("details summary").nth(1), { settle: 400 }),
      (f) => f.click(f.root.locator("details[open]").last().locator("a").first(), { settle: 1800 }),
    ],
  },
  "company-documents": {
    start: "/learn",
    poster: 2,
    steps: [
      async (f) => {
        const end = await f.page.evaluate(() => document.body.scrollHeight - innerHeight - document.querySelector("footer").offsetHeight - scrollY);
        await f.slide(end);
        f.hold(1, 8);
      },
      (f) => f.see(f.link("Emergency Action Plan"), { align: 0.5 }),
    ],
  },
  "get-certificate": {
    start: "/learn",
    poster: 3,
    steps: [
      (f) => f.see(h2(f, f.es ? /terminados/ : /finished/), { align: 0.2 }),
      (f) => f.click(f.root.locator('a[href^="/verify/"]').first(), { settle: 800 }),
      async (f) => {
        await f.click(f.button("Print"), { settle: 100 });
        const still = await shot(f);
        await f.card(printer(still, { phone: true, es: f.es }), f.look.url);
        await f.see(f.css("#dest"));
      },
      async (f) => {
        f.ring = null;
        await f.app.goto(`${f.origin}/learn/settings`);
        await f.app.waitForTimeout(700);
        await f.back();
        await f.see(h2(f, f.es ? "Mis certificados" : "My certificates"), { align: 0.25 });
      },
    ],
  },
  "share-badge": {
    start: "/play/membership-sales-no-pressure",
    poster: 3,
    before: () => {},
    steps: [
      async (f) => {
        await finish(f, 100);
        await f.snap();
        await f.point(f.button(f.es ? "Compartir" : "Share"));
        f.add({ kind: "click", frames: 9 });
      },
      async (f) => {
        const still = await shot(f);
        const title = await f.page.locator("#finish-title em").textContent();
        await f.card(share(still, f.es, f.es ? `¡Terminé ${title}!` : `I finished ${title}!`), f.look.url);
        await f.see(f.css("#share"), { pad: -4 });
      },
      async (f) => {
        f.ring = null;
        const token = sql(`select share_token from learner_badges where learner_id='${MARIA}' order by earned_at desc limit 1`);
        await f.app.goto(`${f.origin}/share/${token}`);
        await f.app.waitForTimeout(800);
        await f.back();
        f.hold(1, 20);
      },
    ],
  },
  "xp-pearls": {
    start: "/learn",
    poster: 1,
    steps: [
      (f) => f.see(f.text(/\d+ XP/), { pad: 3 }),
      (f) => f.see(f.page.locator(".progress").first(), { pad: 7 }),
      (f) => f.see(f.text(f.es ? /racha|días? seguidos/i : /streak|in a row/i), { pad: 3 }),
      (f) => f.click(f.root.getByText(f.es ? "Compartir mi perla" : "Share my pearl").first(), { settle: 900 }),
    ],
  },
  "change-language": {
    start: "/learn",
    poster: 2,
    steps: [
      (f) => f.click(gear(f), { settle: 700 }),
      (f) => f.click(f.button(f.es ? "English" : "Español"), { settle: 900 }),
      async (f) => {
        await f.open("/learn");
        await f.snap();
        f.hold(1, 15);
        await f.see(card(f, "membership-sales-no-pressure"), { align: 0.55 });
      },
    ],
  },
  "email-password": {
    start: "/learn",
    poster: 2,
    steps: [
      (f) => f.click(gear(f), { settle: 700 }),
      async (f) => {
        await f.show(h2(f, f.es ? "Correo y contraseña" : "Email + password"), 0.2, true);
        await f.type(f.css("form input[name=email]"), "maria.lopez@example.com");
        await f.type(f.css("form input[name=password]"), "sunny-lake-42", { hide: true });
      },
      (f) => f.click(f.button(f.es ? "Guardar" : "Save", { exact: true }), { settle: 900 }),
      async (f) => {
        await f.context.clearCookies({ name: "sl_learner" });
        await f.open("/");
        await f.click(f.button("I have a password"));
      },
    ],
  },
  "get-help": {
    start: "/learn",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(gear(f), { settle: 700 });
        await f.click(f.css('main a[href="/contact"]'), { settle: 900 });
      },
      async (f) => {
        await f.click(f.button(f.es ? "Problema en un curso" : "Course problem"));
        await f.choose(f.css("select[name=courseId]"), f.es ? "" : "Membership");
      },
      async (f) => {
        await f.type(f.css("textarea[name=message]"), f.es ? "La página 3 no carga en mi teléfono." : "Page 3 won't load on my phone.");
        await f.type(f.css("input[name=contact]"), "maria.lopez@example.com");
      },
      (f) => f.click(f.css("main form button.btn-primary"), { settle: 900 }),
    ],
  },
  "sign-out": {
    start: "/learn",
    poster: 1,
    steps: [
      (f) => f.click(f.button(f.es ? "Salir" : "Sign out"), { settle: 900 }),
      (f) => f.hold(1, 20),
    ],
  },
};
