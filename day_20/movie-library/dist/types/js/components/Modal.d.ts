interface ModalOptions {
    title: string;
    message: string;
    isOpen?: boolean;
    onClose?: () => void;
}
export declare function Modal({ title, message, isOpen, onClose }: ModalOptions): HTMLDivElement;
export {};
