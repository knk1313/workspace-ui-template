import { useLayoutEffect, useRef, type RefObject } from "react";
import { useLocation, useNavigationType } from "react-router";

// 画面を移ったら本文を先頭から表示し、ブラウザの「戻る」「進む」では離れたときの位置に戻す。
// 本文は AppLayout の内側の要素でスクロールしていて画面を移っても残るので、何もしないと前の画面の位置のまま次の画面が出る。
export function useScrollOnNavigate(containerRef: RefObject<HTMLElement | null>) {
    const { key, pathname } = useLocation();
    const navigationType = useNavigationType();
    // 履歴の 1 件ごとの位置。離れるときに測ると、次の画面の高さに切り詰められた値になるため、スクロールのたびに覚えておく。
    const positions = useRef(new Map<string, number>());
    const shownPath = useRef<string>(undefined);

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const saved = positions.current;
        // 同じ画面の中の移動（?tab= など）では動かさない
        if (shownPath.current !== pathname) {
            shownPath.current = pathname;
            container.scrollTop = navigationType === "POP" ? (saved.get(key) ?? 0) : 0;
        }
        const save = () => saved.set(key, container.scrollTop);
        save();
        container.addEventListener("scroll", save, { passive: true });
        return () => container.removeEventListener("scroll", save);
    }, [containerRef, key, pathname, navigationType]);
}
