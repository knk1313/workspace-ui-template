import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
