import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderApp } from "@/test/renderApp";

// jsdom には matchMedia がないため、画面の幅が md 以上かどうかをここで切り替える。
let wide = false;
const listeners = new Set<() => void>();

beforeEach(() => {
    wide = false;
    vi.stubGlobal("matchMedia", (media: string) => ({
        media,
        get matches() {
            return wide;
        },
        addEventListener: (_: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    }));
});

afterEach(() => {
    vi.unstubAllGlobals();
    listeners.clear();
});

describe("MobileNav", () => {
    it("開いたまま画面を md 以上に広げると閉じ、Tab キーでページの中を移動できる", async () => {
        const { user } = renderApp("/");
        await user.click(screen.getByRole("button", { name: "メニューを開く" }));
        const drawer = screen.getByRole("dialog", { name: "ナビゲーション" });
        expect(screen.getByRole("button", { name: "メニューを閉じる" })).toHaveFocus();

        act(() => {
            wide = true;
            for (const listener of [...listeners]) listener();
        });

        expect(screen.getByRole("button", { name: "メニューを開く" })).toHaveAttribute("aria-expanded", "false");
        await user.tab();
        expect(drawer).not.toContainElement(document.activeElement as HTMLElement);
    });
});
