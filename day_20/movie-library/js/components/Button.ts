interface ButtonOptions {
    text: string;
    className?: string;
    type?: "button" | "reset" | "submit";
    onClick?: (event: MouseEvent) => void;
}

export function Button({
    text,
    className = "button",
    type = "button",
    onClick
}: ButtonOptions): HTMLButtonElement {
    const button = document.createElement("button");
    button.textContent = text;
    button.className = className;
    button.type = type;

    if (onClick) {
        button.addEventListener("click", onClick);
    }
    return button;
}
