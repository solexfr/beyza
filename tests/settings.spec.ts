import { test, expect, type Page } from "@playwright/test";

async function register(page: Page, role: string, origin: string) {
  const email = role + Date.now() + "@example.invalid";
  const res = await page.request.post("/api/auth/register", {
    headers: { origin, "X-Beyza": "1" },
    data: { email, name: "Demo", password: "Demo-test-987", school_role: role },
  });
  expect(res.ok()).toBeTruthy();
  return email;
}
test("Hesap, dil, erişilebilirlik ve odak", async ({ page, baseURL }) => {
  await register(page, "student", baseURL!);
  await page.goto("/");
  await page.getByRole("button", { name: "Hesap", exact: true }).click();
  await page.getByRole("menuitem", { name: "Ayarlar" }).click();
  await expect(page).toHaveURL(/settings\/account/);
  const forms = page.locator(".prefs form");
  await forms.first().locator("input").fill("Yeni ad");
  await forms.first().getByText("Kaydet").click();
  await expect(page.locator(".pref-profile span")).toHaveText("Y");
  const mail = forms.nth(1);
  await mail
    .locator("[name=email]")
    .fill("new" + Date.now() + "@example.invalid");
  await mail.locator("[name=old]").fill("Demo-test-987");
  await mail.getByText("Kaydet").click();
  await expect(mail.locator("p")).toContainText("new");
  await forms.last().locator("[name=old]").fill("Demo-test-987");
  for (const n of ["password", "confirm"])
    await forms
      .last()
      .locator("[name=" + n + "]")
      .fill("Changed-test-987");
  await forms.last().getByText("Kaydet").click();
  await expect(forms.last().locator("[name=confirm]")).toHaveValue("");
  await page.locator('.prefs a[href="/settings/language"]').click();
  await page.getByText("Azərbaycanca").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "az-AZ");
  await page.reload();
  await page.locator('.prefs a[href="/settings/accessibility"]').click();
  await page.getByRole("switch", { name: "Fokus rejimi" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-focus", "true");
  await page.getByText("150%", { exact: false }).click();
  await expect(page.locator("html")).toHaveAttribute("data-scale", "150");
  await page.setViewportSize({ width: 390, height: 820 });
  await expect(page.locator(".pref-main")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.querySelector(".pref-main")!.scrollWidth -
        document.querySelector(".pref-main")!.clientWidth,
    ),
  ).toBeLessThan(2);
  await page.setViewportSize({ width: 1344, height: 840 });
  await page.getByText("İlkin ayarlara qayıt").click();
  await expect(page.locator("html")).toHaveAttribute("data-scale", "100");
  await page.getByRole("switch", { name: "Fokus rejimi" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-focus", "true");
  await page.locator(".lang").click();
  await page.getByRole("menuitemradio", { name: "Türkçe" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "tr-TR");
  await page.locator(".logo").click();
  await expect(page.locator(".history")).toBeHidden();
  await expect(page.locator(".sources")).toBeHidden();
  await page.locator(".history-toggle").click();
  await expect(page.locator(".history")).toBeVisible();
  await page.goto("/settings/account");
  await page.locator(".prefs form").first().waitFor();
});
test("Ebeveyn isteği, PIN koruması ve tercihler", async ({
  page,
  browser,
  baseURL,
}) => {
  const parent = await browser.newPage({ baseURL });
  try {
    const email = await register(parent, "parent", baseURL!);
    await register(page, "student", baseURL!);
    await page.goto("/settings/family");
    await page.locator(".prefs input[type=email]").fill(email);
    await page.locator(".pref-primary").click();
    await expect(page.getByText("Onay bekleniyor")).toBeVisible();
    await parent.goto("/settings/family");
    await parent.getByLabel("Devam durumu").check();
    for (const n of ["pin", "repeat"])
      await parent.locator("[name=" + n + "]").fill("482675");
    await parent.locator(".pref-primary").click();
    await expect(parent.getByText("PIN ile korunuyor")).toBeVisible();
    await page.reload();
    await page.getByRole("button", { name: "Bağlantıyı kaldır" }).click();
    await page.locator("[name=pin]").fill("555555");
    await page.locator(".pref-primary").click();
    await expect(page.locator(".pref-alert")).toBeVisible();
    await page.locator("[name=pin]").fill("482675");
    await page.locator(".pref-primary").click();
    await expect(page.getByText("Bağlantı isteği gönder")).toBeVisible();
  } finally {
    await parent.close();
  }
});

test("Ekran okuyucu kontrol etiketlerini okur ve şifre değerini atlar", async ({
  page,
  baseURL,
}) => {
  await register(page, "student", baseURL!);
  await page.addInitScript(() => {
    const calls: string[] = [];
    Object.assign(window, { calls });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [{ lang: "tr-TR", localService: true }],
        cancel: () => {},
        speak: (u: SpeechSynthesisUtterance) => {
          calls.push(u.text);
          u.onend?.(new Event("end") as SpeechSynthesisEvent);
        },
      },
    });
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: class {
        constructor(public text: string) {}
      },
    });
  });
  await page.goto("/settings/accessibility");
  await page.getByRole("switch", { name: "Sesli ekran okuyucu" }).click();
  await page.locator(".read-tools").waitFor();
  await page.locator('.prefs a[href="/settings/account"]').click();
  const password = page.locator("[name=old]").first();
  await password.fill("never-read-this");
  await page.keyboard.press("Alt+ArrowRight");
  const calls = await page.evaluate(
    () => (window as Window & { calls?: string[] }).calls,
  );
  expect(calls?.join(" ")).toContain("Mevcut şifre");
  expect(calls?.join(" ")).not.toContain("never-read-this");
  await page.keyboard.press("Escape");
  await expect(page.locator(".reader-target")).toHaveCount(0);
});
