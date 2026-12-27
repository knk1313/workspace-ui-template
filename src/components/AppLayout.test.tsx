import { act, fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "@/test/renderApp";

// 本文をスクロールしている要素（main の中の 1 つ目）。
const content = () => screen.getByRole("main").firstElementChild as HTMLElement;

// jsdom では、scrollTop を変えても scroll イベントが起きない。
function scrollTo(top: number) {
    content().scrollTop = top;
    fireEvent.scroll(content());
}

async function goBack() {
    await act(async () => {
        const popped = new Promise((resolve) => window.addEventListener("popstate", resolve, { once: true }));
        window.history.back();
        await popped;
    });
}

describe("AppLayout のスクロール", () => {
    it("画面を移ると先頭から表示し、「戻る」では離れたときの位置に戻す", async () => {
        const { user } = renderApp("/documents");
        scrollTo(480);

        await user.click(within(screen.getByRole("complementary")).getByRole("link", { name: "設定" }));
        expect(screen.getByRole("heading", { level: 1, name: "設定" })).toBeInTheDocument();
        expect(content().scrollTop).toBe(0);

        scrollTo(120);
        await goBack();
        expect(screen.getByRole("heading", { level: 1, name: "ドキュメント" })).toBeInTheDocument();
        expect(content().scrollTop).toBe(480);
    });
});
