import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "@/components/layouts/theme-toggle";
import { LanguageSwitcher } from "@/components/layouts/language-switcher";
import { I18nProvider, useTranslation } from "@/i18n/provider";
import { useUi } from "@/stores/ui";

/**
 * The preference controls.
 *
 * The theme and the language both live in the browser â€” the theme in a class
 * on the document element, the language in localStorage â€” so they must keep
 * working wherever the app is served from.
 */

/** Renders one translated string, so a test can assert the visible text. */
function TranslatedLabel() {
  const { t } = useTranslation();
  return <p>{t("auth.signIn")}</p>;
}

describe("the theme toggle", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
    useUi.setState({ theme: "light" });
  });

  it("switches the document element to the dark theme", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider>
        <ThemeToggle />
      </I18nProvider>,
    );

    expect(document.documentElement.classList.contains("dark")).toBe(false);

    await user.click(screen.getByRole("button"));

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(useUi.getState().theme).toBe("dark");
  });

  it("switches back to the light theme", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider>
        <ThemeToggle />
      </I18nProvider>,
    );

    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("button"));

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(useUi.getState().theme).toBe("light");
  });
});

describe("the language switcher", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.lang = "en";
  });

  it("switches the interface to Bengali and persists the choice", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider>
        <LanguageSwitcher />
        <TranslatedLabel />
      </I18nProvider>,
    );

    expect(screen.getByText("Sign in")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /language/i }));
    await user.click(await screen.findByText("à¦¬à¦¾à¦‚à¦²à¦¾"));

    expect(window.localStorage.getItem("MediCare+.language.v1")).toBe("bn");
    expect(document.documentElement.lang).toBe("bn");
    expect(screen.getByText("à¦¸à¦¾à¦‡à¦¨ à¦‡à¦¨")).toBeInTheDocument();
  });
});
