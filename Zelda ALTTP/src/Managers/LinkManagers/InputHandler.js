export const ISPRESSED = (input) => {
    if (!input) return false;

    // Teclas del teclado (Phaser.Input.Keyboard.Key)
    if (typeof input.isDown === 'boolean') return input.isDown;

    // Botones de gamepad (Phaser.Input.Gamepad.Button)
    if (typeof input.pressed === 'boolean') return input.pressed;

    return false;
};