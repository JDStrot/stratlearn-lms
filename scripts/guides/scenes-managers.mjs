// What happens on screen in each manager video: one function per written step, in the same order.
// Everyone signs in as Dana Ruiz, the owner of the made-up Riverside Fitness team.
import path from "node:path";
import { printer, sheet } from "./cards.mjs";
import { ORG, sql } from "./film.mjs";

const person = (name) => `/admin/people/${sql(`select id from learners where org_id='${ORG}' and username='${name}'`)}`;
const shot = async (f) => (await f.page.screenshot({ type: "jpeg", quality: 85 })).toString("base64");
const nav = (f, name) => f.root.locator("nav").getByRole("link", { name, exact: true }).first();
const to = (name) => (f) => f.click(nav(f, name), { settle: 700 });
const h2 = (f, name) => f.root.getByRole("heading", { name, level: 2 }).first();
const row = (f, t) => f.root.locator("li, tr").filter({ hasText: t }).last();
const section = (f, name) => f.root.locator("section").filter({ has: f.page.getByRole("heading", { name, level: 2 }) }).last();
const panel = (f, name) => f.root.locator("section, .card").filter({ has: f.page.getByRole("heading", { name }) }).last();
const save = (name = "Save") => (f) => f.click(f.button(name, { exact: true }), { settle: 700 });
/** Pressing Print, then the computer's print box. */
const print = (name, dest) => async (f) => {
  await f.click(f.button(name), { settle: 100 });
  const still = await shot(f);
  await f.card(printer(still, { dest }), f.look.url);
  await f.see(f.css("#print"));
};
/** Opens one of the pages under Team settings, starting from the menu. */
const rules = (title) => async (f) => {
  await f.click(nav(f, "Team settings"), { settle: 600 });
  await f.click(f.root.locator("main a.card, a.card").filter({ hasText: title }).first(), { settle: 700 });
};
const findPerson = (name) => async (f) => {
  await f.click(nav(f, "People"), { settle: 600 });
  await f.click(f.link(name, { exact: true }), { settle: 700 });
};
const csv = async (f, type) => (await f.context.request.get(`${f.origin}/admin/reports/export?type=${type}`)).text();
const download = (type) => (f) => f.see(f.css(`a[href*="type=${type}"]`));
const LIST = "Carmen Ruiz, Front desk, Downtown\nJay Kim, Trainer, Eastside\nPriya Nair, Trainer, Brooklyn\nTom Baker, Cleaning crew, Downtown";

export const MANAGER_SCENES = {
  "change-password": {
    start: "/admin",
    poster: 3,
    steps: [
      (f) => f.click(f.page.getByRole("link", { name: "My account" }), { settle: 900 }),
      (f) => f.type(f.css("input[name=current]"), "riverside-2026", { hide: true }),
      async (f) => {
        // The same password again keeps the made-up manager's sign-in working for the other guides.
        await f.type(f.css("input[name=password]"), "riverside-2026", { hide: true });
        await f.type(f.css("input[name=again]"), "riverside-2026", { hide: true });
      },
      (f) => f.click(f.button("Change password"), { settle: 900 }),
    ],
  },
  "manager-sign-in": {
    as: "nobody",
    start: "/admin/login",
    poster: 2,
    steps: [
      (f) => f.see(h2(f, /Manager/), { align: 0.4 }),
      async (f) => {
        await f.type(f.css("input[name=email]"), "dana.ruiz@example.com");
        await f.type(f.css("input[name=password]"), "riverside-2026", { hide: true });
        await f.point(f.button("Sign in", { exact: true }));
      },
      async (f) => {
        await f.click(f.tab("Email me a link"));
        await f.see(f.button("Send my link"));
      },
      async (f) => {
        f.ring = null;
        await f.page.getByRole("tab", { name: "Password" }).click();
        await f.css("input[name=email]").fill("dana.ruiz@example.com");
        await f.css("input[name=password]").fill("riverside-2026");
        await f.snap();
        await f.click(f.button("Sign in", { exact: true }), { settle: 1200 });
        f.hold(1, 20);
      },
    ],
  },
  "console-tour": {
    start: "/admin",
    steps: [
      (f) => f.see(f.root.locator("main .grid").first()),
      (f) => f.see(section(f, /Overdue/), { align: 0.5 }),
      (f) => f.see(section(f, /By role/), { align: 0.5 }),
      (f) => f.see(f.text("RIVER26"), { pad: 3 }),
      async (f) => {
        await f.top();
        await f.see(f.css("nav"), { pad: 2 });
      },
    ],
  },
  "switch-teams": {
    start: "/admin",
    steps: [
      (f) => f.choose(f.css("#team-pick"), "Lakeside"),
      async (f) => {
        await f.click(f.button("Open"), { settle: 900 });
        f.hold(1, 20);
      },
    ],
  },
  "add-a-person": {
    start: "/admin",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(nav(f, "People"), { settle: 600 });
        await f.click(f.button(/Add people/), { settle: 500 });
      },
      async (f) => {
        await f.type(f.css("input[name=name]"), "Carmen Ruiz");
        await f.see(f.css("input[name=username]"));
      },
      async (f) => {
        await f.type(f.css("form input[name=role]"), "Front desk");
        await f.type(f.css("form input[name=location]"), "Downtown");
      },
      async (f) => {
        await f.see(f.css("input[name=pin]"));
        await f.click(f.button("Add", { exact: true }), { settle: 1200 });
      },
      (f) => f.see(f.root.locator("table").filter({ hasText: "Carmen Ruiz" }).first(), { align: 0.5 }),
    ],
  },
  "add-a-list": {
    start: "/admin/people",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(f.button(/Add people/), { settle: 400 });
        await f.click(f.tab("Paste a list"), { settle: 300 });
      },
      (f) => f.type(f.css("textarea[name=list]"), LIST),
      (f) => f.see(f.css("form input[name=role]")),
      (f) => f.click(f.button("Add", { exact: true }), { settle: 1800 }),
      async (f) => {
        f.popup = true;
        await f.click(f.button("Print welcome slips"), { settle: 1200 });
      },
    ],
  },
  "print-welcome-slips": {
    poster: 2,
    before: async (f) => {
      await f.open("/admin/people?add=1");
      await f.tab("Paste a list").click();
      await f.css("textarea[name=list]").fill(LIST);
      await f.button("Add", { exact: true }).click();
      await f.button("Print welcome slips").waitFor();
      await f.settle();
    },
    steps: [
      async (f) => {
        f.popup = true;
        await f.click(f.button("Print welcome slips"), { settle: 1200 });
      },
      (f) => f.see(f.css("[data-id]"), { align: 0.5 }),
      print("Print", "Front desk printer"),
    ],
  },
  "print-badges": {
    start: "/admin",
    poster: 2,
    steps: [
      to("Print badges"),
      async (f) => {
        await f.choose(f.css("select[name=role]"), "Front desk");
        await f.click(f.button("Show"), { settle: 900 });
      },
      print("Print", "Front desk printer"),
      async (f) => {
        f.ring = null;
        await f.back();
        await f.see(f.css("[data-id]"), { align: 0.5 });
      },
    ],
  },
  "find-people": {
    start: "/admin",
    poster: 3,
    steps: [
      async (f) => {
        await f.click(nav(f, "People"), { settle: 600 });
        await f.type(f.css("input[name=q]"), "ma");
      },
      (f) => f.choose(f.css("select[name=location]"), "Downtown"),
      async (f) => {
        await f.click(f.button("Filter"), { settle: 800 });
        await f.see(f.root.locator("table tbody"), { align: 0.6 });
      },
      (f) => f.click(f.link("Maria Lopez", { exact: true }), { settle: 800 }),
    ],
  },
  "edit-person": {
    start: "/admin",
    poster: 2,
    steps: [
      findPerson("Jordan Lee"),
      async (f) => {
        await f.show(h2(f, "Details"), 0.2, true);
        await f.type(f.css("form input[name=role]"), "Shift lead");
      },
      save(),
    ],
  },
  "reset-pin": {
    start: "/admin",
    poster: 3,
    steps: [
      findPerson("Ana Torres"),
      (f) => f.see(f.css("input[name=pin]")),
      (f) => f.click(f.button("Reset PIN"), { settle: 700 }),
      (f) => f.see(f.root.getByRole("status").first(), { pad: 6 }),
    ],
  },
  "unlock-person": {
    start: "/admin",
    poster: 3,
    steps: [
      async (f) => {
        await f.click(nav(f, "People"), { settle: 600 });
        await f.see(row(f, "Omar Haddad"), { align: 0.5 });
      },
      (f) => f.click(f.link("Omar Haddad", { exact: true }), { settle: 700 }),
      (f) => f.click(f.button("Unlock"), { settle: 800 }),
    ],
  },
  "replace-badge": {
    start: () => person("grace.kim"),
    poster: 2,
    steps: [
      (f) => f.see(f.root.getByRole("heading", { level: 1 }).first()),
      (f) => f.click(f.button("New QR badge"), { settle: 800 }),
      async (f) => {
        await f.top();
        await f.click(f.link("Print badge", { exact: true }), { settle: 900 });
        await f.point(f.button("Print", { exact: true }));
      },
    ],
  },
  "worker-email-sign-in": {
    start: () => person("jordan.lee"),
    poster: 2,
    steps: [
      (f) => f.see(f.css("form input[name=email]")),
      (f) => f.click(f.button("Email them a sign-in link"), { settle: 800 }),
      (f) => {
        sql("delete from auth.users where email='jordan.lee@example.com'"); // the link above made an account
        return f.click(f.button("Reset password"), { settle: 900 });
      },
      (f) => f.see(f.root.getByRole("status").last(), { pad: 6 }),
    ],
  },
  "turn-off-person": {
    start: () => person("leo.martin"),
    poster: 2,
    steps: [
      (f) => f.see(f.root.getByRole("heading", { level: 1 }).first()),
      (f) => f.click(f.button(/^Turn off/), { settle: 900 }),
      async (f) => {
        await f.top();
        await f.see(f.text(/turned off and can/), { pad: 14 });
      },
      (f) => f.click(f.button(/^Turn back on/), { settle: 900 }),
    ],
  },
  "view-as-worker": {
    start: () => person("maria.lopez"),
    poster: 2,
    steps: [
      (f) => f.click(f.link(/^View as/), { settle: 900 }),
      async (f) => {
        await f.slide(420);
        f.hold(1, 12);
        await f.top();
      },
      (f) => f.click(f.link(/^Back to/), { settle: 800 }),
    ],
  },
  "assign-a-pack": {
    start: "/admin",
    poster: 3,
    steps: [
      async (f) => {
        await f.click(nav(f, "Assign training"), { settle: 700 });
        await f.choose(f.field("Pack"), "Fitness and Gyms");
      },
      (f) => f.choose(f.css("select[name=what]"), "Trainers ("),
      (f) => f.choose(f.css("select[name=who]"), "Trainer"),
      (f) => f.choose(f.css("select[name=dueDays]"), "In 60 days"),
      (f) => f.click(f.button("Assign", { exact: true }), { settle: 1000 }),
    ],
  },
  "assign-one-course": {
    start: "/admin",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(nav(f, "Assign training"), { settle: 700 });
        await f.click(f.tab("One course"), { settle: 300 });
      },
      (f) => f.choose(f.css("select[name=what]"), "Customer"),
      (f) => f.choose(f.css("select[name=who]"), "Front desk"),
      async (f) => {
        await f.choose(f.css("select[name=dueDays]"), "In 2 weeks");
        await f.click(f.button("Assign", { exact: true }), { settle: 1000 });
      },
    ],
  },
  "add-optional-courses": {
    start: "/admin/assign",
    poster: 2,
    steps: [
      async (f) => {
        await f.choose(f.field("Pack"), "Employee Wellbeing");
        await f.choose(f.css("select[name=what]"), "Money and benefits");
      },
      (f) => f.click(f.tab("Optional"), { settle: 300 }),
      (f) => f.click(f.button("Add to library"), { settle: 1000 }),
    ],
  },
  "take-it-again": {
    start: "/admin/assign",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(f.tab("One course"), { settle: 300 });
        await f.choose(f.css("select[name=what]"), "Slips");
        await f.choose(f.css("select[name=who]"), "Luis Ortega");
      },
      (f) => f.click(f.css("input[name=retake]"), { settle: 150 }),
      async (f) => {
        await f.choose(f.css("select[name=dueDays]"), "In 1 week");
        await f.click(f.button("Assign", { exact: true }), { settle: 1000 });
      },
    ],
  },
  "remove-assignment": {
    start: "/admin",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(nav(f, "Assign training"), { settle: 700 });
        await f.show(h2(f, /Assigned/), 0.18, true);
        await f.see(h2(f, /Assigned/));
      },
      (f) => f.click(row(f, "Shift lead").getByRole("button", { name: "Remove" }), { settle: 1000 }),
    ],
  },
  "give-more-tries": {
    start: () => person("dante.moore"),
    poster: 2,
    steps: [
      (f) => f.see(row(f, "3 failed tries"), { align: 0.5 }),
      (f) => f.click(f.button("Give more tries"), { settle: 900 }),
      (f) => f.see(row(f, "Screening"), { align: 0.5 }),
    ],
  },
  "answer-questions": {
    start: "/admin",
    poster: 3,
    steps: [
      to("Questions"),
      (f) => f.see(f.root.locator("main li, ul.grid > li").filter({ hasText: "used bandage" }).first(), { align: 0.5 }),
      async (f) => {
        const li = f.root.locator("ul.grid > li").filter({ hasText: "used bandage" }).first();
        const opener = li.locator("summary").first();
        if (await opener.count()) await f.click(opener, { settle: 200 });
        await f.type(li.locator("textarea"), "Yes. Put on gloves from the spill kit, bag it, then wash your hands.");
        await f.click(li.getByRole("button", { name: "Send answer" }), { settle: 1000 });
      },
      async (f) => {
        await f.top();
        await f.click(f.link("All", { exact: true }), { settle: 800 });
      },
    ],
  },
  "see-whos-behind": {
    start: "/admin",
    poster: 2,
    steps: [
      to("Reports"),
      async (f) => {
        await f.choose(f.css("select[name=status]"), "Overdue");
        await f.click(f.button("Show", { exact: true }), { settle: 800 });
      },
      async (f) => {
        await f.choose(f.css("select[name=location]"), "Eastside");
        await f.click(f.button("Show", { exact: true }), { settle: 800 });
      },
      (f) => f.click(f.root.locator("table tbody a").first(), { settle: 800 }),
    ],
  },
  "use-dashboards": {
    start: "/admin",
    poster: 4,
    steps: [
      to("Dashboards"),
      async (f) => {
        await f.choose(f.css("select[name=role]"), "Front desk");
        await f.click(f.button("Show", { exact: true }), { settle: 900 });
      },
      (f) => f.see(panel(f, /By location/), { align: 0.5 }),
      (f) => f.see(panel(f, /Compliance map/), { align: 0.5 }),
      async (f) => {
        await f.top();
        await print(/Print or save PDF/, "PDF")(f);
      },
    ],
  },
  "download-report": {
    start: "/admin/reports",
    poster: 2,
    steps: [
      async (f) => {
        await f.choose(f.css("select[name=role]"), "Trainer");
        await f.click(f.button("Show", { exact: true }), { settle: 800 });
      },
      async (f) => {
        await f.top();
        await f.point(f.link(/Download this view/));
        f.report = await f.link(/Download this view/).getAttribute("href");
        f.add({ kind: "click", frames: 9 });
      },
      async (f) => {
        f.ring = null;
        await f.card(sheet(await (await f.context.request.get(f.origin + f.report)).text()), "training-report.csv");
        f.hold(1, 25);
      },
    ],
  },
  "audit-records": {
    start: "/admin/reports",
    poster: 2,
    steps: [
      (f) => f.see(h2(f, /Audit/), { align: 0.3 }),
      async (f) => {
        await download("completions")(f);
        f.ring = null;
        await f.card(sheet(await csv(f, "completions")), "training-records.csv");
        f.hold(1.5, 25);
        await f.back();
        await f.see(f.css('a[href*="type=completions"]'));
      },
      download("tries"),
      download("questions"),
      download("activity"),
    ],
  },
  "check-certificate": {
    start: () => person("nina.brooks"),
    poster: 2,
    steps: [
      (f) => f.click(f.link("Certificate", { exact: true }), { settle: 900 }),
      (f) => f.see(f.root.getByRole("heading", { name: /verified/ }).first(), { align: 0.3 }),
      print("Print", "PDF"),
    ],
  },
  "team-name-code": {
    start: "/admin",
    poster: 2,
    steps: [
      to("Team settings"),
      (f) => f.type(f.css("input[name=joinCode]"), "RIVERFIT"),
      save(),
    ],
  },
  "sign-in-options": {
    start: "/admin",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(nav(f, "Team settings"), { settle: 700 });
        await f.see(h2(f, /Sign-in options/));
      },
      async (f) => {
        await f.click(f.css("input[type=checkbox][name=email_password]"), { settle: 200 });
      },
      save("Save sign-in options"),
    ],
  },
  "set-up-tablet": {
    as: "nobody",
    kind: "tablet",
    start: "/admin/login",
    poster: 4,
    steps: [
      async (f) => {
        await f.type(f.css("input[name=email]"), "dana.ruiz@example.com");
        await f.type(f.css("input[name=password]"), "riverside-2026", { hide: true });
        await f.click(f.button("Sign in", { exact: true }), { settle: 1200 });
      },
      async (f) => {
        await f.click(nav(f, "Team settings"), { settle: 700 });
        await f.see(f.text(/Setting up a break-room tablet/), { align: 0.5 });
      },
      (f) => f.click(f.button("Make this device the team tablet"), { settle: 1200 }),
      (f) => f.click(f.button("Maria L."), { settle: 400 }),
    ],
  },
  "roles-locations": {
    start: "/admin",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(nav(f, "Team settings"), { settle: 700 });
        await f.see(h2(f, "Job roles"), { align: 0.3 });
      },
      async (f) => {
        const s = section(f, "Job roles");
        await f.type(s.getByLabel("New role"), "Group class coach");
        await f.click(s.getByRole("button", { name: "Add", exact: true }), { settle: 900 });
      },
      (f) => f.point(f.button("Remove Group class coach")),
    ],
  },
  "add-manager": {
    start: "/admin",
    poster: 3,
    steps: [
      async (f) => {
        await f.click(nav(f, "Team settings"), { settle: 700 });
        await f.show(h2(f, "Managers"), 0.15, true);
        await f.see(h2(f, "Managers"));
      },
      async (f) => {
        const s = section(f, "Managers");
        await f.type(s.locator("input[name=name]"), "Renee Cole");
        await f.type(s.locator("input[name=email]"), "renee.cole@example.com");
      },
      (f) => f.see(section(f, "Managers").locator("select[name=role]")),
      (f) => f.click(section(f, "Managers").locator("form").last().getByLabel("Brooklyn"), { settle: 200 }),
      async (f) => {
        await f.click(f.button("Add manager"), { settle: 1200 });
        const note = section(f, "Managers").getByRole("status").last();
        if (await note.count()) await f.see(note);
      },
    ],
  },
  "limit-remove-manager": {
    start: "/admin/settings",
    poster: 2,
    steps: [
      async (f) => {
        await f.show(h2(f, "Managers"), 0.15, true);
        await f.see(h2(f, "Managers"));
      },
      async (f) => {
        const r = row(f, "Alex Kim");
        await f.click(r.locator("summary"), { settle: 200 });
        await f.click(r.getByLabel("Brooklyn"), { settle: 150 });
      },
      (f) => f.click(row(f, "Alex Kim").getByRole("button", { name: "Save" }), { settle: 900 }),
      (f) => f.point(row(f, "Alex Kim").getByRole("button", { name: "Remove" })),
    ],
  },
  "choose-dashboard-panels": {
    start: "/admin",
    poster: 2,
    steps: [
      async (f) => {
        await f.click(nav(f, "Team settings"), { settle: 700 });
        await f.show(h2(f, "Dashboard"), 0.15, true);
        await f.see(h2(f, "Dashboard"));
      },
      (f) => f.click(f.css("input[type=checkbox][name=xp]"), { settle: 200 }),
      save("Save dashboard"),
    ],
  },
  "due-dates-retraining": {
    start: "/admin",
    poster: 4,
    steps: [
      rules("Due dates"),
      async (f) => {
        await f.choose(f.css("select[name=dueDays]"), "In 14 days");
        await f.type(f.css("input[name=graceDays]"), "3");
      },
      async (f) => {
        await save()(f);
      },
      (f) => f.choose(f.field("Retraining for Slips, Trips and Falls"), "Every year"),
    ],
  },
  "state-rules": {
    start: "/admin",
    poster: 3,
    before: () => sql(`update locations set state=null, city=null where org_id='${ORG}' and name='Brooklyn'; delete from assignments where org_id='${ORG}' and location_id='30000000-0000-0000-0000-000000000003'`),
    steps: [
      rules("State rules"),
      async (f) => {
        const s = section(f, "Brooklyn");
        await f.choose(s.locator("select[name=state]"), "NY");
        await f.type(s.locator("input[name=city]"), "New York");
        await f.click(s.getByRole("button", { name: "Save" }), { settle: 1000 });
      },
      (f) => f.see(section(f, "Brooklyn").locator("ul"), { align: 0.5 }),
      (f) => f.click(section(f, "Brooklyn").getByRole("button", { name: "Assign to this location" }).first(), { settle: 1000 }),
    ],
  },
  "set-reminders": {
    start: "/admin",
    poster: 2,
    steps: [
      rules("Reminders"),
      (f) => f.type(f.css("input[name=remindBefore]"), "5"),
      (f) => f.type(f.css("input[name=remindEvery]"), "3"),
      async (f) => {
        await f.type(f.css("input[name=escalateAfter]"), "7");
        await f.see(f.css("select[name=escalateTo]"));
      },
      save(),
    ],
  },
  "records-and-reports": {
    start: "/admin",
    poster: 3,
    steps: [
      rules("Reminders"),
      async (f) => {
        await f.show(f.css("select[name=timeZone]"), 0.35, true);
        await f.see(f.css("select[name=timeZone]"));
        await f.choose(f.css("select[name=retention]"), "At least 7 years");
      },
      (f) => f.choose(f.css("select[name=frequency]"), "Every Monday"),
      async (f) => {
        await f.type(f.css("input[name=emails]"), "dana.ruiz@example.com");
        await f.click(section(f, /Records/).getByRole("button", { name: "Save" }), { settle: 900 });
      },
    ],
  },
  "passing-score": {
    start: "/admin",
    poster: 2,
    before: () => sql(`update organizations set quiz_settings='{}' where id='${ORG}'`),
    steps: [
      rules("Quizzes"),
      (f) => f.type(f.css("input[name=passScore]"), "80"),
      (f) => f.type(f.css("input[name=maxAttempts]"), "3"),
      (f) => f.click(section(f, /Passing/).getByRole("button", { name: "Save" }), { settle: 900 }),
    ],
  },
  "certificate-branding": {
    start: "/admin",
    poster: 2,
    steps: [
      rules("Quizzes"),
      async (f) => {
        await f.show(h2(f, /branding/), 0.2, true);
        await f.type(f.css("input[name=signerName]"), "Dana Ruiz");
        await f.type(f.css("input[name=signerTitle]"), "Safety Director");
      },
      (f) => f.file(f.css("input[name=logo]"), path.join(import.meta.dirname, "riverside-logo.png")),
      async (f) => {
        await f.click(section(f, /branding/).getByRole("button", { name: "Save" }), { settle: 1000 });
        f.ring = null;
        const code = sql(`select verify_code from certificates where org_id='${ORG}' order by issued_at desc limit 1`);
        await f.open(`/verify/${code}`);
        await f.snap();
        f.hold(2, 30);
      },
    ],
  },
  "upload-policies": {
    start: "/admin",
    poster: 2,
    steps: [
      rules("Policies"),
      async (f) => {
        await f.type(f.css("input[name=title]"), "Exposure Control Plan");
        await f.file(f.css("input[name=file]"), { name: "exposure-control-plan.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF") });
      },
      (f) => f.choose(f.css("select[name=courseId]"), "Bloodborne"),
      (f) => f.click(f.button("Upload"), { settle: 1200 }),
    ],
  },
  "set-trainers": {
    start: "/admin",
    poster: 2,
    before: () => sql(`update organizations set trainer_settings='{}' where id='${ORG}'`),
    steps: [
      rules("Ask a trainer"),
      async (f) => {
        await f.type(f.css("input[name='safety.name']"), "Chris Park");
        await f.type(f.css("input[name='safety.title']"), "Safety Manager");
        await f.type(f.css("input[name='safety.email']"), "chris.park@example.com");
      },
      (f) => f.type(f.css("textarea[name='safety.qualifications']"), "OSHA 30 card, 8 years running gym safety"),
      async (f) => {
        await f.type(f.css("input[name='hr.name']"), "Priya Shah");
        await f.type(f.css("input[name='hr.email']"), "priya.shah@example.com");
        await f.click(f.button("Save trainers"), { settle: 900 });
      },
    ],
  },
};
