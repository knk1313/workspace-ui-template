import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import IconButton from "./IconButton";

export type OverflowMenuItem = {
    label: string;
    icon: ReactNode;
    onClick: () => void;
    disabled?: boolean;
    /** 削除・破棄など取り消せない操作。赤系カラー＋他項目との間隔をあける。 */
    danger?: boolean;
};

type Props = { items: OverflowMenuItem[]; disabled?: boolean; ariaLabel?: string };

// 「…」アイコンで開く簡易オーバーフローメニュー（外側クリック / Esc で閉じる）。
// パターンは UserMenu と同じ。danger 項目は他の項目と区切り線で分ける。
// メニューは画面に対する位置（position: fixed）で置く。はみ出しを切り取る要素（表の横スクロールの領域など）の中でも、
// メニューが切り取られて項目が押せなくならないようにするため。
export default function OverflowMenu({ items, disabled, ariaLabel = "その他の操作" }: Props) {
    const [open, setOpen] = useState(false);
    // メニューの画面上の位置。画面下端に近いトリガーだとメニューが見切れるので、その場合だけ上向きに開く。
    const [position, setPosition] = useState<CSSProperties>({});
    const ref = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    // 項目は閉じると消えるため、フォーカスを「…」のボタンへ戻してから閉じる。戻さないとフォーカスがページの先頭に移り、
    // 項目から開いたダイアログを閉じたときも、開く前の場所に戻れない。
    function closeToTrigger() {
        triggerRef.current?.focus();
        setOpen(false);
    }

    const place = useCallback(() => {
        const trigger = triggerRef.current?.getBoundingClientRect();
        if (!trigger) return;
        const GAP = 4;
        const menuHeight = menuRef.current?.offsetHeight ?? 0;
        const overflowsBelow = trigger.bottom + GAP + menuHeight > window.innerHeight;
        const fitsAbove = trigger.top - GAP - menuHeight > 0;
        setPosition({
            right: document.documentElement.clientWidth - trigger.right,
            ...(overflowsBelow && fitsAbove ? { bottom: window.innerHeight - trigger.top + GAP } : { top: trigger.bottom + GAP }),
        });
    }, []);

    useLayoutEffect(() => {
        if (open) place();
    }, [open, place, items.length]);

    // 開いている間にスクロールや画面の大きさが変わったら置き直す（本文と表は内側でスクロールするため、capture で受け取る）。
    useEffect(() => {
        if (!open) return;
        window.addEventListener("scroll", place, true);
        window.addEventListener("resize", place);
        return () => {
            window.removeEventListener("scroll", place, true);
            window.removeEventListener("resize", place);
        };
    }, [open, place]);

    useEffect(() => {
        if (!open) return;
        function onDown(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        }
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") closeToTrigger();
        }
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const normalItems = items.filter((i) => !i.danger);
    const dangerItems = items.filter((i) => i.danger);

    return (
        <div ref={ref} className="relative">
            <IconButton
                ref={triggerRef}
                disabled={disabled}
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={ariaLabel}
                title={ariaLabel}
            >
                <MoreHorizontal className="h-4 w-4" />
            </IconButton>

            {open && (
                <div
                    ref={menuRef}
                    role="menu"
                    style={position}
                    className="fixed z-20 w-44 overflow-hidden rounded-surface bg-surface py-1 shadow-panel ring-1 ring-hairline"
                >
                    {normalItems.map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            role="menuitem"
                            disabled={item.disabled}
                            onClick={() => {
                                closeToTrigger();
                                item.onClick();
                            }}
                            className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}
                    {normalItems.length > 0 && dangerItems.length > 0 && <div className="my-1 h-px bg-hairline" />}
                    {dangerItems.map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            role="menuitem"
                            disabled={item.disabled}
                            onClick={() => {
                                closeToTrigger();
                                item.onClick();
                            }}
                            className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-danger transition-colors hover:bg-danger-surface disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
