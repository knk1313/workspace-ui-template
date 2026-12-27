import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderApp } from "@/test/renderApp";

// jsdom では CSS が効かず、表（md 以上）とカード（md 未満）の両方が描画されるため、表の中で操作する。
async function openRowMenu() {
    const { user } = renderApp("/documents");
    const trigger = within(screen.getByRole("table")).getAllByRole("button", { name: "その他の操作" })[0];
    trigger.focus();
    await user.keyboard("{Enter}");
    return { user, trigger };
}

describe("OverflowMenu / UserMenu のキーボード操作", () => {
    it("行のメニューを Esc で閉じると、開いたボタンへフォーカスを戻す", async () => {
        const { user, trigger } = await openRowMenu();
        await user.tab();
        expect(screen.getByRole("menuitem", { name: "プレビュー" })).toHaveFocus();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        expect(trigger).toHaveFocus();
    });

    it("行のメニューから開いたダイアログを閉じると、開いたボタンへフォーカスを戻す", async () => {
        const { user, trigger } = await openRowMenu();
        await user.click(screen.getByRole("menuitem", { name: "プレビュー" }));
        await user.keyboard("{Escape}");
        expect(trigger).toHaveFocus();

        await user.keyboard("{Enter}");
        await user.click(screen.getByRole("menuitem", { name: "削除" }));
        await user.click(await screen.findByRole("button", { name: "キャンセル" }));
        expect(trigger).toHaveFocus();
    });

    it("アカウントメニューも、Esc で閉じるとアバターのボタンへフォーカスを戻す", async () => {
        const { user } = renderApp("/documents");
        const trigger = screen.getByRole("button", { name: "アカウント" });
        trigger.focus();
        await user.keyboard("{Enter}");
        await user.tab();
        expect(screen.getByRole("menuitem", { name: "ログアウト" })).toHaveFocus();
        await user.keyboard("{Escape}");
        expect(trigger).toHaveFocus();
    });
});

describe("OverflowMenu の位置", () => {
    // jsdom には配置の計算がないため、「…」のボタンの位置とメニューの高さを決めておく。
    it("表の端で切り取られないよう画面に対する位置に置き、スクロールに付いていく。下に入らなければ上に開く", async () => {
        const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(170);
        const { user } = renderApp("/documents");
        const button = within(screen.getByRole("table")).getAllByRole("button", { name: "その他の操作" })[0];
        const trigger = vi.spyOn(button, "getBoundingClientRect").mockReturnValue(new DOMRect(900, 200, 32, 32));
        await user.click(button);
        const menu = screen.getByRole("menu");
        expect(menu).toHaveClass("fixed");
        expect(menu.style.top).toBe("236px");

        // 表の横スクロールや本文のスクロールで「…」が動いたら、メニューも動かす
        trigger.mockReturnValue(new DOMRect(900, 150, 32, 32));
        fireEvent.scroll(screen.getByRole("table").parentElement!);
        expect(menu.style.top).toBe("186px");

        trigger.mockReturnValue(new DOMRect(900, window.innerHeight - 40, 32, 32));
        fireEvent.scroll(screen.getByRole("table").parentElement!);
        expect(menu.style.top).toBe("");
        expect(menu.style.bottom).toBe("44px");
        height.mockRestore();
    });
});
