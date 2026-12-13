export const STRONG_PASSWORD_REGEX =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;

export const STRONG_PASSWORD_MESSAGE =
    'La contraseña debe tener entre 8 y 72 caracteres e incluir al menos una mayúscula, una minúscula, un número y un símbolo.';
