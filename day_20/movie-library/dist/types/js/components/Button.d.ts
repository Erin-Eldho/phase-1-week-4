interface ButtonOptions {
    text: string;
    className?: string;
    type?: "button" | "reset" | "submit";
    onClick?: (event: MouseEvent) => void;
}
export declare function Button({ text, className, type, onClick }: ButtonOptions): HTMLButtonElement;
export {};
